# Kontrak data renderer Survei App

Dokumen ini menyiapkan kontrak untuk runtime renderer yang akan datang. Ini bukan perubahan schema: konfigurasi tetap memakai `schemaVersion: 2`. Objek konfigurasi adalah input read-only; state jawaban disimpan terpisah dan dikunci dengan `questionId`.

Fixture `config-v2-*.json` adalah konfigurasi uji v2. `questionId` berawalan `fx-` adalah ID khusus fixture, bukan ID produksi. Nilai `required` yang bervariasi dan batas angka/tanggal adalah kasus uji, bukan hasil yang diklaim berasal dari master legacy. Fixture hanya mencantumkan grup `typeSettings` aktif; normalizer Builder mengisi grup tipe lainnya dengan default v2. Fixture `legacy-*.json` menyalin array pertanyaan master yang ditunjuk secara langsung.

## 1. Kontrak jawaban per tipe

Dalam tabel ini, `""` adalah nilai kosong untuk jawaban teks tunggal. Nilai jawaban yang tersimpan tidak boleh diubah atau dipaksakan ke konfigurasi. Validasi opsi harus membandingkan nilai dengan opsi konfigurasi yang sesuai.

| Tipe | Bentuk jawaban internal v2 | Kosong | Terisi | Kosong jika | Validasi tipe | Review |
|---|---|---|---|---|---|---|
| `yesno` | String | `""` | `"Ya"` atau `"Tidak"` | String kosong/whitespace | Nilai harus salah satu opsi yes/no yang dikonfigurasi | Tampilkan label pilihan |
| `radio` | String | `""` | `"Servis berkala"` | String kosong/whitespace | Harus tepat satu nilai dalam `typeSettings.radio.options` | Tampilkan nilai pilihan |
| `checkbox` | Array string | `[]` | `["Ganti oli","AC mobil"]` | Tidak ada nilai terpilih | Semua nilai harus opsi yang sah; tanpa duplikat | Tampilkan pilihan dalam urutan opsi konfigurasi |
| `scale` | String | `""` | `"4 · Puas"` | String kosong/whitespace | Harus salah satu opsi pada `typeSettings.scale.options`; jangan mengasumsikan label selalu angka | Tampilkan label skala |
| `stars` | String angka | `""` | `"4"` | String kosong/whitespace | Bilangan bulat dari 1 sampai `typeSettings.stars.count` | Tampilkan nilai dengan skala bintang |
| `choice_ae` | String | `""` | `"B · Lokasi strategis"` | String kosong/whitespace | Harus salah satu opsi `typeSettings.choice_ae.options`; label A–E adalah konten, bukan aturan urutan tersendiri | Tampilkan teks opsi |
| `select` | String | `""` | `"Toyota"` | String kosong/whitespace | Harus salah satu opsi `typeSettings.select.options`; placeholder bukan jawaban | Tampilkan teks opsi |
| `toggle` | Boolean nullable | `null` | `true` atau `false` | Hanya `null` | `true` dan `false` sama-sama jawaban; aturan wajib hanya menolak `null` | Tampilkan label aktif/nonaktif, misalnya “Ya”/“Tidak” |
| `matrix` | Objek string per baris | Objek dengan setiap baris `""` | `{"Keramahan petugas":"Baik"}` | Semua nilai baris kosong | Setiap baris konfigurasi harus ada dan terisi untuk jawaban lengkap; setiap nilai harus ada pada `typeSettings.matrix.cols` | Tampilkan satu baris per aspek, termasuk penanda belum dijawab bila review dibuka setelah validasi opsional |
| `ranking` | Array string urutan, berindeks menurut opsi | Array sepanjang jumlah opsi, semua `""` | `["2","1","3"]` | Semua nilai kosong | Jika ada nilai, seluruh item harus diurutkan; nilai harus permutasi `"1"` sampai `"n"` tanpa duplikat | Tampilkan nomor urut diikuti item pada indeks yang sama |
| `input` | String | `""` | `"45000"` | String kosong/whitespace | `inputType: "number"` harus berupa angka finite dan memenuhi `min`/`max` yang terdefinisi (batas inklusif). Untuk tipe teks, `min`/`max` saat ini bukan batas panjang teks dan tidak boleh ditafsirkan demikian | Tampilkan teks/nilai apa adanya |
| `datetimeupload` | Objek `{date,time,file}` string | `{"date":"","time":"","file":""}` | `{"date":"2026-12-10","time":"14:30","file":"bukti.pdf"}` | Semua field kosong | Untuk tiap kontrol tanggal/waktu yang diaktifkan, nilai harus ada dan valid; tanggal disimpan sebagai ISO `YYYY-MM-DD` dan harus memenuhi `dateMin`/`dateMax` (inklusif). Tanggal di UI ditampilkan/diisi sebagai `DD/MM/YYYY`. File opsional, maksimal 8 MB, gambar atau PDF; `file` hanya nama berkas yang dipilih lokal, bukan bukti unggah | Tampilkan tanggal sebagai `DD/MM/YYYY`; untuk berkas tampilkan nama dan jelaskan bahwa berkas tidak diunggah |

