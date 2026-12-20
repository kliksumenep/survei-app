# Kontrak Data PDF Report V2

**Status:** kontrak analisis Fase 0.1; belum mengizinkan implementasi renderer.

**Cakupan:** Demo Akademik untuk PDF V2. Production tetap menggunakan renderer lama.

**Tanggal audit:** 2026-12-20.

Dokumen ini mencatat fakta kode saat ini dan batas kontrak yang dapat disimpulkan tanpa mengubah Report Engine. Sumber utama: [demo-scenarios.js](./assets/js/demo-scenarios.js), [demo-report-engine.js](./assets/js/demo-report-engine.js), [production-report-engine.js](./assets/js/production-report-engine.js), [demo-export-engine.js](./assets/js/demo-export-engine.js), [demo-report-designer.js](./assets/js/demo-report-designer.js), dan [master-survei-10-01-akademik.json](./supabase/seed/master-survei-10-01-akademik.json).

## 1. Ringkasan keputusan

1. V2 hanya untuk Demo Akademik. Production tetap memakai `createDemoPdf()` yang ada. Pemilihan renderer V2 harus eksplisit di jalur Demo; `data_source` atau `academicDemoVisual` saja tidak cukup untuk mengisolasi seluruh perubahan.
2. View-model V2 bersifat read-only. Sumbernya report, hasil analisis agregat, dan snapshot pertanyaan yang cocok. Adapter tidak menerima array respons mentah.
3. Angka respons dan distribusi berasal dari keluaran report/analisis. Jumlah pertanyaan berasal dari seluruh daftar pertanyaan pada snapshot yang cocok, termasuk pertanyaan tanpa jawaban valid. Adapter hanya memformat, mengurutkan tampilan dengan konfigurasi sumber, dan menghubungkan entitas dengan ID. Tidak ada statistik atau interpretasi baru.
4. Penyebut per pertanyaan adalah jumlah jawaban valid untuk pertanyaan itu. Untuk matriks penyebut dihitung per pernyataan/baris. Jika penyebut nol, tampilkan `n = 0`, count `0`, persentase `—`, dan jangan tampilkan temuan terbanyak.
5. Untuk checkbox, persentase dihitung dari responden checkbox valid yang memilih sedikitnya satu opsi. Jumlah persentase opsi dapat melebihi 100%.
6. Radio/select mengikuti urutan opsi konfigurasi. Checkbox diurutkan count menurun; seri memakai urutan opsi konfigurasi. Scale/stars serta baris/kolom matriks mengikuti konfigurasi.
7. Findings dan rekomendasi dipakai apa adanya, ditautkan memakai `question_id`; adapter tidak mengurai atau menulis ulang kalimat. Jika findings lebih dari lima, ringkasan menampilkan lima dan indikator dinamis `Menampilkan 5 dari [jumlah aktual] temuan. Seluruh temuan tersedia pada bagian Hasil.` Semua findings tetap ditampilkan lengkap di bagian Hasil.
8. Tidak ada KPI ketiga, penanda pertanyaan profil/kunci/overall, atau pembalikan makna matriks tanpa field eksplisit.
9. Metadata kosong tidak boleh ditebak. Cover menyembunyikan seluruh slot metadata opsional yang kosong. Metodologi menampilkan `Belum diisi` hanya untuk informasi inti yang wajib bagi pembaca; field opsional/tidak relevan disembunyikan. `sample_method` Production tidak ditampilkan dengan label Metode Sampel.
10. ID Master dan snapshot yang tersedia ditampilkan persis apa adanya di Lampiran pada bagian **Informasi Sumber Data**, dengan label yang mudah dipahami; jika tidak tersedia, baris disembunyikan. ID tersebut tidak tampil di cover atau badan laporan.
11. Tidak ada perubahan pada Report Engine, statistik, database, snapshot, skema respons, maupun jalur Production dalam Fase 1.

## 2. Matriks kontrak data Demo vs Production

