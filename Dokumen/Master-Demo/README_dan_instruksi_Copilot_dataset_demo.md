# Dataset Demo Responden Survei App — Panduan Integrasi

## File yang disiapkan
- `surveiapp_100_responden_sintetis.csv`
- `surveiapp_100_responden_sintetis.json`
- `surveiapp_100_responden_sintetis.xlsx`

Dataset ID: `demo-responden-id-100-v1`
Versi: `1`
Status wajib: `SYNTHETIC_DEMO_ONLY`
Jumlah: 100 profil
Semua nama dan profil adalah data sintetis, bukan data orang nyata.

## Instruksi untuk Copilot
Siapkan fondasi kode dan tempat penyimpanan dataset demo ini di Survei App, **tanpa mengubah alur survei nyata, Master yang sudah berjalan, autentikasi, RLS, RPC, atau tabel produksi yang ada**.

1. Baca struktur aplikasi dan skema Supabase yang sudah ada terlebih dahulu. Jangan membuat tabel duplikat untuk Master, versi Master, project, atau response jika entitas tersebut sudah tersedia.
2. Buat modul/ruang terpisah untuk **Demo Dataset** agar data contoh tidak pernah tercampur dengan respons survei nyata. Beri label dan badge “DATA SIMULASI”.
3. Gunakan `dataset_id` sebagai identitas dataset; jangan memakai nama responden sebagai primary key. `respondent_id` (`SIM-001` s.d. `SIM-100`) hanya ID demo dalam dataset.
4. Pertahankan kolom profil dari JSON/CSV. Field wilayah adalah kabupaten/kota dan provinsi simulasi, bukan alamat rumah. Jangan menambah alamat lengkap, nomor HP, email, atau identitas sensitif.
5. Siapkan pemetaan profil ke skenario Master demo: Akademik, Bisnis, Organisasi, Pariwisata, dan UMKM. Jangan menganggap semua profil cocok untuk semua skenario; gunakan `tag_relevansi` dan filter yang sesuai.
6. Dataset profil **belum berisi jawaban kuesioner**. Jawaban harus dibuat sebagai data skenario terpisah, relevan dengan pertanyaan dan versi snapshot Master yang dipakai. Jangan menghasilkan satu set jawaban generik yang dipaksakan ke semua Master.
7. Siapkan struktur konseptual/adapter untuk demo scenario, synthetic response, analysis output, dan report output. Reuse tabel existing jika cocok; usulkan migration baru hanya setelah menunjukkan schema map dan menjelaskan mengapa tabel existing tidak memadai. Jangan jalankan migration atau insert Supabase tanpa persetujuan.
8. Pastikan setiap layar demo, chart, tabel, ekspor, analisis AI, dan laporan menampilkan disclaimer:
   “DATA SIMULASI SURVEI. Seluruh nama, profil, jawaban, dan hasil survei pada contoh ini merupakan data sintetis untuk demonstrasi dan edukasi. Data tidak berasal dari responden nyata dan tidak menggambarkan hasil survei lapangan yang sebenarnya.”
9. Jangan campurkan dataset demo dengan tab Respons survei real, statistik pemilik survei, atau export respons real. Beri filter/status sumber data yang eksplisit.
10. Tambahkan test yang memverifikasi status demo, pemisahan dari respons real, jumlah profil 100, ID unik, disclaimer, serta pemetaan versi snapshot. Jangan merusak test existing.
11. Pada tahap ini cukup siapkan tempat, loader/validator, tipe data, dan rancangan integrasi yang aman. Jangan membuat fake live responses atau mengubah UI publikasi produksi sebelum rencana integrasi disetujui.

## Output yang diminta dari Copilot
- Ringkasan file dan modul yang dibuat/diubah.
- Pemetaan dataset terhadap schema Supabase existing.
- Rekomendasi struktur skenario dan respons sintetis, dengan alasan jika perlu schema baru.
- Test yang dijalankan dan hasilnya.
- Konfirmasi eksplisit bahwa tidak ada insert Supabase, migration, perubahan RLS/RPC, atau deploy tanpa persetujuan.

