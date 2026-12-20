# Batch 01 — Perguruan Tinggi & Peneliti Akademik

Lima master baru, seluruhnya status `draft`, format Builder v2.

| Kode | Nama | Pertanyaan | Kompleksitas |
|---|---|---:|---|
| `AKD-TRACER-ALUMNI-06` | Tracer Study Alumni dan Transisi ke Dunia Kerja | 12 | intermediate |
| `AKD-EVALUASI-DOSEN-07` | Evaluasi Pengalaman Pembelajaran dan Kinerja Pengajaran Dosen | 13 | intermediate |
| `AKD-RELEVANSI-KURIKULUM-08` | Evaluasi Relevansi Kurikulum dan Capaian Kompetensi | 14 | expert |
| `AKD-EVALUASI-MAGANG-09` | Evaluasi Program Magang dan Praktik Kerja Mahasiswa | 14 | intermediate |
| `AKD-KEPUASAN-PENGGUNA-LULUSAN-10` | Survei Kepuasan Pengguna dan Pemberi Kerja terhadap Kompetensi Lulusan | 13 | expert |

## Isi paket
- `01_insert_master_akademik.sql`: insert metadata + versi + set current_version_id dalam satu transaksi.
- `json/`: lima file ekspor Builder v2 dengan wrapper `format` dan `draft`.

## Catatan
- SQL mengambil `created_by` dan `updated_by` dari daftar `survei.master_template_admins` yang sudah ada; tidak memuat ID akun secara hard-coded.
- Script melakukan preflight dan sengaja berhenti jika satu kode sudah ada; tidak melakukan overwrite/upsert.
- Semua master masuk sebagai `draft`, belum dipublikasikan.
- Jalankan SQL utuh, jangan memotong transaksi.