| Komponen | Sumber dan field aktual | Demo | Production | Penentuan nilai dan data kosong | Risiko salah tafsir |
|---|---|---|---|---|---|
| **1. Cover dan metadata survei** | `report.title`, `report.template.label`, `report.response_count`, `report.metadata.report_date`, `report.metadata.organization`, `report.metadata.survey_period`; identitas lokal dapat berada di `report.designer.identity`. Demo section `cover` juga berisi `organization`, `author`, `survey_period`, `report_date`. Production menetapkan organization/author/survey period kosong. | Tersedia sebagian. Metadata dapat diberikan saat membuat report; tanggal laporan memiliki default. Institusi/program studi tidak ada sebagai field report standar. | Judul dan jumlah respons tersedia. Organisasi, author, periode survei bernilai `null`; tanggal laporan dibuat otomatis oleh Production Report Engine. | Tampilkan hanya nilai eksplisit. Cover menyembunyikan semua slot metadata opsional yang kosong. Jangan mengganti nilai kosong dengan nama institusi/prodi yang ditebak. | `report_date` adalah tanggal laporan, bukan periode pengumpulan. Identitas desain lokal bukan bukti identitas resmi proyek. |
| **2. Ringkasan dan KPI** | `report.response_count`; daftar lengkap pertanyaan pada konfigurasi snapshot yang cocok; `report.findings`; `report.recommendations`. Executive summary Demo menyimpan `respondent_count`, findings dan recommendations. `addKpiStrip()` sudah ada tetapi tidak dipanggil oleh renderer saat ini. | Response count, daftar pertanyaan pada snapshot, findings, dan rekomendasi tersedia. | Response count dan snapshot aktif tersedia pada pemanggil. Findings dapat kosong; recommendations Production kosong/tidak dikonfigurasi. | KPI responden memakai `report.response_count`. KPI pertanyaan memakai panjang daftar pertanyaan lengkap pada snapshot sumber yang sama, termasuk pertanyaan tanpa jawaban valid. Jika daftar lengkap tidak tersedia/tidak cocok, jangan tampilkan angka tebakan. KPI ketiga tidak ditampilkan tanpa field/penanda eksplisit. Jika findings >5, tampilkan lima dan indikator dinamis; daftar lengkap tetap di bagian Hasil. | Response count bukan jumlah jawaban valid untuk setiap pertanyaan. `question_statistics.length` tidak cukup jika statistik tidak mencakup semua pertanyaan. |
| **3. Profil responden** | Demo: `analysis.profile_distributions`, disalin ke `sections[id=respondent_profile].content.distributions`. Field distribusi ditentukan oleh `PROFILE_DISTRIBUTION_FIELDS` pada adapter Demo. | Tersedia sebagai agregat sintetis untuk field profil tertentu. Bukan klasifikasi pertanyaan berdasarkan judul. | Tidak ada profil responden dalam `question_statistics`/section Production saat ini. XLSX Production menyatakan profil tambahan tidak tersedia. | Demo hanya menampilkan distribusi yang memang dikeluarkan analysis dan diberi label simulasi. Production menyembunyikan bagian profil. Jangan menyimpulkan profil dari radio/select atau judul pertanyaan. | Data profil Demo sintetis; label tidak boleh disajikan sebagai profil responden lapangan. |
| **4. Metodologi** | `sections[id=methodology].content`: `data_source`, `data_status`, `respondent_count`, `collection_period`, `population`, `sample_method`, `collection_method`, dan `analysis_methods`. ID Master/snapshot tersedia di model sumber untuk Lampiran, bukan untuk ditampilkan di bagian metodologi. | Sumber, n, `sample_method`, metode pengumpulan dan metode analisis tersedia; periode dapat kosong; populasi `null`. Teks metode merupakan nilai model. | Sumber, n, metode pengumpulan dan metode analisis tersedia; periode/populasi `null`; `sample_method` menjelaskan respons yang cocok dengan versi aktif. | Informasi inti yang wajib bagi pembaca (sumber/status data, n, cara pengumpulan, metode analisis) ditampilkan; jika field inti itu kosong, tampilkan `Belum diisi`. Periode/populasi hanya ditampilkan jika tersedia dan relevan. `sample_method` Production tidak ditampilkan di V2; jangan mengganti label atau teksnya dengan makna metodologis baru. ID Master/snapshot hanya di Lampiran > Informasi Sumber Data. | `sample_method` Production bukan desain sampling penelitian. Jangan menampilkan nilai itu sebagai “Metode Sampel”. |
| **5. Distribusi jawaban per pertanyaan** | `question_statistics[]`: `question_id`, `title`, `type`, `valid_response_count`, `distribution[]` (`value`, `count`, `percentage`), dan kadang `descriptive_statistics`. Pertanyaan matriks memakai `rows[]`. | Tersedia untuk tipe yang didukung oleh Demo adapter. Jawaban kosong dikeluarkan dari penyebut. Beberapa tipe teks hanya menghasilkan hitungan. | Tersedia untuk tipe yang didukung Production analyzer; data hanya dari snapshot aktif dan respons versi aktif. | Tabel memakai count/percentage yang sudah dihitung engine. Jika denominator suatu pertanyaan nol, tampilkan `n = 0`, setiap opsi yang dikenal dari konfigurasi memiliki count `0`, dan persentase `—`. | Jangan menghitung ulang persentase dari angka tampilan atau mengasumsikan penyebut sama dengan total response count. |
| **6. Multiple choice / checkbox** | `type === "checkbox"`; `valid_response_count` adalah jumlah jawaban array valid, tidak kosong, dan seluruh nilainya ada dalam `typeSettings.checkbox.options`. `distribution` berisi count dan percentage per opsi. | Tersedia. Urutan distribusi saat ini mengikuti urutan opsi konfigurasi. | Tersedia. Validasi yang sama diterapkan di Production. | View-model mengurutkan count menurun; jika seri, gunakan urutan konfigurasi. Tanpa penanda struktural “Lainnya”, semua opsi mengikuti urutan aturan tipe; tidak ada pencocokan teks khusus. Catatan wajib: “Boleh memilih lebih dari satu. Persentase dihitung dari {n} responden valid; total persentase dapat melebihi 100%.” `{n}` adalah `valid_response_count` checkbox. Jika n=0, tampilkan persentase `—`. | Count opsi bukan jumlah orang unik lintas opsi. Persentase boleh >100%; jangan dinormalisasi agar jumlahnya 100%. Perubahan validasi jawaban invalid akan mengubah statistik dan dilarang pada adapter. |
| **7. Skala dan rating bintang** | `type === "scale"`/`"stars"`; distribusi nilai teramati dan `valid_response_count`. Statistik numerik tersedia bila nilai bisa dikonversi. Konfigurasi scale memiliki `options`, `min`, `max`; stars memiliki `count`. | Nilai statistik tersedia. Demo appendix menyalin opsi untuk beberapa tipe tetapi tidak menyalin konfigurasi `stars.count`; adapter perlu snapshot pertanyaan. | Nilai dan statistik tersedia, tetapi appendix Production tidak menyalin opsi/rentang. Perlu snapshot aktif untuk urutan lengkap. | Urutkan menurut konfigurasi skala/bintang, bukan frekuensi. Nilai yang tidak teramati hanya ditampilkan sebagai nol jika konfigurasi secara eksplisit mencantumkan titiknya. Jika n=0, tampilkan `n = 0`, count `0`, dan persentase `—`. | Mean/median adalah statistik engine; jangan membuatnya ulang. Tidak ada flag item terbalik pada skala/matriks. |
| **8. Matriks** | `question_statistics[].rows[]`: `label`, `valid_response_count`, `distribution[]`. Konfigurasi sumber menyimpan urutan `rows` dan `cols`. | Distribusi per pernyataan tersedia; snapshot Demo menyediakan label/urutan rows dan cols. | Distribusi per pernyataan tersedia; snapshot aktif tersedia pada pemanggil, tetapi appendix Production tidak membawa konfigurasi lengkap. | Setiap baris menggunakan `row.valid_response_count` sebagai n. Urutan pernyataan dan skala mengikuti konfigurasi snapshot yang sama. Persentase memakai denominator baris. Jika n baris nol, tampilkan n `0`, count kategori `0`, persentase `—`, dan tanpa temuan terbanyak. | `question.valid_response_count` tidak ada untuk matriks saat ini. `addQuestionTitle()` membaca field itu, sehingga n matriks dapat salah menjadi 0. Renderer juga memakai lima label tetap dan pencocokan substring; V2 harus memakai konfigurasi, bukan menafsirkan label. |
| **9. Temuan** | `report.findings[]` berisi `question_id` dan `text`. Demo findings berasal dari `analysis.findings`; Production menyusun teks berdasarkan distribusi tertinggi. | Tersedia sebagai kalimat jadi dan ID pertanyaan. | Tersedia bila ada distribusi valid; dapat kosong. | Tampilkan kalimat persis seperti sumber. Jika lebih dari lima, ringkasan menampilkan lima dan indikator `Menampilkan 5 dari [jumlah aktual] temuan. Seluruh temuan tersedia pada bagian Hasil.` `[jumlah aktual]` adalah `report.findings.length`. Semua findings ditampilkan lengkap pada bagian Hasil. | Jangan parse teks untuk memperoleh count/persentase. Jangan mengarang judul jika lookup gagal. Jumlah temuan belum tentu sama dengan jumlah pertanyaan karena beberapa tipe tidak menghasilkan distribusi. |
| **10. Rekomendasi** | Demo `recommendations[]`: `question_id`, `basis_value`, `basis_count`, `text`. Production `recommendations[]` kosong, section berstatus `not_configured`. | Tersedia untuk sebagian pertanyaan numerik melalui generator berbasis aturan yang ada. | Belum tersedia sebagai butir yang disahkan. | Demo hanya menampilkan teks yang sudah ada; gunakan `question_id` untuk lookup judul. Jika ID tidak ditemukan, jangan lampirkan judul. Production menyembunyikan bagian bila tidak ada butir. | Kalimat generator Demo berisi saran “Pertimbangkan…”; jangan memperluas atau menulis rekomendasi baru. “Rekomendasi” tidak boleh dianggap rekomendasi Production yang disahkan. |
| **11. Keterbatasan** | `sections[id=limitations].content.items`. Demo memiliki daftar tetap tentang data sintetis, periode/populasi, jawaban terbuka, AI. Production memiliki daftar tetap terkait respons aktif dan interpretasi yang belum disahkan. | Tersedia sebagai daftar statis. | Tersedia sebagai daftar statis. | V2 menampilkan teks yang tersedia tanpa membuat butir baru. Penyaringan bersyarat hanya boleh berdasarkan field/keadaan eksplisit; kontrak saat ini belum menyediakan flag per butir. | Teks statis bisa tidak sesuai untuk kondisi tertentu. Jangan mengklaim sebuah kondisi “benar” hanya karena ada kalimat umum di daftar. |
| **12. Lampiran** | Demo `sections[id=appendices].content`: `master_template_id`, `master_snapshot_version_id`, `questions[]` dengan ID, judul, tipe, required, dan sebagian options/rows/columns. Production questions hanya ID, judul, tipe, required; juga Master/snapshot ID. | Data pertanyaan dan referensi Master/snapshot tersedia di model; komponen bisa dinonaktifkan oleh desain lama. | Data daftar pertanyaan dan ID sumber tersedia; komponen bisa diaktifkan melalui desain laporan. | Tampilkan daftar pertanyaan dari snapshot yang sama dengan statistik. Tambahkan bagian **Informasi Sumber Data** dengan label “ID Master survei” dan “ID snapshot versi survei”; tampilkan nilai ID persis apa adanya. Jika ID tidak tersedia, sembunyikan barisnya. ID tidak tampil di cover atau badan laporan. | Jangan mencampur snapshot aktif dan versi lain atau menyamarkan nilai ID. Lampiran daftar pertanyaan bukan salinan jawaban atau instrumen lengkap. |