## Catatan produk
Target demo menyajikan proses utuh: Master/kuesioner → dataset profil terpilih → jawaban sintetis sesuai skenario → analisis statistik yang dihitung dari data → interpretasi → laporan contoh. Hasil harus dihitung dari data, bukan angka atau temuan yang dikarang. Analisis AI hanya membantu interpretasi dan rekomendasi, tidak boleh mengubah angka dasar.

## Fondasi kode yang disiapkan

- `assets/js/demo-dataset.js` menyediakan loader JSON, validator skema dan ID, filter profil berdasarkan tag relevansi, metadata label/disclaimer, serta adapter skenario demo.
- `assets/js/demo-dataset.test.mjs` menguji status dan pemisahan data demo, 100 profil, ID unik, kolom dataset, disclaimer, filter relevansi, dan pengikatan versi snapshot Master.
- Loader membaca `surveiapp_100_responden_sintetis.json` dari folder ini. Tidak ada pemuatan otomatis ke alur survei, halaman publik, tab Respons, ataupun ekspor respons nyata.
- Fondasi tahap 1 menyediakan adapter in-memory yang kosong. Tahap 2 menambahkan katalog lima skenario dan hanya mengisi jawaban saat Master serta versi snapshot yang dipin berhasil dimuat dan divalidasi.
- Metadata presentasi menyediakan badge `DATA SIMULASI`, status `SYNTHETIC_DEMO_ONLY`, sumber `synthetic_demo`, dan disclaimer lengkap untuk dipakai oleh layar, chart, tabel, ekspor, analisis AI, serta laporan demo. UI demo belum dihubungkan pada tahap ini.

## Pemetaan ke schema Supabase yang tersedia

| Kebutuhan | Entitas/penyimpanan sekarang | Keputusan |
|---|---|---|
| Identitas dataset dan 100 profil sintetis | File JSON lokal; `dataset_id` adalah identitas dataset | Tidak ditaruh di `survei.responses` atau tabel profil pengguna. `respondent_id` hanya ID dalam dataset. |
| Metadata Master | `survei.master_templates` | Gunakan ID Master yang tersedia; tidak membuat tabel Master baru. |
| Versi dan snapshot pertanyaan | `survei.master_template_versions.config` menyimpan config Builder v2 yang versioned | Skenario wajib menunjuk `master_snapshot_version_id` dan menyimpan snapshot versi yang benar-benar dipakai; jangan menargetkan Master secara generik atau hanya versi terkini. |
| Project/survei pengguna | `survei.surveys` | Entitas ini mewakili survei nyata milik organisasi, bukan wadah dataset demo. Tidak digunakan untuk menyimpan skenario demo. |
| Respons nyata | `survei.responses`, terhubung ke `survey_id` dan `survey_version_id`, dengan jawaban JSON | Tidak cocok untuk respons sintetis: tabel ini masuk alur publikasi/pengiriman respons nyata, terikat ke survei/versi dan kebijakan akses; menggunakannya akan mencampur data demo dan respons pemilik survei. |
| Skenario, respons sintetis, analisis, laporan | Adapter JavaScript in-memory pada tahap ini | Tidak memerlukan migration untuk fondasi saat ini. Jika kelak perlu persistensi, ajukan schema/tabel demo terpisah setelah desain, pemisahan akses, dan persetujuan. Jangan membuat data respons generik. |

Referensi format Master ada di `docs/master-survey-format-reference.md`. File migration lokal mendefinisikan tabel inti survei/respons dan migration akses Master merujuk `survei.master_templates` serta `survei.master_template_versions`; migration pembuat tabel Master tidak ada dalam riwayat lokal yang diperiksa. Karena itu pemetaan Master di atas mengikuti referensi format dan penggunaan yang ada, bukan asumsi bahwa migration Master tersedia pada repository ini.

