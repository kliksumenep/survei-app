# Referensi Format Master Survei

Dokumen ini merangkum format yang dipakai Builder dan katalog Master saat ini. Referensi implementasi yang diperiksa:

- Seed bisnis: [`supabase/seed/master-business-batch-01.sql`](../supabase/seed/master-business-batch-01.sql)
- Config v2 dari seed Mitra Auto: [`masters/bisnis/mitra-auto-master-v2.json`](../masters/bisnis/mitra-auto-master-v2.json)
- Fixture v2 yang diuji oleh renderer: [`shared/fixtures/config-v2-mitra-auto.json`](../shared/fixtures/config-v2-mitra-auto.json), digunakan dalam [`shared/survei-renderer.test.js`](../shared/survei-renderer.test.js)
- Implementasi: [`assets/js/builder.js`](../assets/js/builder.js), [`assets/js/online-api.js`](../assets/js/online-api.js), dan [`assets/js/examples.js`](../assets/js/examples.js)

Seed bisnis menyimpan config `schemaVersion: 2` sebagai JSONB. Fixture v2 Mitra Auto adalah contoh paling ringkas yang terbukti diterima oleh renderer; pertanyaan di dalamnya memakai `typeSettings` untuk tipe aktifnya saja. Seed SQL bisnis juga menyimpan setelan untuk semua tipe pada setiap pertanyaan. Builder mengisi nilai bawaan bagi setelan tipe yang tidak disertakan.

## 1. Metadata master

Metadata disimpan pada `survei.master_templates`. Kolom yang digunakan seed dan API:

| Kolom | Isi |
|---|---|
| `id` | UUID permanen master |
| `code` | Kode unik yang mudah dikenali, misalnya `BIS-KEPUASAN-PELANGGAN-01` |
| `name` | Nama yang ditampilkan di katalog |
| `category` | `academic`, `business`, atau `organization` |
| `description` | Deskripsi ringkas untuk katalog |
| `complexity` | `simple`, `intermediate`, atau `expert` |
| `thumbnail_url` | URL thumbnail atau `NULL` |
| `status` | UI mengenali `draft`, `review`, `published`, `archived`; seed memulai sebagai `draft`, katalog publik meminta `published` |
| `current_version_id` | UUID versi yang sedang dipakai; `NULL` sebelum versi ditautkan |
| `created_by` | UUID pengguna pembuat |
| `updated_by`, `updated_at` | Diisi saat metadata diperbarui |

`created_at` dan `updated_at` juga dikembalikan oleh API. Biarkan nilai default database mengisinya saat insert kecuali seed setempat memang memerlukan nilai eksplisit. Nilai kategori dan kompleksitas di atas mengikuti validasi metadata aplikasi.

Blueprint 10 kelompok tidak semuanya memiliki kategori tersendiri di skema sekarang. Gunakan tiga nilai kategori yang didukung; letakkan identitas kelompok pada kode dan nama, bukan menambahkan nilai kategori baru tanpa perubahan skema.

## 2. Config Builder v2

Kolom `config` pada `survei.master_template_versions` berisi **config survei Builder langsung**, bukan wrapper export. Bentuk top-level yang lengkap:

```json
{
  "schemaVersion": 2,
  "surveyId": "UUID-ATAU-ID-STRING-UNIK",
  "slug": "",
  "survey": {
    "category": "business",
    "title": "Survei Kepuasan Pelanggan",
    "description": "Tujuan dan konteks survei.",
    "surveyInfo": "Informasi untuk responden.",
    "criteria": ["Kriteria responden."],
    "consent": "Pernyataan persetujuan."
  },
  "organizer": {
    "name": "Contoh penyelenggara",
    "category": "Contoh kategori penyelenggara",
    "responsible": {
      "name": "Penanggung Jawab Contoh",
      "role": "Peran"
    },
    "contacts": {
      "whatsapp": "",
      "email": "",
      "location": ""
    }
  },
  "assets": {
    "bannerImage": "",
    "organizerLogo": ""
  },
  "questions": [],
  "publication": {
    "latestPublishedVersionId": "",
    "latestPublishedAt": ""
  },
  "openGraph": {
    "title": "",
    "description": "",
    "image": ""
  }
}
```