## 3. Denominator dan persentase

| Jenis | `valid_response_count` / denominator | Jumlah opsi | Persentase per opsi |
|---|---|---|---|
| Ya/Tidak, radio, select | Jumlah jawaban valid untuk pertanyaan tersebut; nilai kosong tidak dihitung. | Satu jawaban per responden valid. | Jika n>0, salin persentase engine (`count / valid_response_count × 100`); jika n=0, tampilkan `—`. |
| Checkbox / multiple choice | Jumlah responden dengan array jawaban tidak kosong dan semua pilihan valid. | Satu responden dapat memilih beberapa opsi. | Jika n>0, salin persentase engine. Total opsi **dapat melebihi 100%**. Jika n=0, tampilkan `—`. |
| Skala | Jumlah jawaban valid untuk pertanyaan skala. | Satu nilai per responden valid. | Jika n>0, salin persentase engine; jika n=0, tampilkan `—`. |
| Rating bintang | Jumlah jawaban valid untuk pertanyaan bintang. | Satu nilai rating per responden valid. | Jika n>0, salin persentase engine; jika n=0, tampilkan `—`. |
| Matriks per pernyataan | `rows[i].valid_response_count`, bukan field pertanyaan/global response count. Nilai dapat berbeda antarbaris. | Satu jawaban per responden untuk tiap baris yang dijawab. | `row.distribution[j].count / row.valid_response_count × 100`; jika denominator nol, tampilkan `—`. |

