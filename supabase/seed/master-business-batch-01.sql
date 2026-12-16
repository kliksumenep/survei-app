-- Master Bisnis 01-05. Safe to run once; duplicate codes abort before inserts.
-- Config JSON is Builder schemaVersion 2 (draft config, not the export wrapper).
BEGIN;

DO $guard$
DECLARE
  v_conflicts text;
BEGIN
  SELECT string_agg(code, ', ' ORDER BY code)
    INTO v_conflicts
  FROM survei.master_templates
  WHERE code IN ('BIS-KEPUASAN-PELANGGAN-01', 'BIS-KUALITAS-PRODUK-02', 'BIS-KUALITAS-PELAYANAN-03', 'BIS-RISET-PASAR-PERILAKU-KONSUMEN-04', 'BIS-PENGALAMAN-PELANGGAN-LOYALITAS-05');

  IF v_conflicts IS NOT NULL THEN
    RAISE EXCEPTION 'Batch dibatalkan; kode Master sudah ada: %', v_conflicts
      USING ERRCODE = '23505';
  END IF;
END
$guard$;

INSERT INTO survei.master_templates
  (id, code, name, category, description, complexity, thumbnail_url, status, current_version_id, created_by)
VALUES
  ('f7bc2262-85d2-478c-9284-86e19a2cce5f'::uuid, 'BIS-KEPUASAN-PELANGGAN-01', 'Kepuasan Pelanggan', 'business', 'Mengukur kepuasan pelanggan terhadap pengalaman pembelian, kualitas, nilai, dan aspek layanan secara ringkas.', 'simple', NULL, 'draft', NULL, '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('f81a715b-2f8a-47cf-ab92-0398edda6e3a'::uuid, 'BIS-KUALITAS-PRODUK-02', 'Kualitas Produk', 'business', 'Mengevaluasi mutu, konsistensi, daya tahan, keamanan, nilai, dan peluang perbaikan produk.', 'intermediate', NULL, 'draft', NULL, '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('4fd32983-794f-4b46-b907-351455f05130'::uuid, 'BIS-KUALITAS-PELAYANAN-03', 'Kualitas Pelayanan', 'business', 'Mengukur akses, keandalan, ketanggapan, komunikasi, dan pengalaman pelanggan saat menerima pelayanan.', 'intermediate', NULL, 'draft', NULL, '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('31e905b0-6dd4-40eb-a06f-82cef2f0beff'::uuid, 'BIS-RISET-PASAR-PERILAKU-KONSUMEN-04', 'Riset Pasar dan Perilaku Konsumen', 'business', 'Memetakan kebutuhan, pola pembelian, pertimbangan pemilihan, sensitivitas harga, dan minat konsumen.', 'expert', NULL, 'draft', NULL, '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('8a499672-bd67-4577-b875-7480c633f9bc'::uuid, 'BIS-PENGALAMAN-PELANGGAN-LOYALITAS-05', 'Pengalaman Pelanggan dan Loyalitas', 'business', 'Mengkaji perjalanan pengalaman pelanggan, penyelesaian masalah, kepercayaan, niat membeli ulang, dan faktor loyalitas.', 'expert', NULL, 'draft', NULL, '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid);

INSERT INTO survei.master_template_versions
  (id, template_id, version_number, config, change_notes, created_by)
VALUES
  ('acc38064-00d2-4c9e-ac99-49999895f46f'::uuid, 'f7bc2262-85d2-478c-9284-86e19a2cce5f'::uuid, 1,
   $${
  "schemaVersion": 2,
  "surveyId": "1f3e2c26-0f4d-429a-83b1-9de65ebed608",
  "slug": "",
  "survey": {
    "category": "business",
    "title": "Kepuasan Pelanggan",
    "description": "Mengukur kepuasan pelanggan terhadap pengalaman pembelian, kualitas, nilai, dan aspek layanan secara ringkas.",
    "surveyInfo": "Partisipasi bersifat sukarela. Jawaban digunakan untuk evaluasi bisnis dan pengembangan produk atau layanan. Jangan mencantumkan data pribadi yang tidak diperlukan.",
    "criteria": [
      "Pernah membeli atau menggunakan produk/layanan dalam 6 bulan terakhir."
    ],
    "consent": "Dengan melanjutkan, saya menyatakan telah membaca informasi survei dan bersedia berpartisipasi secara sukarela."
  },
  "organizer": {
    "name": "Tim Riset Bisnis",
    "category": "Riset Pasar dan Pengalaman Pelanggan",
    "responsible": {
      "name": "Admin Survei",
      "role": "Penanggung Jawab Survei"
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
  "questions": [
    {
      "questionId": "743fde75-72b5-4177-99c8-6c875def2b9d",
      "type": "yesno",
      "title": "Apakah Anda membeli atau menggunakan produk/layanan kami dalam 6 bulan terakhir?",
      "description": "Tujuan ukur: Memastikan responden memiliki pengalaman terbaru.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "af93ef54-8f71-4600-968c-c27f14e73d03",
      "type": "radio",
      "title": "Kategori produk atau layanan apa yang paling baru Anda gunakan?",
      "description": "Tujuan ukur: Mengidentifikasi konteks pengalaman yang dinilai.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Produk kebutuhan sehari-hari",
            "Produk rumah tangga",
            "Produk elektronik",
            "Layanan konsultasi",
            "Layanan purna jual",
            "Lainnya"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "1dd0911d-fd50-4c95-b3ee-45333294e92f",
      "type": "scale",
      "title": "Seberapa puas Anda secara keseluruhan terhadap pengalaman terbaru tersebut?",
      "description": "Tujuan ukur: Mengukur kepuasan pelanggan secara keseluruhan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat tidak puas",
            "2 - Tidak puas",
            "3 - Netral",
            "4 - Puas",
            "5 - Sangat puas"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat tidak puas",
          "maxLabel": "Sangat puas"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "6e81ed4b-b7e5-4e50-ada1-63102c8f492a",
      "type": "stars",
      "title": "Bagaimana penilaian Anda terhadap kemudahan memperoleh bantuan saat dibutuhkan?",
      "description": "Tujuan ukur: Mengukur penilaian terhadap kemudahan mendapatkan bantuan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "4ca84bf4-2bb2-49f7-bd27-33857155f99c",
      "type": "matrix",
      "title": "Seberapa puas Anda terhadap aspek-aspek berikut?",
      "description": "Tujuan ukur: Membandingkan kepuasan pada dimensi pengalaman pelanggan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Kualitas produk/layanan",
            "Kesesuaian manfaat dengan harga",
            "Ketersediaan produk/layanan",
            "Kejelasan informasi",
            "Layanan setelah pembelian"
          ],
          "cols": [
            "Sangat tidak puas",
            "Tidak puas",
            "Netral",
            "Puas",
            "Sangat puas"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "e58bf2e9-fabb-44ab-92fe-249c8f31d641",
      "type": "checkbox",
      "title": "Aspek apa yang paling perlu kami tingkatkan?",
      "description": "Tujuan ukur: Menentukan area prioritas perbaikan dari sudut pandang pelanggan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Kualitas produk/layanan",
            "Harga dan nilai",
            "Ketersediaan",
            "Kejelasan informasi",
            "Kecepatan bantuan",
            "Kemudahan proses",
            "Lainnya"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "215ef479-e998-4d31-880d-4e79e6786dda",
      "type": "input",
      "title": "Apa satu saran paling penting untuk meningkatkan pengalaman Anda?",
      "description": "Tujuan ukur: Mengumpulkan saran terbuka yang dapat ditindaklanjuti.",
      "required": false,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Tuliskan saran singkat",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    }
  ],
  "publication": {
    "latestPublishedVersionId": "",
    "latestPublishedAt": ""
  },
  "openGraph": {
    "title": "Kepuasan Pelanggan",
    "description": "Mengukur kepuasan pelanggan terhadap pengalaman pembelian, kualitas, nilai, dan aspek layanan secara ringkas.",
    "image": ""
  }
}$$::jsonb,
   'Versi pertama Kepuasan Pelanggan (Batch Master Bisnis 01).', '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('71fd6222-c3ee-4738-95f1-9ef15a3bac7b'::uuid, 'f81a715b-2f8a-47cf-ab92-0398edda6e3a'::uuid, 1,
   $${
  "schemaVersion": 2,
  "surveyId": "0ed8b793-e68b-444f-8b89-61cd2495ee05",
  "slug": "",
  "survey": {
    "category": "business",
    "title": "Kualitas Produk",
    "description": "Mengevaluasi mutu, konsistensi, daya tahan, keamanan, nilai, dan peluang perbaikan produk.",
    "surveyInfo": "Partisipasi bersifat sukarela. Jawaban digunakan untuk evaluasi bisnis dan pengembangan produk atau layanan. Jangan mencantumkan data pribadi yang tidak diperlukan.",
    "criteria": [
      "Pernah membeli atau menggunakan produk yang dinilai."
    ],
    "consent": "Dengan melanjutkan, saya menyatakan telah membaca informasi survei dan bersedia berpartisipasi secara sukarela."
  },
  "organizer": {
    "name": "Tim Riset Bisnis",
    "category": "Riset Pasar dan Pengalaman Pelanggan",
    "responsible": {
      "name": "Admin Survei",
      "role": "Penanggung Jawab Survei"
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
  "questions": [
    {
      "questionId": "ca1c47ba-53ce-495d-82f4-137c3bc91fd2",
      "type": "radio",
      "title": "Kategori produk apa yang Anda nilai dalam survei ini?",
      "description": "Tujuan ukur: Menetapkan kategori produk sebagai konteks penilaian.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Makanan atau minuman",
            "Perawatan pribadi",
            "Perlengkapan rumah tangga",
            "Elektronik",
            "Pakaian atau aksesori",
            "Lainnya"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "a2968d53-f605-4b7c-a19e-54f85f3e81f9",
      "type": "yesno",
      "title": "Apakah Anda membeli produk tersebut dalam 3 bulan terakhir?",
      "description": "Tujuan ukur: Memastikan pengalaman pembelian masih cukup baru.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "50154403-dc36-4eef-85f3-d7a5ae22a923",
      "type": "scale",
      "title": "Seberapa baik produk memenuhi harapan kualitas Anda?",
      "description": "Tujuan ukur: Mengukur kesesuaian mutu produk dengan harapan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Jauh di bawah harapan",
            "2 - Di bawah harapan",
            "3 - Sesuai harapan",
            "4 - Di atas harapan",
            "5 - Jauh di atas harapan"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Jauh di bawah harapan",
          "maxLabel": "Jauh di atas harapan"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "98183d8a-b87c-4c85-bafc-dcefca562b46",
      "type": "matrix",
      "title": "Bagaimana penilaian Anda terhadap karakteristik produk berikut?",
      "description": "Tujuan ukur: Mengukur beberapa dimensi mutu secara terpisah.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Kinerja sesuai fungsi",
            "Konsistensi antar-penggunaan",
            "Daya tahan",
            "Keamanan penggunaan",
            "Kemasan dan kondisi produk"
          ],
          "cols": [
            "Sangat kurang",
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "691baa25-1dff-4813-8b62-a8a4d8234e5b",
      "type": "checkbox",
      "title": "Masalah produk apa yang pernah Anda alami? Pilih semua yang sesuai.",
      "description": "Tujuan ukur: Mengidentifikasi jenis masalah mutu yang dialami.",
      "required": false,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Produk tidak berfungsi sesuai tujuan",
            "Kualitas tidak konsisten",
            "Produk cepat rusak",
            "Kemasan rusak",
            "Informasi produk tidak jelas",
            "Lainnya"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "68e72bdd-a914-4885-90bb-db62b6d10d2f",
      "type": "select",
      "title": "Faktor mana yang paling utama bagi Anda saat memilih produk ini?",
      "description": "Tujuan ukur: Menentukan atribut mutu yang paling diprioritaskan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Kinerja atau manfaat",
            "Daya tahan",
            "Keamanan",
            "Bahan atau komposisi",
            "Kemasan",
            "Harga dibanding kualitas",
            "Lainnya"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "48cf1275-f9fb-4612-afcf-15759bbd6c86",
      "type": "ranking",
      "title": "Urutkan atribut berikut dari yang paling penting hingga paling tidak penting.",
      "description": "Tujuan ukur: Menghasilkan urutan prioritas atribut produk.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Kinerja",
            "Daya tahan",
            "Keamanan",
            "Kemudahan penggunaan",
            "Desain atau kemasan"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "8bb69266-fbd4-4605-9156-bbe0ac305ccb",
      "type": "scale",
      "title": "Seberapa sepadan kualitas produk dengan harga yang Anda bayarkan?",
      "description": "Tujuan ukur: Mengukur persepsi nilai produk terhadap harga.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sama sekali tidak sepadan",
            "2 - Kurang sepadan",
            "3 - Cukup sepadan",
            "4 - Sepadan",
            "5 - Sangat sepadan"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sama sekali tidak sepadan",
          "maxLabel": "Sangat sepadan"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "ce1e83a4-0039-4660-94eb-aa4efb56975c",
      "type": "stars",
      "title": "Seberapa tinggi penilaian Anda terhadap kualitas produk secara keseluruhan?",
      "description": "Tujuan ukur: Mengukur rating mutu produk secara ringkas.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "6701e5ac-3945-43f7-b7c2-8bb10c4ac662",
      "type": "input",
      "title": "Perubahan apa yang paling meningkatkan kualitas produk ini bagi Anda?",
      "description": "Tujuan ukur: Mengumpulkan usulan peningkatan produk yang spesifik.",
      "required": false,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Jelaskan perubahan yang diharapkan",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    }
  ],
  "publication": {
    "latestPublishedVersionId": "",
    "latestPublishedAt": ""
  },
  "openGraph": {
    "title": "Kualitas Produk",
    "description": "Mengevaluasi mutu, konsistensi, daya tahan, keamanan, nilai, dan peluang perbaikan produk.",
    "image": ""
  }
}$$::jsonb,
   'Versi pertama Kualitas Produk (Batch Master Bisnis 01).', '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('1a0b22a1-d8cb-49cb-bfc3-98fa24f93db8'::uuid, '4fd32983-794f-4b46-b907-351455f05130'::uuid, 1,
   $${
  "schemaVersion": 2,
  "surveyId": "35ddba20-12c8-4128-bd4b-07fcf2cdccc0",
  "slug": "",
  "survey": {
    "category": "business",
    "title": "Kualitas Pelayanan",
    "description": "Mengukur akses, keandalan, ketanggapan, komunikasi, dan pengalaman pelanggan saat menerima pelayanan.",
    "surveyInfo": "Partisipasi bersifat sukarela. Jawaban digunakan untuk evaluasi bisnis dan pengembangan produk atau layanan. Jangan mencantumkan data pribadi yang tidak diperlukan.",
    "criteria": [
      "Pernah menggunakan layanan yang dievaluasi dalam 3 bulan terakhir."
    ],
    "consent": "Dengan melanjutkan, saya menyatakan telah membaca informasi survei dan bersedia berpartisipasi secara sukarela."
  },
  "organizer": {
    "name": "Tim Riset Bisnis",
    "category": "Riset Pasar dan Pengalaman Pelanggan",
    "responsible": {
      "name": "Admin Survei",
      "role": "Penanggung Jawab Survei"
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
  "questions": [
    {
      "questionId": "2063f56e-b585-4f13-bce4-32e6bbf8f2a1",
      "type": "yesno",
      "title": "Apakah Anda menggunakan layanan ini dalam 3 bulan terakhir?",
      "description": "Tujuan ukur: Memastikan responden memiliki pengalaman layanan yang relevan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "b4638e25-b053-4415-8651-4feb86d8e7d1",
      "type": "radio",
      "title": "Layanan apa yang terakhir Anda gunakan?",
      "description": "Tujuan ukur: Mengidentifikasi jenis layanan yang menjadi acuan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Konsultasi",
            "Pembelian atau pemesanan",
            "Pengiriman",
            "Instalasi",
            "Perbaikan atau dukungan",
            "Lainnya"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "21949eec-d41f-4f9f-a319-da278e21368d",
      "type": "select",
      "title": "Melalui saluran apa Anda menggunakan layanan tersebut?",
      "description": "Tujuan ukur: Memetakan saluran pelayanan yang digunakan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Toko atau kantor",
            "Telepon",
            "WhatsApp atau pesan",
            "Situs web",
            "Aplikasi",
            "Lainnya"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "2f40f2a0-5268-484b-beea-978500713bc7",
      "type": "scale",
      "title": "Seberapa mudah Anda mengakses atau memulai layanan?",
      "description": "Tujuan ukur: Mengukur kemudahan akses layanan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat sulit",
            "2 - Sulit",
            "3 - Cukup mudah",
            "4 - Mudah",
            "5 - Sangat mudah"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat sulit",
          "maxLabel": "Sangat mudah"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "d0d066b7-3900-4a46-8127-a84e41cfe1a4",
      "type": "input",
      "title": "Berapa menit Anda menunggu sebelum dilayani?",
      "description": "Tujuan ukur: Mengukur waktu tunggu aktual secara numerik.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "number",
          "placeholder": "Masukkan jumlah menit",
          "min": "0",
          "max": "10080"
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "31dc1df2-b13f-42fa-a466-52ab50b17ae4",
      "type": "scale",
      "title": "Seberapa konsisten layanan diberikan sesuai informasi atau janji yang disampaikan?",
      "description": "Tujuan ukur: Mengukur keandalan pemenuhan informasi dan janji layanan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Tidak pernah sesuai",
            "2 - Jarang sesuai",
            "3 - Kadang sesuai",
            "4 - Sering sesuai",
            "5 - Selalu sesuai"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Tidak pernah sesuai",
          "maxLabel": "Selalu sesuai"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "5e46fd9a-591c-47b2-9ee6-ad65e6393b7d",
      "type": "stars",
      "title": "Bagaimana penilaian Anda terhadap sikap petugas saat melayani?",
      "description": "Tujuan ukur: Mengukur penilaian pelanggan terhadap interaksi petugas.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "ffbba709-f11d-4126-a1d6-85e9d3c0df2b",
      "type": "matrix",
      "title": "Bagaimana penilaian Anda terhadap dimensi pelayanan berikut?",
      "description": "Tujuan ukur: Membandingkan mutu beberapa dimensi pelayanan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Keandalan hasil layanan",
            "Kecepatan menanggapi kebutuhan",
            "Pengetahuan petugas",
            "Perhatian terhadap kebutuhan pelanggan",
            "Kondisi fasilitas atau sarana"
          ],
          "cols": [
            "Sangat kurang",
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "00ba9b4b-5a51-4dea-ad49-0272e422f864",
      "type": "checkbox",
      "title": "Tahap pelayanan mana yang paling perlu diperbaiki?",
      "description": "Tujuan ukur: Mengidentifikasi tahap proses yang memerlukan perbaikan.",
      "required": false,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pencarian informasi",
            "Pemesanan atau pendaftaran",
            "Waktu tunggu",
            "Proses pelayanan",
            "Pembayaran",
            "Tindak lanjut",
            "Lainnya"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "f094ad59-f79b-476a-bc86-cb1b93dca23b",
      "type": "yesno",
      "title": "Jika Anda pernah meminta bantuan, apakah masalah terselesaikan pada kontak pertama?",
      "description": "Tujuan ukur: Mengukur penyelesaian kebutuhan tanpa kontak ulang.",
      "required": false,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "895aab71-30b5-40cf-9a3f-f653085b561b",
      "type": "scale",
      "title": "Seberapa jelas informasi yang diberikan petugas selama proses pelayanan?",
      "description": "Tujuan ukur: Mengukur kejelasan komunikasi layanan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat tidak jelas",
            "2 - Tidak jelas",
            "3 - Cukup jelas",
            "4 - Jelas",
            "5 - Sangat jelas"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat tidak jelas",
          "maxLabel": "Sangat jelas"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "121a81e3-b4b7-477c-81bf-ee5d32223e2c",
      "type": "input",
      "title": "Apa satu perubahan yang paling membantu meningkatkan pelayanan?",
      "description": "Tujuan ukur: Mengumpulkan saran perbaikan layanan yang spesifik.",
      "required": false,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Tuliskan saran singkat",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    }
  ],
  "publication": {
    "latestPublishedVersionId": "",
    "latestPublishedAt": ""
  },
  "openGraph": {
    "title": "Kualitas Pelayanan",
    "description": "Mengukur akses, keandalan, ketanggapan, komunikasi, dan pengalaman pelanggan saat menerima pelayanan.",
    "image": ""
  }
}$$::jsonb,
   'Versi pertama Kualitas Pelayanan (Batch Master Bisnis 01).', '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('72e697ab-518e-44c1-b562-23c4216524ba'::uuid, '31e905b0-6dd4-40eb-a06f-82cef2f0beff'::uuid, 1,
   $${
  "schemaVersion": 2,
  "surveyId": "6bce49b0-15a9-4b30-a544-4c2422ec0eb4",
  "slug": "",
  "survey": {
    "category": "business",
    "title": "Riset Pasar dan Perilaku Konsumen",
    "description": "Memetakan kebutuhan, pola pembelian, pertimbangan pemilihan, sensitivitas harga, dan minat konsumen.",
    "surveyInfo": "Partisipasi bersifat sukarela. Jawaban digunakan untuk evaluasi bisnis dan pengembangan produk atau layanan. Jangan mencantumkan data pribadi yang tidak diperlukan.",
    "criteria": [
      "Pernah mempertimbangkan atau membeli produk dalam kategori yang diteliti."
    ],
    "consent": "Dengan melanjutkan, saya menyatakan telah membaca informasi survei dan bersedia berpartisipasi secara sukarela."
  },
  "organizer": {
    "name": "Tim Riset Bisnis",
    "category": "Riset Pasar dan Pengalaman Pelanggan",
    "responsible": {
      "name": "Admin Survei",
      "role": "Penanggung Jawab Survei"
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
  "questions": [
    {
      "questionId": "46e08267-733d-45c9-965e-bd3249e47624",
      "type": "yesno",
      "title": "Apakah Anda membeli produk dalam kategori ini dalam 3 bulan terakhir?",
      "description": "Tujuan ukur: Mengukur keterlibatan pembelian terkini dalam kategori.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "c3415530-fa79-4674-95f7-96ea15d2f8ab",
      "type": "select",
      "title": "Kategori produk apa yang paling sering Anda beli?",
      "description": "Tujuan ukur: Mengidentifikasi subkategori konsumsi utama.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Makanan atau minuman",
            "Perawatan pribadi",
            "Rumah tangga",
            "Elektronik",
            "Pakaian atau aksesori",
            "Lainnya"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "6cc53251-c848-4098-bab0-2074b8ae3121",
      "type": "radio",
      "title": "Seberapa sering Anda membeli produk dalam kategori tersebut?",
      "description": "Tujuan ukur: Mengukur frekuensi pembelian dalam periode yang jelas.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Beberapa kali seminggu",
            "Sekitar sekali seminggu",
            "Beberapa kali sebulan",
            "Sekitar sekali sebulan",
            "Kurang dari sekali sebulan"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "d97d25f3-76db-40ed-a2e0-36b676b83420",
      "type": "checkbox",
      "title": "Apa alasan utama yang membuat Anda membeli merek tertentu?",
      "description": "Tujuan ukur: Mengidentifikasi pendorong pemilihan merek.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Kualitas yang konsisten",
            "Harga atau nilai yang sesuai",
            "Mudah diperoleh",
            "Rekomendasi orang lain",
            "Sesuai kebutuhan",
            "Promosi",
            "Lainnya"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "083a6bee-ebab-44a9-9dce-4003ae74673e",
      "type": "input",
      "title": "Merek apa yang paling sering Anda pilih dalam kategori ini?",
      "description": "Tujuan ukur: Mengidentifikasi merek utama yang dipilih.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Tuliskan nama merek",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "715d940d-6a4c-409e-bf08-654be51a5573",
      "type": "scale",
      "title": "Seberapa penting kategori produk ini dalam kebutuhan Anda saat ini?",
      "description": "Tujuan ukur: Mengukur tingkat kepentingan kategori bagi konsumen.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sama sekali tidak penting",
            "2 - Kurang penting",
            "3 - Cukup penting",
            "4 - Penting",
            "5 - Sangat penting"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sama sekali tidak penting",
          "maxLabel": "Sangat penting"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "325da7c6-d130-4b8b-a540-54e6da422070",
      "type": "matrix",
      "title": "Seberapa besar setiap faktor berikut memengaruhi pilihan pembelian Anda?",
      "description": "Tujuan ukur: Mengukur pengaruh terpisah dari atribut dan kondisi produk.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Kualitas atau kinerja",
            "Harga",
            "Merek",
            "Ketersediaan",
            "Ulasan pengguna"
          ],
          "cols": [
            "Tidak berpengaruh",
            "Sedikit berpengaruh",
            "Cukup berpengaruh",
            "Berpengaruh",
            "Sangat berpengaruh"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "785c5b31-3c0b-4971-9bfd-408af2e63000",
      "type": "ranking",
      "title": "Urutkan pertimbangan berikut dari yang paling menentukan pilihan Anda.",
      "description": "Tujuan ukur: Menghasilkan urutan faktor keputusan pembelian.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Harga",
            "Kualitas",
            "Merek",
            "Kemudahan memperoleh",
            "Ulasan atau rekomendasi"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "994b2b02-86bf-4cfe-a480-ae00f94d4e78",
      "type": "radio",
      "title": "Di saluran mana Anda paling sering membeli produk kategori ini?",
      "description": "Tujuan ukur: Mengidentifikasi saluran pembelian yang paling sering digunakan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Toko fisik",
            "Situs web merek atau penjual",
            "Marketplace",
            "Media sosial atau pesan",
            "Agen atau distributor",
            "Lainnya"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "7e576a3e-e840-4e2a-b159-178a4a71ea2e",
      "type": "select",
      "title": "Saluran mana yang paling Anda sukai untuk pembelian berikutnya?",
      "description": "Tujuan ukur: Membedakan saluran pilihan dari saluran yang paling sering digunakan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Toko fisik",
            "Situs web merek atau penjual",
            "Marketplace",
            "Media sosial atau pesan",
            "Agen atau distributor",
            "Belum menentukan"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "d11591f8-9d2a-4e35-b123-87b6d0e8861f",
      "type": "scale",
      "title": "Seberapa mudah Anda membandingkan produk sebelum membeli?",
      "description": "Tujuan ukur: Mengukur kemudahan evaluasi alternatif sebelum keputusan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat sulit",
            "2 - Sulit",
            "3 - Cukup mudah",
            "4 - Mudah",
            "5 - Sangat mudah"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat sulit",
          "maxLabel": "Sangat mudah"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "e6017df7-5cb1-4e77-ba2b-065efb23fa49",
      "type": "matrix",
      "title": "Seberapa berpengaruh sumber informasi berikut terhadap keputusan Anda?",
      "description": "Tujuan ukur: Membandingkan kontribusi beberapa sumber informasi.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Pencarian internet",
            "Ulasan pelanggan",
            "Teman atau keluarga",
            "Konten media sosial",
            "Informasi dari penjual"
          ],
          "cols": [
            "Tidak berpengaruh",
            "Sedikit berpengaruh",
            "Cukup berpengaruh",
            "Berpengaruh",
            "Sangat berpengaruh"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "23f4c1e4-23da-44fe-895a-7774353d0991",
      "type": "yesno",
      "title": "Apakah Anda membandingkan harga dari lebih dari satu penjual sebelum pembelian terakhir?",
      "description": "Tujuan ukur: Mengukur perilaku perbandingan harga pada transaksi terakhir.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "02209a3f-30e0-465f-906c-41030684fb28",
      "type": "input",
      "title": "Berapa kisaran pengeluaran Anda untuk satu pembelian produk kategori ini?",
      "description": "Tujuan ukur: Mengumpulkan nilai pengeluaran dalam satuan mata uang lokal.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "number",
          "placeholder": "Masukkan nominal dalam rupiah",
          "min": "0",
          "max": "1000000000"
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "124fe53a-d84c-4ec8-a5a1-4d44042c3140",
      "type": "radio",
      "title": "Jika harga produk pilihan naik sekitar 10%, tindakan apa yang paling mungkin Anda ambil?",
      "description": "Tujuan ukur: Mengukur respons perilaku terhadap perubahan harga tertentu.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Tetap membeli jumlah yang sama",
            "Mencari merek alternatif",
            "Mengurangi jumlah pembelian",
            "Menunda pembelian",
            "Berhenti membeli"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "87849a2a-9d07-4898-8197-85065d00a05e",
      "type": "checkbox",
      "title": "Apa pertimbangan utama saat harga produk berubah?",
      "description": "Tujuan ukur: Mengidentifikasi faktor di balik respons konsumen terhadap harga.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Batas anggaran",
            "Perbedaan kualitas",
            "Ketersediaan alternatif",
            "Kebutuhan mendesak",
            "Biaya pengiriman atau biaya lain",
            "Lainnya"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "71b48e4a-45ce-4e67-8012-5fe749b32e93",
      "type": "yesno",
      "title": "Apakah Anda bersedia mencoba merek baru jika manfaatnya sesuai kebutuhan Anda?",
      "description": "Tujuan ukur: Mengukur keterbukaan terhadap merek atau produk baru.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "479095a3-2635-4bcf-98a4-9d92de9d4d67",
      "type": "choice_ae",
      "title": "Manfaat produk baru mana yang paling menarik bagi Anda?",
      "description": "Tujuan ukur: Menguji preferensi awal terhadap konsep manfaat baru.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Lebih tahan lama",
            "B - Lebih praktis digunakan",
            "C - Lebih hemat biaya",
            "D - Menggunakan bahan lebih ramah lingkungan",
            "E - Fitur tambahan sesuai kebutuhan"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "3300c8c6-ab49-4c2b-b7c9-bed671f8c5b5",
      "type": "scale",
      "title": "Seberapa besar kemungkinan Anda membeli produk baru yang menawarkan manfaat tersebut?",
      "description": "Tujuan ukur: Mengukur niat pembelian terhadap konsep produk baru.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat kecil",
            "2 - Kecil",
            "3 - Sedang",
            "4 - Besar",
            "5 - Sangat besar"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat kecil",
          "maxLabel": "Sangat besar"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "b8725b15-ce7e-47ea-85d7-9711cdabb95c",
      "type": "input",
      "title": "Kebutuhan apa dalam kategori ini yang saat ini belum terpenuhi dengan baik?",
      "description": "Tujuan ukur: Mengungkap kebutuhan pasar yang belum terpenuhi.",
      "required": false,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Jelaskan kebutuhan secara singkat",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    }
  ],
  "publication": {
    "latestPublishedVersionId": "",
    "latestPublishedAt": ""
  },
  "openGraph": {
    "title": "Riset Pasar dan Perilaku Konsumen",
    "description": "Memetakan kebutuhan, pola pembelian, pertimbangan pemilihan, sensitivitas harga, dan minat konsumen.",
    "image": ""
  }
}$$::jsonb,
   'Versi pertama Riset Pasar dan Perilaku Konsumen (Batch Master Bisnis 01).', '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('6ae25ccc-e360-49e9-8bdd-ca751c37ba58'::uuid, '8a499672-bd67-4577-b875-7480c633f9bc'::uuid, 1,
   $${
  "schemaVersion": 2,
  "surveyId": "5a9f478e-3a79-4390-9627-8bf4b1bc1948",
  "slug": "",
  "survey": {
    "category": "business",
    "title": "Pengalaman Pelanggan dan Loyalitas",
    "description": "Mengkaji perjalanan pengalaman pelanggan, penyelesaian masalah, kepercayaan, niat membeli ulang, dan faktor loyalitas.",
    "surveyInfo": "Partisipasi bersifat sukarela. Jawaban digunakan untuk evaluasi bisnis dan pengembangan produk atau layanan. Jangan mencantumkan data pribadi yang tidak diperlukan.",
    "criteria": [
      "Pernah berinteraksi dengan penyedia produk atau layanan dalam 12 bulan terakhir."
    ],
    "consent": "Dengan melanjutkan, saya menyatakan telah membaca informasi survei dan bersedia berpartisipasi secara sukarela."
  },
  "organizer": {
    "name": "Tim Riset Bisnis",
    "category": "Riset Pasar dan Pengalaman Pelanggan",
    "responsible": {
      "name": "Admin Survei",
      "role": "Penanggung Jawab Survei"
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
  "questions": [
    {
      "questionId": "18f62cac-4018-4c0f-801d-c881b60e6043",
      "type": "yesno",
      "title": "Apakah Anda berinteraksi atau bertransaksi dengan kami dalam 12 bulan terakhir?",
      "description": "Tujuan ukur: Memastikan responden memiliki pengalaman pelanggan yang dapat dinilai.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "b81c3607-8c4e-418a-84b7-10ed5211e0e4",
      "type": "select",
      "title": "Melalui saluran apa interaksi terakhir Anda berlangsung?",
      "description": "Tujuan ukur: Memetakan saluran pada pengalaman terbaru.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Toko atau kantor",
            "Situs web",
            "Aplikasi",
            "Telepon",
            "WhatsApp atau pesan",
            "Marketplace",
            "Lainnya"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "84fe5983-d0ef-41b1-868a-9b501f1f5b94",
      "type": "radio",
      "title": "Apa tujuan utama interaksi terakhir Anda?",
      "description": "Tujuan ukur: Mengidentifikasi kebutuhan yang mendasari perjalanan pelanggan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Mencari informasi",
            "Membeli atau memesan",
            "Menggunakan layanan",
            "Meminta bantuan",
            "Mengajukan keluhan",
            "Mengurus pengembalian atau perubahan",
            "Lainnya"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "15566f2e-805b-41d5-a21f-f8c1cf6f5c10",
      "type": "datetimeupload",
      "title": "Kapan tanggal interaksi terakhir Anda?",
      "description": "Tujuan ukur: Menentukan waktu pengalaman sebagai konteks jawaban.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": false,
          "allowUpload": false,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "03f11775-129a-44e6-86df-99711eaa7c85",
      "type": "scale",
      "title": "Seberapa mudah Anda menyelesaikan kebutuhan melalui interaksi tersebut?",
      "description": "Tujuan ukur: Mengukur kemudahan menyelesaikan kebutuhan pelanggan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat sulit",
            "2 - Sulit",
            "3 - Cukup mudah",
            "4 - Mudah",
            "5 - Sangat mudah"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat sulit",
          "maxLabel": "Sangat mudah"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "a91f7542-3e84-422c-b1b9-db60b442c487",
      "type": "stars",
      "title": "Bagaimana penilaian Anda terhadap pengalaman terakhir secara keseluruhan?",
      "description": "Tujuan ukur: Mengukur rating pengalaman terbaru secara ringkas.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "7b63218d-7e52-4a55-896a-c868bf5dd9dd",
      "type": "matrix",
      "title": "Seberapa puas Anda terhadap tahap perjalanan pelanggan berikut?",
      "description": "Tujuan ukur: Mengukur kepuasan di beberapa tahap pengalaman.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Mencari informasi",
            "Memilih produk atau layanan",
            "Melakukan transaksi",
            "Menerima atau menggunakan produk/layanan",
            "Mendapatkan bantuan setelah transaksi"
          ],
          "cols": [
            "Sangat tidak puas",
            "Tidak puas",
            "Netral",
            "Puas",
            "Sangat puas"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "047e7b8f-37e3-41e9-a7bb-63c8d3cdcb39",
      "type": "scale",
      "title": "Seberapa puas Anda terhadap cara kebutuhan atau kendala Anda ditangani?",
      "description": "Tujuan ukur: Mengukur kepuasan terhadap penanganan kebutuhan atau kendala.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat tidak puas",
            "2 - Tidak puas",
            "3 - Netral",
            "4 - Puas",
            "5 - Sangat puas"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat tidak puas",
          "maxLabel": "Sangat puas"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "057ec651-501f-4038-81f9-cbf33f5d9573",
      "type": "yesno",
      "title": "Jika Anda membutuhkan bantuan, apakah masalah terselesaikan pada kontak pertama?",
      "description": "Tujuan ukur: Mengukur penyelesaian masalah pada kontak pertama.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "d505d9e0-2b2d-4d36-9ba6-99cc8f4a017e",
      "type": "radio",
      "title": "Berapa lama Anda menunggu tanggapan pertama saat meminta bantuan?",
      "description": "Tujuan ukur: Mengukur persepsi waktu respons pertama.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Kurang dari 1 jam",
            "1 sampai 4 jam",
            "Lebih dari 4 sampai 24 jam",
            "Lebih dari 1 hari",
            "Tidak menerima tanggapan",
            "Tidak pernah meminta bantuan"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "ad53fed8-52ad-4afe-a333-477c7041485d",
      "type": "checkbox",
      "title": "Saluran bantuan apa yang pernah Anda gunakan?",
      "description": "Tujuan ukur: Memetakan saluran dukungan yang pernah digunakan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Toko atau kantor",
            "Telepon",
            "WhatsApp atau pesan",
            "Email",
            "Situs web atau aplikasi",
            "Marketplace",
            "Belum pernah meminta bantuan",
            "Lainnya"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "49125069-d0ae-4e15-930a-92fe0d928c46",
      "type": "scale",
      "title": "Seberapa besar Anda mempercayai kami untuk memenuhi informasi atau janji yang disampaikan?",
      "description": "Tujuan ukur: Mengukur kepercayaan terhadap pemenuhan janji.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sama sekali tidak percaya",
            "2 - Kurang percaya",
            "3 - Cukup percaya",
            "4 - Percaya",
            "5 - Sangat percaya"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sama sekali tidak percaya",
          "maxLabel": "Sangat percaya"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "cefd94e7-72ae-42f6-89be-1557b573bdde",
      "type": "scale",
      "title": "Seberapa besar kemungkinan Anda membeli atau menggunakan layanan kami kembali dalam 6 bulan ke depan?",
      "description": "Tujuan ukur: Mengukur niat pembelian atau penggunaan ulang dalam periode tertentu.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat tidak mungkin",
            "2 - Tidak mungkin",
            "3 - Belum yakin",
            "4 - Mungkin",
            "5 - Sangat mungkin"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat tidak mungkin",
          "maxLabel": "Sangat mungkin"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "4a1c9bed-6cb2-4445-88dc-0eca23c9be39",
      "type": "scale",
      "title": "Seberapa besar kemungkinan Anda merekomendasikan kami kepada orang lain?",
      "description": "Tujuan ukur: Mengukur intensi rekomendasi pelanggan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat tidak mungkin",
            "2 - Tidak mungkin",
            "3 - Belum yakin",
            "4 - Mungkin",
            "5 - Sangat mungkin"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat tidak mungkin",
          "maxLabel": "Sangat mungkin"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "b39c25f8-d024-476a-aa16-f6df330b575b",
      "type": "ranking",
      "title": "Urutkan manfaat berikut berdasarkan pengaruhnya terhadap keinginan Anda untuk tetap menjadi pelanggan.",
      "description": "Tujuan ukur: Menghasilkan prioritas manfaat yang mendorong loyalitas.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Kualitas yang konsisten",
            "Harga atau nilai yang baik",
            "Program penghargaan",
            "Layanan yang responsif",
            "Kemudahan transaksi"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "7d28481b-5cdf-490d-b05e-f06ec95fd030",
      "type": "radio",
      "title": "Manfaat apa yang paling mendorong Anda untuk tetap menggunakan layanan kami?",
      "description": "Tujuan ukur: Mengidentifikasi manfaat retensi yang paling menarik.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Program poin atau penghargaan",
            "Harga khusus pelanggan",
            "Layanan lebih cepat",
            "Rekomendasi yang sesuai kebutuhan",
            "Dukungan purna jual",
            "Tidak membutuhkan manfaat khusus"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan jawaban",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "ce8cd1fe-4845-47f2-9fe7-45358e8983c8",
      "type": "input",
      "title": "Apa alasan utama yang membuat Anda ingin tetap menjadi pelanggan?",
      "description": "Tujuan ukur: Mengungkap alasan loyalitas dengan jawaban terbuka.",
      "required": false,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Tuliskan alasan utama",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    },
    {
      "questionId": "56fca2df-20fb-467f-95cb-1d1830ada07c",
      "type": "input",
      "title": "Apa satu hal terpenting yang perlu diperbaiki agar pengalaman Anda lebih baik?",
      "description": "Tujuan ukur: Mengumpulkan usulan perbaikan yang berpotensi meningkatkan retensi.",
      "required": false,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        },
        "radio": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "checkbox": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "scale": {
          "options": [
            "1 - Sangat rendah",
            "2 - Rendah",
            "3 - Sedang",
            "4 - Tinggi",
            "5 - Sangat tinggi"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat rendah",
          "maxLabel": "Sangat tinggi"
        },
        "stars": {
          "count": 5
        },
        "choice_ae": {
          "options": [
            "A - Pilihan pertama",
            "B - Pilihan kedua",
            "C - Pilihan ketiga",
            "D - Pilihan keempat",
            "E - Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Pilihan 1",
            "Pilihan 2"
          ]
        },
        "toggle": {
          "label": "Ya, saya bersedia"
        },
        "matrix": {
          "rows": [
            "Aspek 1",
            "Aspek 2"
          ],
          "cols": [
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        },
        "ranking": {
          "options": [
            "Pilihan 1",
            "Pilihan 2",
            "Pilihan 3"
          ]
        },
        "input": {
          "inputType": "text",
          "placeholder": "Tuliskan satu perbaikan",
          "min": "",
          "max": ""
        },
        "datetimeupload": {
          "includeDate": true,
          "includeTime": true,
          "allowUpload": true,
          "dateMin": "",
          "dateMax": ""
        }
      }
    }
  ],
  "publication": {
    "latestPublishedVersionId": "",
    "latestPublishedAt": ""
  },
  "openGraph": {
    "title": "Pengalaman Pelanggan dan Loyalitas",
    "description": "Mengkaji perjalanan pengalaman pelanggan, penyelesaian masalah, kepercayaan, niat membeli ulang, dan faktor loyalitas.",
    "image": ""
  }
}$$::jsonb,
   'Versi pertama Pengalaman Pelanggan dan Loyalitas (Batch Master Bisnis 01).', '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid);

DO $link_versions$
DECLARE
  v_updated integer;
BEGIN
  UPDATE survei.master_templates AS master
  SET current_version_id = versions.version_id,
      updated_by = '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid,
      updated_at = now()
  FROM (VALUES
      ('f7bc2262-85d2-478c-9284-86e19a2cce5f'::uuid, 'acc38064-00d2-4c9e-ac99-49999895f46f'::uuid),
      ('f81a715b-2f8a-47cf-ab92-0398edda6e3a'::uuid, '71fd6222-c3ee-4738-95f1-9ef15a3bac7b'::uuid),
      ('4fd32983-794f-4b46-b907-351455f05130'::uuid, '1a0b22a1-d8cb-49cb-bfc3-98fa24f93db8'::uuid),
      ('31e905b0-6dd4-40eb-a06f-82cef2f0beff'::uuid, '72e697ab-518e-44c1-b562-23c4216524ba'::uuid),
      ('8a499672-bd67-4577-b875-7480c633f9bc'::uuid, '6ae25ccc-e360-49e9-8bdd-ca751c37ba58'::uuid)
  ) AS versions(template_id, version_id)
  WHERE master.id = versions.template_id
    AND master.status = 'draft'
    AND master.current_version_id IS NULL;

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_updated <> 5 THEN
    RAISE EXCEPTION 'Batch dibatalkan; hanya % dari 5 Master yang berhasil dihubungkan.', v_updated;
  END IF;
END
$link_versions$;

DO $validate_batch$
DECLARE
  v_total_questions integer;
  v_unique_questions integer;
BEGIN
  IF EXISTS (
    WITH expected(code, question_count) AS (
      VALUES
      ('BIS-KEPUASAN-PELANGGAN-01', 7),
      ('BIS-KUALITAS-PRODUK-02', 10),
      ('BIS-KUALITAS-PELAYANAN-03', 12),
      ('BIS-RISET-PASAR-PERILAKU-KONSUMEN-04', 20),
      ('BIS-PENGALAMAN-PELANGGAN-LOYALITAS-05', 18)
    )
    SELECT 1
    FROM expected
    LEFT JOIN survei.master_templates AS master ON master.code = expected.code
    LEFT JOIN survei.master_template_versions AS version
      ON version.id = master.current_version_id AND version.template_id = master.id
    WHERE master.id IS NULL
       OR master.status <> 'draft'
       OR version.id IS NULL
       OR version.version_number <> 1
       OR version.config->>'schemaVersion' <> '2'
       OR jsonb_typeof(version.config->'questions') <> 'array'
       OR jsonb_array_length(version.config->'questions') <> expected.question_count
  ) THEN
    RAISE EXCEPTION 'Batch dibatalkan; status, versi, schemaVersion, atau jumlah pertanyaan tidak sesuai.';
  END IF;

  SELECT count(*), count(DISTINCT item.question->>'questionId')
    INTO v_total_questions, v_unique_questions
  FROM survei.master_templates AS master
  JOIN survei.master_template_versions AS version
    ON version.id = master.current_version_id AND version.template_id = master.id
  CROSS JOIN LATERAL jsonb_array_elements(version.config->'questions') AS item(question)
  WHERE master.id IN ('f7bc2262-85d2-478c-9284-86e19a2cce5f'::uuid, 'f81a715b-2f8a-47cf-ab92-0398edda6e3a'::uuid, '4fd32983-794f-4b46-b907-351455f05130'::uuid, '31e905b0-6dd4-40eb-a06f-82cef2f0beff'::uuid, '8a499672-bd67-4577-b875-7480c633f9bc'::uuid);

  IF v_total_questions <> 67 OR v_unique_questions <> 67 THEN
    RAISE EXCEPTION 'Batch dibatalkan; ditemukan jumlah atau questionId duplikat yang tidak sesuai (% total, % unik).',
      v_total_questions, v_unique_questions;
  END IF;
END
$validate_batch$;

COMMIT;
