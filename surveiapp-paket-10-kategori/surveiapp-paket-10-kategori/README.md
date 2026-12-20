# Paket Master Survei App — 10 Kategori

**Total target paket: 50 master (5 per kategori), seluruhnya Builder v2 dan status awal `draft`.**

| Kategori | Master dalam paket | Pertanyaan | Kategori DB |
|---|---:|---:|---|
| Perguruan Tinggi & Peneliti Akademik | 5 | 66 | academic |
| Instansi Pemerintah & Layanan Publik | 5 | 40 | organization |
| Perusahaan & Dunia Usaha | 5 | 40 | business |
| Rumah Sakit, Klinik & Lembaga Kesehatan | 5 | 40 | organization |
| SDM & Ketenagakerjaan | 5 | 40 | business |
| Lembaga Riset & Konsultan Survei | 5 | 40 | organization |
| Sekolah & Lembaga Pendidikan | 5 | 40 | academic |
| Organisasi, Asosiasi & Kelembagaan | 5 | 40 | organization |
| LSM, Yayasan & Pemberdayaan Masyarakat | 5 | 40 | organization |
| Pariwisata, Event & Perhotelan | 5 | 40 | business |

## Isi folder
- `kategori-01-akademik/`: SQL + 5 JSON dari batch akademik pertama.
- `02_insert_kategori_02.sql` sampai `02_insert_kategori_10.sql`: SQL mandiri per kategori.
- `json/kategori-XX/`: konfigurasi Builder v2 per master untuk kategori 2–10.

## Aturan SQL
- Jalankan satu file kategori per satu kali di Supabase SQL Editor.
- Setiap file memakai transaksi dan preflight; jika ada satu kode yang sudah terpakai, seluruh batch batal tanpa overwrite.
- `created_by`/`updated_by` diambil dari `survei.master_template_admins`; tidak ada UUID akun hard-coded.
- Semua master dibuat `draft`; publikasi dilakukan kemudian melalui Control Center.
- Setiap master memiliki UUID metadata, UUID versi, `surveyId`, dan `questionId` unik.

## Catatan kategori
Database hanya memiliki tiga kategori inti (`academic`, `business`, `organization`). Kategori tampilan 10 kelompok tetap mengikuti pemetaan kode/kategori pada UI yang sudah ada.