Istilah kontrak:

- **Jumlah responden (`report.response_count`)**: responden yang masuk ke laporan dari snapshot aktif/skenario. Tidak menjamin menjawab setiap pertanyaan.
- **Jumlah jawaban valid (`valid_response_count`)**: jumlah jawaban sah untuk satu pertanyaan; pada matriks berlaku per baris.
- **Jumlah pilihan yang dipilih**: total kejadian pilihan checkbox; dapat lebih besar daripada jumlah responden.
- **Jumlah respons per opsi (`count`)**: jumlah responden valid yang memilih nilai/opsi tersebut.
- Untuk denominator nol pada pertanyaan biasa maupun setiap baris matriks, tampilkan `n = 0`, count opsi `0`, dan persentase `—`. Tanda pisah adalah aturan format berdasarkan denominator nol; nilai statistik sumber tidak dihitung ulang. Jangan menghasilkan temuan “terbanyak”.

## 4. Aturan urutan data

1. **Checkbox:** urut count terbesar ke terkecil. Seri diurutkan menurut urutan opsi pada konfigurasi snapshot sumber. Jangan mengubah urutan `distribution` sumber; buat urutan view-model terpisah.
2. **Radio/select/Ya-Tidak:** urutan opsi dari konfigurasi survei, bukan urutan kemunculan respons dan bukan frekuensi.
3. **Skala/bintang:** urutan titik sesuai konfigurasi. Stars memakai `count`/rentang konfigurasi; scale memakai daftar opsi/rentang yang tersedia.
4. **Matriks:** urutan pernyataan `typeSettings.matrix.rows`, lalu urutan kategori `typeSettings.matrix.cols`.
5. **“Lainnya”:** jangan mendeteksi, memindahkan, atau memberi perlakuan khusus berdasarkan teks. Tanpa penanda struktural, opsi tetap mengikuti aturan urutan jenis pertanyaannya.
6. Tie-break yang diterapkan V2 hanya untuk checkbox. Pada jenis lain, urutan konfigurasi tetap menjadi kebenaran tampilan.