Kategori skenario dipetakan ke tag profil yang sama: `akademik`, `bisnis`, `organisasi`, `pariwisata`, dan `umkm`. Profil tanpa tag atau tanpa tag yang cocok tidak dimasukkan ke skenario tersebut. Untuk membuat jawaban sintetis kelak, generator harus menerima pertanyaan dan snapshot versi yang dipin; jawaban, analisis, dan laporan harus menjadi output skenario terpisah dan tidak pernah ditulis sebagai respons produksi.

Tahap ini tidak menjalankan migration atau insert Supabase, tidak mengubah tabel/RLS/RPC/autentikasi, dan tidak melakukan deploy.

## Tahap 2 — Skenario, respons sintetis, analisis, dan laporan

Katalog dan adapter berada di `assets/js/demo-scenarios.js`. Referensi berikut diperiksa dengan query `SELECT` baca-saja ke Supabase; skenario selalu meminta objek Master dan baris versi berisi `config` yang cocok dengan ID persis ini.

| Skenario | Master | ID Master | Snapshot versi | Status Master saat diperiksa | Profil terpilih |
|---|---|---|---|---|
| Akademik | `M10-AKA-01` — Kuesioner Penelitian Akademik Kuantitatif | `0f274beb-9e0c-5934-acbc-e3fb6400a12e` | `645ddafc-8cbb-5558-b1f8-4b714a5315c1` (v1) | published | 11 |
| Bisnis | `M10-BIS-03` — Kepuasan Pelanggan dan Kualitas Layanan | `3015254a-1b18-5fe6-86b1-3209b528fd7e` | `82eba357-085a-5c07-b747-5c17e01409e7` (v1) | published | 55 |
| Organisasi | `M10-ORG-08` — Kebutuhan dan Kepuasan Anggota Organisasi | `b1f5f840-c9f5-5879-9e51-b51434e9e69a` | `c42529e4-3628-5972-ba64-36220a06781b` (v1) | published | 63 |
| Pariwisata | `M10-PAR-10` — Pengalaman dan Kepuasan Wisatawan atau Peserta Event | `39f6c2cc-53da-53cc-a251-ae2891372d2a` | `a2b8a2f1-4552-5ea1-b940-34fd95621e1e` (v1) | published | 78 |
| UMKM | `M03-BIZ-05` — Asesmen Kesiapan dan Kebutuhan Pengembangan UMKM | `e36f934b-bb1e-4844-a8dd-e57a0f4d68cf` | `ca83b572-64bb-4841-8b80-31a91affb01d` (v1) | draft | 17 |

Master UMKM masih berstatus `draft`, tetapi row versi 1 dan config-nya ditemukan. Adapter menggunakannya hanya sebagai skenario demo yang dipin; tidak memublikasikan, mengubah, atau menjanjikan bahwa Master tersebut siap untuk survei nyata. Jika row Master/versi atau config yang cocok tidak tersedia, skenario menjadi `not_ready` tanpa respons.
Snapshot UMKM memakai tipe `textarea`; adapter demo dapat membuat jawaban teks untuk tipe tersebut, tetapi renderer survei bersama saat ini belum mendukungnya. Skenario ini karena itu siap untuk adapter data saja dan tidak boleh dihubungkan ke UI sebelum kompatibilitas renderer ditinjau.

Pemilihan profil memakai `tag_relevansi`; skenario Akademik juga mensyaratkan pekerjaan `Pelajar/Mahasiswa`, sedangkan UMKM mensyaratkan `status_pemilik_usaha = Ya`. Pertanyaan dan opsi tidak ditulis ulang oleh generator: ia menerima config v2 pada versi yang tepat, menolak ID versi/kategori yang tidak cocok atau tipe yang belum didukung, lalu membentuk nilai berdasarkan tipe pertanyaan, opsi snapshot, profil, ID responden, dan ID pertanyaan. Teks terbuka adalah contoh sintetis berlabel, bukan kutipan responden.