### Catatan kompatibilitas jawaban

- Master saat ini dan Builder Preview menyimpan toggle sebagai `"Ya"` atau `""`. Bentuk itu tidak dapat membedakan toggle false dari belum dijawab. Bentuk v2 di atas secara eksplisit menggunakan `null`/`boolean` agar false valid. Adapter boleh membaca `"Ya"` sebagai `true` dan string kosong legacy sebagai belum dijawab; jangan mengubah jawaban lama secara diam-diam. Serialisasi `false` kembali ke format legacy belum lossless dan perlu keputusan sebelum ekspor ke konsumen lama.
- Master dan Builder menyimpan ranking sebagai urutan string angka per item, matriks sebagai objek per baris, serta tanggal/waktu/file sebagai objek. Bentuk-bentuk itu dipertahankan.
- Browser tidak mengizinkan file input dipulihkan setelah kontrol dibuat ulang. Nama file dapat menjadi metadata sementara untuk review, tetapi upload dan status upload harus menjadi state transport terpisah. Hanya respons server yang membuktikan keberhasilan unggah.
- Untuk nilai input pilihan yang tidak dikenal, renderer tidak boleh diam-diam mengubah atau membuang nilai. Validasi menolaknya dan review/error harus tetap dapat menjelaskan masalahnya.

## 2. Kontrak validasi

Validator menerima satu konfigurasi pertanyaan dan satu nilai jawaban, lalu menghasilkan hasil terstruktur, misalnya `{ valid, empty, errors }`. Setiap error setidaknya membawa `questionId` dan kode stabil; teks pesan untuk responden boleh dilokalkan.

1. **Wajib kosong:** tidak valid dengan kode `required`.
2. **Opsional kosong:** valid. Tidak ada error hanya karena nilainya kosong.
3. **Opsional sebagian terisi:** tidak otomatis valid. Jika ada bagian jawaban, seluruh constraint khusus tipe tetap harus lolos. Contoh: matriks terisi sebagian, ranking hanya sebagian, atau input angka di bawah batas harus ditolak.
4. **Toggle:** `false` adalah jawaban terisi dan valid; `null` adalah kosong. Validasi wajib hanya menolak `null`.
5. **Matriks:** jawaban kosong seluruhnya boleh dilewati jika opsional. Bila ada sel terisi, setiap baris harus terisi dan nilainya harus salah satu kolom yang dikonfigurasi. Untuk pertanyaan wajib, semua baris harus terisi.
6. **Ranking:** jawaban kosong seluruhnya boleh dilewati jika opsional. Bila ada ranking, semua item harus mendapat urutan dan urutan harus unik serta membentuk rentang 1..n. Pertanyaan wajib juga harus mengisi semua item.
7. **Input:** validasi min/max angka dilakukan di kode, bukan hanya mengandalkan atribut HTML atau validasi browser. Batas inklusif. Jangan menganggap `min`/`max` untuk teks sebagai `minLength`/`maxLength`.
8. **Tanggal:** validasi format dan batas tanggal `dateMin`/`dateMax` dilakukan eksplisit. Nilai tanggal HTML `YYYY-MM-DD` dibandingkan sebagai tanggal kalender, dengan batas inklusif.
9. **Pilihan:** nilai harus cocok dengan opsi konfigurasi aktif. Checkbox tidak boleh memiliki nilai duplikat.
10. **Upload:** schema v2 yang ada tidak menetapkan file wajib. Nama file di browser tidak membuktikan file terkirim; pesan berhasil upload hanya boleh muncul setelah konfirmasi server.

## 3. Kontrak progress

Progress memuat tiga besaran berbeda dan tidak boleh menyamakan “ada jawaban” dengan “valid”:

- `answeredCount`: jumlah pertanyaan dengan konten jawaban aktual. Jawaban parsial dan jawaban yang belum valid tetap dihitung sebagai terjawab. Kosong ditentukan oleh aturan per tipe pada tabel. Toggle `false` dihitung sebagai jawaban; toggle `null` tidak.
- `requiredSatisfiedCount`: jumlah pertanyaan wajib yang lolos seluruh validasi, bukan hanya yang memiliki nilai.
- `requiredTotal`: jumlah semua pertanyaan dengan `required === true`.
- `completionPercent`: `round(requiredSatisfiedCount / requiredTotal * 100)`. Jika tidak ada pertanyaan wajib, nilainya `100`.

Contoh objek hasil:

```json
{
  "answeredCount": 4,
  "requiredSatisfiedCount": 3,
  "requiredTotal": 5,
  "completionPercent": 60
}
```

Pertanyaan opsional kosong tidak menambah `answeredCount`. Pertanyaan opsional terisi tidak mengubah penyebut atau pembilang penyelesaian kewajiban, tetapi tetap harus lolos validasi bila terisi sebagian. Progress harus dihitung dari jawaban internal dan hasil validator yang sama, bukan dari status visual kontrol saja.

## 4. Matriks kompatibilitas legacy

Fixture v2 mengisi `questionId` dengan ID eksplisit berawalan `fx-` untuk mendemonstrasikan mapping satu-ke-satu. Itu bukan ID asli master: master hanya memiliki `key`. Migrasi nyata harus mencatat mapping `key -> questionId` secara eksplisit dan persisten; jangan membuat ID baru pada setiap render/import.

| Master | `questionId` fixture v2 | `key` asli legacy | Jenis |
|---|---|---|---|
| MITRA AUTO | `fx-mitra-first-visit` | `first_visit` | `yesno` |
| MITRA AUTO | `fx-mitra-last-service` | `last_service` | `radio` |
| MITRA AUTO | `fx-mitra-services` | `services` | `checkbox` |
| MITRA AUTO | `fx-mitra-satisfaction` | `satisfaction` | `scale` |
| MITRA AUTO | `fx-mitra-staff-rating` | `staff_rating` | `stars` |
| MITRA AUTO | `fx-mitra-reason` | `reason` | `choice_ae` |
| MITRA AUTO | `fx-mitra-vehicle` | `vehicle` | `select` |
| MITRA AUTO | `fx-mitra-promo` | `promo` | `toggle` |
| MITRA AUTO | `fx-mitra-service-quality` | `service_quality` | `matrix` |
| MITRA AUTO | `fx-mitra-improvement` | `improvement` | `ranking` |
| MITRA AUTO | `fx-mitra-odometer` | `odometer` | `input` |
| MITRA AUTO | `fx-mitra-visit-proof` | `visit_proof` | `datetimeupload` |
| Akademik | `fx-akademik-age` | `age` | `yesno` |
| Akademik | `fx-akademik-experience` | `experience` | `radio` |
| Akademik | `fx-akademik-features` | `features` | `checkbox` |
| Akademik | `fx-akademik-agreement` | `agreement` | `scale` |
| Akademik | `fx-akademik-rating` | `rating` | `stars` |
| Akademik | `fx-akademik-advantage` | `advantage` | `choice_ae` |
| Akademik | `fx-akademik-ota` | `ota` | `select` |
| Akademik | `fx-akademik-reuse` | `reuse` | `toggle` |
| Akademik | `fx-akademik-matrix` | `matrix` | `matrix` |
| Akademik | `fx-akademik-ranking` | `ranking` | `ranking` |
| Akademik | `fx-akademik-frequency` | `frequency` | `input` |
| Akademik | `fx-akademik-details` | `details` | `datetimeupload` |