Field dan aturan penting:

- `schemaVersion` harus angka `2`. `surveyId` harus string tidak kosong; `slug` string dan boleh kosong.
- `survey` harus memiliki `title`, `description`, `surveyInfo`, `consent` sebagai string dan `criteria` sebagai daftar string. `survey.category` memakai salah satu kategori aplikasi: `academic`, `business`, atau `organization`.
- `organizer`, `organizer.responsible`, `organizer.contacts`, `assets`, `publication`, dan `openGraph` wajib berupa objek; field string yang terlihat di contoh harus tetap disediakan.
- `questions` adalah daftar pertanyaan. Untuk master siap pakai, sertakan sekurangnya satu pertanyaan valid.
- `surveyId` dan ID pertanyaan pada config master akan diganti ketika pengguna memilih **Gunakan Master**. Setiap `questionId` tetap harus unik dan tidak kosong di dalam config.

## 3. Format pertanyaan dan tipe yang didukung

Setiap pertanyaan v2 memiliki `questionId`, `type`, `title`, `description`, `required`, dan `typeSettings`. `required` harus boolean. `typeSettings` harus objek dan minimal berisi setelan untuk tipe aktif.

Contoh satu pertanyaan pilihan tunggal:

```json
{
  "questionId": "a1b2c3d4-0000-4000-8000-000000000001",
  "type": "radio",
  "title": "Layanan apa yang terakhir Anda gunakan?",
  "description": "Tujuan ukur: mengidentifikasi konteks pengalaman responden.",
  "required": true,
  "typeSettings": {
    "radio": {
      "options": ["Konsultasi", "Pemeriksaan", "Layanan lainnya"]
    }
  }
}
```

Tipe dan bentuk setelan yang diperiksa renderer:

| `type` | Bentuk `typeSettings[type]` |
|---|---|
| `yesno` | `{ "options": ["Ya", "Tidak"] }` |
| `radio` | `{ "options": ["Pilihan A", "Pilihan B"] }` |
| `checkbox` | `{ "options": ["Pilihan A", "Pilihan B"] }` |
| `scale` | `{ "options": ["1 · Rendah", "2 · Sedang", "3 · Tinggi"], "min": 1, "max": 3, "minLabel": "Rendah", "maxLabel": "Tinggi" }` |
| `stars` | `{ "count": 5 }` — bilangan bulat 1–10 |
| `choice_ae` | `{ "options": ["A · ...", "B · ...", "C · ...", "D · ...", "E · ..."] }` |
| `select` | `{ "options": ["Pilihan A", "Pilihan B"] }` |
| `toggle` | `{ "label": "Ya, saya bersedia" }` |
| `matrix` | `{ "rows": ["Aspek A", "Aspek B"], "cols": ["Kurang", "Baik"] }` |
| `ranking` | `{ "options": ["Prioritas A", "Prioritas B", "Prioritas C"] }` |
| `input` | `{ "inputType": "text", "placeholder": "Masukkan jawaban", "min": "", "max": "" }`; `inputType` mendukung `text` atau `number` |
| `datetimeupload` | `{ "includeDate": true, "includeTime": true, "allowUpload": false, "dateMin": "", "dateMax": "" }` |

Opsi harus berupa daftar string yang tidak kosong. Matriks memerlukan baris dan kolom; label baris harus unik. Pada `datetimeupload`, setidaknya satu dari tanggal, waktu, atau upload harus aktif; batas tanggal menggunakan format `YYYY-MM-DD` atau string kosong. Lihat fixture v2 Mitra Auto untuk contoh semua 12 tipe.

## 4. Versi master dan seed

Versi disimpan pada `survei.master_template_versions` dengan field yang digunakan seed:

- `id`: UUID versi.
- `template_id`: UUID master pemilik versi.
- `version_number`: nomor urut mulai dari `1`.
- `config`: config Builder v2 di atas, disimpan sebagai JSONB.
- `change_notes`: catatan perubahan.
- `created_by`: UUID pembuat versi.

Pola seed pada `master-business-batch-01.sql`:

1. Mulai transaksi dan batalkan lebih awal jika salah satu `code` sudah ada. Jangan memakai ulang UUID master atau versi dari seed lama.
2. Insert metadata baru dengan `status = 'draft'` dan `current_version_id = NULL`.
3. Insert versi pertama dengan `version_number = 1`, `template_id` yang cocok, dan seluruh config sebagai JSONB. SQL seed memakai dollar-quoted string lalu cast `::jsonb`.
4. Setelah versi berhasil dibuat, update `master_templates.current_version_id` ke `id` versi tersebut. Seed contoh mengisi `updated_by` dan `updated_at` dalam update ini.
5. Validasi sebelum commit: jumlah master yang diharapkan, hubungan master-versi, versi `1`, `schemaVersion = 2`, jumlah pertanyaan, dan keunikan `questionId`.
6. Untuk versi berikutnya, insert baris versi baru dengan nomor bertambah; jangan menimpa config versi sebelumnya. Ubah `current_version_id` hanya setelah versi baru lolos validasi.

Sketsa urutan SQL (placeholder di bawah harus diganti; ini bukan seed siap jalan):

```sql
BEGIN;

-- Guard: hentikan transaksi jika code master baru sudah dipakai.
INSERT INTO survei.master_templates
  (id, code, name, category, description, complexity, thumbnail_url,
   status, current_version_id, created_by)
VALUES
  ('<MASTER_UUID>', '<KODE_UNIK>', '<NAMA>', 'business', '<DESKRIPSI>',
   'simple', NULL, 'draft', NULL, '<ADMIN_UUID>');

INSERT INTO survei.master_template_versions
  (id, template_id, version_number, config, change_notes, created_by)
VALUES
  ('<VERSION_UUID>', '<MASTER_UUID>', 1, $$<CONFIG_JSON_V2>$$::jsonb,
   'Versi pertama.', '<ADMIN_UUID>');

UPDATE survei.master_templates
SET current_version_id = '<VERSION_UUID>',
    updated_by = '<ADMIN_UUID>',
    updated_at = now()
WHERE id = '<MASTER_UUID>'
  AND current_version_id IS NULL
  AND status = 'draft';

-- Validasi jumlah baris yang diperbarui dan isi config sebelum COMMIT.
COMMIT;
```

Gunakan UUID valid untuk `id`, `template_id`, `version id`, dan `created_by`. Di seed batch sungguhan, guard serta validasi harus melempar exception agar seluruh transaksi batal bila data tidak sesuai. Seed contoh yang ada memulai master sebagai draft; proses publikasi adalah langkah review terpisah.

## 5. Agar tampil di katalog dan dapat dipakai Builder

Alur runtime yang ada:

1. [examples.js](../assets/js/examples.js) meminta daftar master dari Supabase. Pengguna biasa mendapat master berstatus `published`; admin master dapat melihat daftar sesuai aksesnya.
2. Untuk setiap master, katalog membaca `current_version_id`, lalu meminta versi dengan pasangan `template_id` dan `version_id`.
3. Config remote harus `schemaVersion: 2` dan berisi array `questions`. Renderer memeriksa struktur config dan setiap tipe pertanyaan saat preview.
4. Kartu **Preview** dan **Gunakan Master** aktif jika config versi tersedia.
5. Builder menormalisasi config, lalu **Gunakan Master** membuat salinan draft dengan `surveyId` dan `questionId` baru. Perubahan berikutnya dilakukan pada project pengguna, bukan pada master pusat.

Checklist data:

- `code` belum digunakan; UUID master dan versi valid serta berbeda.
- `master_template_versions.template_id` sama dengan ID master.
- `master_templates.current_version_id` menunjuk ke versi yang benar dan versi tersebut memiliki `version_number` terbaru.
- Config valid sebagai Builder v2; semua `questionId` unik; setiap tipe dan `typeSettings` valid.
- Untuk visibilitas publik, status master harus `published` dan versi aktif terhubung. Status `draft` tidak tampil pada katalog pengguna biasa.
- Akses baca dan kebijakan Supabase harus mengizinkan pembacaan sesuai role.

Catatan batas implementasi: UI Master Generator saat ini menyimpan **metadata saja** sebagai draft. UI tersebut belum menyimpan config versi atau menyediakan proses publish; seed bisnis menunjukkan pola database yang digunakan untuk memasukkan versi.