## 5. Kontrak temuan dan rekomendasi

- Sumber adalah `report.findings` dan `report.recommendations`; setiap butir dihubungkan memakai `question_id`.
- `text` dipertahankan **persis**. View-model tidak mengekstrak angka, kategori, atau judul dengan parsing kalimat.
- Jika lookup `question_id` ke daftar pertanyaan tidak berhasil, tampilkan kalimat sumber tanpa judul tambahan atau sembunyikan elemen tambahan yang bergantung pada judul; jangan menebak.
- Ringkasan menampilkan semua temuan jika jumlahnya ≤5. Jika >5, tampilkan lima sebagai cuplikan dan indikator persis `Menampilkan 5 dari [jumlah aktual] temuan. Seluruh temuan tersedia pada bagian Hasil.` Jumlah aktual adalah `report.findings.length`. Bagian Hasil tetap menampilkan seluruh `report.findings`, tidak dipotong.
- Hasil per pertanyaan tetap memuat seluruh statistik yang dikeluarkan engine. Cuplikan ringkasan bukan pengganti tabel/hasil lengkap.
- Rekomendasi Demo hanya teks generator yang tersedia. Production saat ini tidak menyediakan rekomendasi; bagian disembunyikan bila kosong.
- Tidak ada temuan/rekomendasi baru, kalkulasi temuan baru, interpretasi AI, atau kalimat simpulan bebas di adapter.

## 6. Kontrak matriks

View-model V2 untuk setiap baris matriks wajib menyediakan:

```text
question_id
question_title
statement_label
statement_index
valid_response_count       # dari rows[i].valid_response_count
categories[]               # konfigurasi cols, dalam urutan sumber
categories[].label
categories[].count         # lookup dari rows[i].distribution berdasarkan nilai kategori
categories[].percentage    # nilai dari engine; jangan hitung ulang
```

Aturan:

- Cocokkan baris statistik ke baris konfigurasi dengan label yang sama dan urutan snapshot yang sama. Jika tidak cocok, jangan mengarang nilai atau memindahkan nilai antarbaris; laporkan data tidak cocok dan jangan merender baris yang tidak dapat dipetakan.
- Kategori yang ada di konfigurasi tetapi tidak ada di distribusi hanya boleh ditampilkan sebagai nol jika kontrak menyatakan kategori itu memang bagian skala sumber. Jangan menambah nilai observasi.
- Jangan mengasumsikan item positif/negatif, reverse scoring, atau mengubah warna berdasarkan penilaian. Ikuti urutan kategori sumber dan gunakan warna sebagai identitas posisi saja.
- `question.valid_response_count` tidak digunakan untuk n matriks. Bug tampilan lama dikonfirmasi secara struktur: analyzer Demo dan Production mengembalikan `rows[]` dengan count per baris dan tidak menaruh count di tingkat matriks; `addQuestionTitle()` membaca properti tingkat pertanyaan. Solusi V2 adalah adapter mengeluarkan `valid_response_count` untuk setiap row-view, bukan mengubah Report Engine.