Setiap respons hanya objek in-memory dengan ID `scenario_id:respondent_id`, `data_source: synthetic_demo`, `dataset_id`, dan `master_snapshot_version_id`. Adapter tidak memanggil tabel atau RPC respons. Analisis menghitung frekuensi/persentase, statistik deskriptif skala/rating, serta tabulasi silang sederhana bila variabel tersedia. Ringkasan dan rekomendasi berasal dari hasil hitung; laporan hanya membungkus output tersebut. Interpretasi AI belum dibuat (`ai_interpretation: null`) dan diberi TODO eksplisit agar tidak mengubah angka dasar.

Test tahap 2 ada di `assets/js/demo-scenarios.test.mjs`; termasuk uji 5 definisi, ID unik, filter profil, jawaban sesuai tipe/opsi, versi snapshot, skenario belum siap, pemisahan dari respons nyata, statistik terhitung, dan laporan ber-disclaimer. UI demo terpisah memakai adapter ini; status saat ini dicatat pada tahap 3 dan 4 di bawah.

Tahap 2 tidak melakukan insert/update Supabase, migration, perubahan RLS/RPC/autentikasi, atau deploy. Pemeriksaan Master/snapshot hanya memakai query `SELECT`.

## Tahap 3 — UI demo end-to-end

UI berada pada `demo.html`, `assets/js/demo-ui.js`, dan `assets/css/demo.css`. Empat skenario published dapat dibuka; UMKM tetap `Belum Siap` karena Master masih draft dan snapshot memakai `textarea` yang belum didukung renderer. Tab laporan merender preview dari output adapter yang sama dan menyediakan ekspor JSON demo dengan badge serta disclaimer. UI demo tidak memakai `survei.responses`.

## Tahap 4 — Report Engine

`assets/js/demo-report-engine.js` membentuk dokumen terstruktur berversi dari satu output `analyzeDemoResponses`; modul ini tidak menghitung ulang statistik. `assets/js/demo-scenarios.js` menambahkan distribusi profil ke output analisis melalui helper frekuensi yang sama. Tabel/grafik mengambil array distribusi yang sama dan menyertakan disclaimer.

Template `academic` menyajikan pendahuluan, metodologi, profil, hasil, interpretasi, kesimpulan, rekomendasi, keterbatasan, dan lampiran. Template `professional` mengutamakan ringkasan eksekutif, ruang lingkup, temuan utama, insight, kesimpulan, rekomendasi praktis, serta rencana tindak lanjut. Metadata populasi/periode yang tidak tersedia dibiarkan kosong atau dinyatakan tidak tersedia; temuan AI tidak dibuat. Narasi laporan dapat diedit in-memory secara terpisah dari tabel dan angka sumber.

Ekspor yang tersedia tetap JSON untuk laporan demo. PDF, CSV, XLSX, PowerPoint, WhatsApp, dan email belum diimplementasikan atau diuji. CSS menyiapkan tampilan cetak A4 sebagai fondasi, bukan klaim bahwa ekspor PDF atau nomor halaman sudah tersedia. Preview laporan tersedia pada UI; perubahan narasi hanya bertahan selama sesi halaman dan belum tersimpan ke server.

Test Report Engine ada di `assets/js/demo-report-engine.test.mjs`; tes UI template ada di `assets/js/demo-ui.test.mjs`. Seluruh hasil laporan berstatus `SYNTHETIC_DEMO_ONLY`, mengunci referensi Master/snapshot, memisahkan narasi edit dari angka, dan menolak sumber respons nyata.

Tahap 4 tidak menulis data ke Supabase, menjalankan migration, mengubah tabel/RLS/RPC/autentikasi/publikasi, atau melakukan deploy.