| Tipe | Konfigurasi v2 ↔ properti legacy | Jawaban v2 ↔ jawaban legacy |
|---|---|---|
| `yesno` | `typeSettings.yesno.options` ↔ opsi tetap `["Ya","Tidak"]` | String pilihan sama; legacy key `ans[key]`, v2 key `answers[questionId]` |
| `radio` | `typeSettings.radio.options` ↔ `opts` | String pilihan sama |
| `checkbox` | `typeSettings.checkbox.options` ↔ `opts` | Array string sama |
| `scale` | `typeSettings.scale.options` ↔ `opts`; label min/max bukan properti legacy | String label pilihan sama |
| `stars` | `typeSettings.stars.count` ↔ tidak ada properti; migrasi Builder memberi default `5` | String angka `"1"`–`"5"` pada master; legacy tidak dapat mengungkap pengaturan jumlah berbeda |
| `choice_ae` | `typeSettings.choice_ae.options` ↔ `opts` | String pilihan sama |
| `select` | `typeSettings.select.options` ↔ `opts` | String pilihan sama |
| `toggle` | `typeSettings.toggle.label` ↔ tidak ada properti; master memakai teks tetap | Legacy `"Ya"`/`""`; v2 `true`/`false`/`null` memerlukan adapter eksplisit |
| `matrix` | `typeSettings.matrix.rows`/`cols` ↔ `rows`/`cols` | Objek dengan key baris sama; pastikan label baris tidak diubah |
| `ranking` | `typeSettings.ranking.options` ↔ `opts` | Array string nomor urut per indeks opsi sama |
| `input` | `typeSettings.input.inputType`/`placeholder` ↔ properti `inputType`/`placeholder`; `min`/`max` tidak ada pada master | String sama; jawaban angka legacy tetap berupa string |
| `datetimeupload` | `typeSettings.datetimeupload.includeDate`/`includeTime`/`allowUpload`/`dateMin`/`dateMax` ↔ tidak ada properti legacy; migrasi Builder mengisi date/time/upload `true`, batas kosong | Objek `{date,time,file}` sama; `file` hanya nama file lokal, bukan data unggahan |

Legacy menggunakan properti `q` untuk teks pertanyaan; master akademik juga memiliki `part`, sedangkan MITRA AUTO tidak. `migrateLegacyConfig` memetakan `q` ke `title`, tetapi tidak menyalin `part`. Legacy tidak menyediakan `required`; kode master memvalidasi setiap pertanyaan seolah wajib. Karena itu adapter harus mempertahankan perilaku wajib legacy (misalnya `required: true`) kecuali perubahan perilaku diminta secara eksplisit. Fixture v2 yang opsional bukan bukti bahwa master lama punya pertanyaan opsional.

## 5. Risiko yang belum terselesaikan

1. **Toggle false dan format lama:** `""` pada master berarti kosong, sehingga false tidak dapat dipulihkan dari data legacy. Perlu diputuskan apakah serializer legacy menolak false, menggunakan representasi baru, atau hanya mempertahankan format lama untuk nilai yang dapat direpresentasikan.
2. **Identitas migrasi:** fungsi migrasi Builder membuat ID baru bila tidak diberi mapping; aturan penyimpanan mapping untuk impor ulang dan jawaban lama belum ditetapkan.
3. **Required legacy:** master tidak mempunyai flag required, sementara schema v2 mewajibkan boolean. Default adapter harus tetap `true` untuk mereplikasi validasi master.
4. **Default dan batas tipe:** master tidak mendeskripsikan jumlah bintang, label skala, batas input, atau batas tanggal. Default Builder yang ada perlu dianggap aturan migrasi yang disengaja dan diuji, bukan fakta yang tersimpan dalam master.
5. **Upload:** format legacy/v2 hanya menyimpan nama file dalam memori. Endpoint, ukuran/mime limit, retry, dan status unggah server belum ditetapkan.
6. **Validasi pilihan:** master tidak memvalidasi bahwa nilai jawaban berasal dari konfigurasi; kontrak bersama mengusulkan pemeriksaan ini. Data lama di luar opsi akan gagal validasi bila diserialisasi ulang.
7. **Konfigurasi berfitur masa depan:** normalisasi pertanyaan Builder hanya menyalin daftar field `typeSettings` yang dikenal. Strategi mempertahankan properti ekstensi yang belum dikenal belum disepakati.
8. **Progress:** angka progress saat ini berbeda antarimplementasi. Kontrak ini mengusulkan progress kewajiban, sedangkan tampilan label final dan perlakuan pertanyaan kondisional belum ditentukan.
9. **Pengujian tanggal dan zona waktu:** batas tanggal adalah tanggal kalender tanpa waktu; aturan zona waktu untuk pengiriman server belum didefinisikan.

## 6. Sumber fixture

- `config-v2-mitra-auto.json` dan `config-v2-akademik.json`: konfigurasi v2 valid dengan metadata uji dan 12 tipe. Pertanyaan/opsi bersumber dari master terkait; ID fixture dibuat untuk contoh mapping, flag `required` bervariasi, dan batas input/tanggal nonkosong ditambahkan sebagai kasus uji.
- `legacy-mitra-auto.json`: array `qs` MITRA AUTO, diekstrak dari `survei-app-master-mitra-auto.html`.
- `legacy-akademik.json`: array `qs` akademik, diekstrak dari `survei-app-master-contoh.html`, termasuk field `part`.
- Master HTML tidak diubah. Fixture legacy berisi definisi pertanyaan saja, bukan salinan halaman, branding, atau kode JavaScript.