## 7. Metadata, KPI, dan profil responden

### Metadata

- Tanggal laporan berasal dari `report.metadata.report_date`; tanggal ini bukan periode survei.
- Periode hanya ditampilkan jika `report.metadata.survey_period` atau `methodology.collection_period` memiliki nilai eksplisit.
- `submitted_at` tidak dipakai untuk menghitung periode resmi.
- Organisasi/institusi, author, program studi, dan populasi hanya ditampilkan jika field sumber tersedia. Nilai Production `null` tetap kosong.
- Aturan tampilan: sembunyikan semua slot metadata opsional yang kosong pada cover. Pada metodologi, tampilkan `Belum diisi` hanya untuk informasi inti yang wajib bagi pembaca; field opsional/tidak relevan disembunyikan. Jangan menampilkan placeholder itu sebagai metadata faktual. ID Master/snapshot tidak ditampilkan di cover atau badan, hanya di Lampiran > Informasi Sumber Data bila tersedia.
- `sample_method` Production tidak ditampilkan di V2. Teks tersebut menerangkan kecocokan respons dengan versi aktif, bukan desain sampling; jangan menampilkan dengan label “Metode Sampel” atau menggantinya dengan label yang menyiratkan makna metodologis baru.

### KPI

- **Responden:** `report.response_count`.
- **Pertanyaan:** jumlah seluruh pertanyaan pada konfigurasi snapshot yang menjadi sumber report, termasuk yang tidak memiliki jawaban valid atau tidak menghasilkan distribusi. Snapshot harus cocok dengan report. Jangan memakai `question_statistics.length` bila statistik tidak mencakup semua pertanyaan. Jika daftar pertanyaan lengkap tidak tersedia atau snapshot tidak cocok, jangan menebak/tampilkan angka.
- **KPI ketiga:** tidak ditampilkan. Master contoh memiliki pertanyaan stars berjudul penilaian keseluruhan, tetapi tidak memiliki flag terstruktur untuk menjadikan statistiknya KPI.

### Profil

- Demo boleh menampilkan hanya `analysis.profile_distributions` yang memang tersedia dan diberi konteks data sintetis.
- Production tidak memiliki distribusi profil pada report saat ini; jangan mengubah pertanyaan demografis menjadi profil secara otomatis.
- Field masa depan yang diperlukan: penanda pertanyaan/field sebagai profil, label profil yang disetujui, serta definisi denominator dan aturan privasinya. Untuk KPI ketiga diperlukan `overall_metric`/penanda serupa yang memiliki sumber dan definisi terstruktur. **Field tersebut tidak dibuat pada fase ini.**

## 8. Field/data yang belum tersedia atau perlu adapter

| Kebutuhan | Kondisi aktual | Penanganan V2 |
|---|---|---|
| Penanda pertanyaan profil | Tidak ada flag pertanyaan; Demo memiliki profil agregat dataset, Production tidak. | Hanya pakai agregat Demo yang ada; Production sembunyikan. |
| Penanda pertanyaan kunci | Tidak ditemukan. | Jangan melakukan prioritisasi otomatis selain cuplikan 5 sesuai instruksi. |
| Penanda KPI overall | Tidak ada, meski ada judul pertanyaan yang tampak relevan. | Tidak ada KPI ketiga. |
| Pertanyaan per seksi survei | Report memproyeksikan pertanyaan sebagai daftar; tidak ada section ID pada statistik report. | Urutan pertanyaan mengikuti snapshot. |
| Pilihan skala/stars lengkap | Sebagian tersedia dari konfigurasi snapshot, tidak seluruhnya disalin ke report Production; stars count tidak disalin ke lampiran Demo. | Adapter menerima konfigurasi pertanyaan dari snapshot yang cocok. |
| Denominator matriks tingkat pertanyaan | Tidak ada dan memang tidak tepat untuk semua pernyataan. | Gunakan `rows[].valid_response_count`. |
| Penanda item matriks terbalik | Tidak ditemukan. | Tidak membalik warna/arti dan tidak memberi klaim positif-negatif. |
| Institusi, program studi, populasi | Kosong/tidak ada pada Production report standar; metadata Demo bisa diberikan sebagian. | Cover menyembunyikan slot opsional kosong; metodologi memakai `Belum diisi` hanya bagi informasi inti wajib, dan menyembunyikan field opsional/tidak relevan. Tanpa tebakan. |
| Periode survei resmi | Production `null`; timestamp respons tersedia di jalur sumber tetapi tidak dirangkum report. | Hanya gunakan metadata eksplisit. |
| Daftar pertanyaan lengkap untuk KPI | Statistik report dapat tidak mencakup pertanyaan yang tidak menghasilkan distribusi; konfigurasi snapshot adalah sumber daftar lengkap. | Hitung dari daftar konfigurasi snapshot yang cocok; jika tidak tersedia/tidak cocok, jangan tampilkan angka tebakan. |
| Rekomendasi Production | Array kosong, status belum dikonfigurasi. | Sembunyikan bagian jika tidak ada butir. |
| Analisis kualitatif jawaban terbuka | Report hanya memberi jumlah jawaban; isi teks mentah berada pada respons sumber, bukan statistik report. | Hanya tampilkan jumlah dan keterbatasan yang sudah ada. |
| Label “Lainnya” terstruktur | Tidak ada penanda lintas tipe. | Pertahankan urutan konfigurasi. |

## 9. Daftar keputusan dan pertanyaan tersisa

### A. Sudah dapat dikunci

- Target V2 adalah Demo Akademik; Business/Organisasi di luar cakupan.
- Production tetap menggunakan renderer lama.
- Tidak mengubah `createDemoPdf()` secara global sehingga jalur Production berubah.
- Adapter read-only menggunakan report, analysis agregat, dan konfigurasi pertanyaan yang diperlukan; tidak menerima raw response arrays.
- Tidak mengubah Report Engine, statistik, database, snapshot, maupun skema respons.
- Tidak membuat narasi atau interpretasi AI baru; tidak melakukan perhitungan statistik baru.
- Class B dan kalkulasi tambahan ditunda.
- Penyebut matriks adalah `valid_response_count` per pernyataan.
- Checkbox boleh berjumlah persentase >100%; tidak dinormalisasi.
- Metadata yang kosong tidak ditebak; cover menyembunyikan slot opsional kosong, metodologi menampilkan `Belum diisi` hanya bagi informasi inti wajib dan menyembunyikan yang opsional/tidak relevan.
- ID Master dan snapshot yang tersedia hanya tampil di Lampiran > Informasi Sumber Data, dengan nilai sumber persis; baris kosong disembunyikan.
- `sample_method` Production tidak ditampilkan sebagai “Metode Sampel” dan tidak diberi label pengganti yang menyiratkan desain sampling.
- Temuan/rekomendasi ditautkan melalui `question_id` dan teks sumber tidak diubah.
- Semua findings tetap tersedia di bagian Hasil; bila lebih dari lima, ringkasan menampilkan lima dan indikator dinamis memakai `report.findings.length`.
- “Lainnya” tidak dideteksi/dipindahkan berdasarkan teks; urutan mengikuti konfigurasi dan aturan tipe.
- Untuk denominator nol, pertanyaan dan setiap baris matriks memiliki n `0`, count opsi `0`, persentase `—`, tanpa temuan terbanyak.
- KPI jumlah pertanyaan memakai seluruh daftar konfigurasi snapshot yang cocok, bukan `question_statistics.length` jika tidak lengkap.

### B. Perlu keputusan produk

1. Apakah informasi metodologi tertentu di luar sumber/status data, n, cara pengumpulan, dan metode analisis termasuk informasi inti yang wajib bagi pembaca? Aturan umum placeholder telah diputuskan, tetapi daftar field inti tambahan memerlukan keputusan produk.
2. Apakah ada definisi produk tambahan untuk field opsional yang dianggap wajib pada laporan tertentu? Tanpa keputusan tersebut field akan disembunyikan jika kosong.
3. Adakah kategori output lain yang nanti memerlukan penanda KPI/profile/key-question? Tidak ada yang diaktifkan pada fase ini.

### C. Perlu perubahan model di masa depan

- Flag terstruktur pertanyaan profil, pertanyaan kunci, dan overall metric.
- Metadata institusi, program studi, populasi, periode dan identitas penyelenggara bila dibutuhkan Production.
- Definisi pertanyaan/seksi survei bila pengelompokan hasil diperlukan.
- Penanda item matriks terbalik jika analisis/penyajian kelak memerlukannya. Perlakuan khusus kategori “Lainnya” hanya dapat dipertimbangkan jika ada kebutuhan produk dan penanda struktural; tidak ada pencocokan teks di adapter saat ini.
- Rekomendasi Production yang disahkan beserta ID pertanyaan dan bukti terstruktur.
- Kontrak statistik yang menyimpan konfigurasi opsi/rentang lengkap pada report, jika adapter tidak boleh bergantung pada snapshot.

Field tersebut adalah kebutuhan masa depan, **bukan perubahan yang dibuat oleh Fase 1**.

### D. Risiko implementasi

- Jalur ekspor Production juga memanggil renderer bersama. V2 harus dipilih eksplisit pada call site Demo, dan Production harus tetap memanggil jalur lama.
- Snapshot konfigurasi dan `question_statistics` harus cocok pada versi yang sama. ID/label tidak cocok berarti gagal memetakan, bukan fallback tebakan.
- Jangan memutasi urutan array sumber; buat view-model baru untuk urutan tampilan.
- Jangan menghitung ulang persentase, mean, median, mode, atau denominator.
- Raw response arrays mengandung jawaban/responden; jangan teruskan ke adapter atau log.
- Statistik matriks harus diuji per pernyataan, termasuk jumlah valid yang berbeda antarbaris.
- Test perubahan data/analisis yang sudah ada di worktree bukan bagian dari adapter visual; perubahan itu tetap belum disetujui.
- Status Git saat audit mencakup perubahan CSS/UI, report code/test, font, PDF preview, dokumen dan paket master. Jangan menganggap seluruh perubahan itu milik PDF v2 atau memasukkannya ke commit tanpa persetujuan.

## 10. Acceptance criteria Fase 1 — Read-only Adapter

Fase 1 dinyatakan selesai hanya bila:

1. Adapter menerima `report`, hasil analisis agregat, dan konfigurasi pertanyaan snapshot yang sama; tidak menerima/membawa raw response arrays.
2. Adapter tidak mengubah objek input, statistik, urutan data sumber, Report Engine, snapshot, database, atau skema respons.
3. KPI responden sama persis dengan `report.response_count`; KPI pertanyaan sama dengan jumlah seluruh pertanyaan pada konfigurasi snapshot yang cocok, termasuk tanpa jawaban valid/tanpa distribusi. Jika daftar lengkap atau kecocokan snapshot tidak dapat dipastikan, jumlah tidak ditebak. KPI ketiga tidak dibuat.
4. Distribusi scalar menyalin count dan percentage engine tanpa menghitung ulang. Penyebut terdokumentasi sebagai jumlah jawaban valid untuk pertanyaan tersebut. Jika n=0, view-model menunjukkan n `0`, count `0`, percentage `—`, dan tidak menghasilkan temuan terbanyak.
5. Checkbox menampilkan valid response count sebagai denominator, mencatat bahwa jumlah persentase dapat >100%, mengurutkan count menurun, dan memakai urutan opsi konfigurasi untuk tie.
6. Radio/select mengikuti urutan konfigurasi; scale/stars mengikuti titik konfigurasi; matriks mengikuti urutan row/col konfigurasi.
7. View-model matriks memberi label, urutan, count, percentage, dan valid response count per row. Tidak ada pembacaan `question.valid_response_count` untuk denominator matriks. Baris dengan n=0 menunjukkan count `0`, percentage `—`, dan tanpa temuan terbanyak.
8. Temuan/rekomendasi ditautkan hanya dengan `question_id`; teks sumber tetap identik. Lookup gagal tidak menghasilkan judul tebakan atau teks baru. Jika jumlah findings >5, ringkasan menampilkan lima dan indikator dinamis dengan total `report.findings.length`; seluruh findings tampil lengkap di bagian Hasil.
9. Production yang tidak memiliki rekomendasi/profil tidak memperoleh konten sintetis. ID Master/snapshot yang ada hanya tampil persis di Lampiran > Informasi Sumber Data; baris tanpa ID disembunyikan.
10. Field kosong tidak diisi tebakan; cover menyembunyikan slot metadata opsional kosong; metodologi menampilkan `Belum diisi` hanya untuk informasi inti wajib dan menyembunyikan informasi opsional/tidak relevan. `sample_method` Production tidak ditampilkan sebagai “Metode Sampel”. Tidak ada periode hasil perhitungan `submitted_at`, identitas, populasi, KPI, profil, interpretasi AI, atau Class B baru.
11. Adapter menolak atau secara eksplisit menandai ketidakcocokan antara statistik, konfigurasi, dan snapshot; tidak menggunakan fallback diam-diam.
12. Pemilihan V2 hanya di jalur Demo Akademik; Production tetap menggunakan renderer lama tanpa perubahan output yang disengaja.

**Batas Fase 1:** acceptance ini menguji kontrak/view-model dan isolasi data. Belum mencakup PDF, komponen visual, pagination, atau pengalihan Production.
