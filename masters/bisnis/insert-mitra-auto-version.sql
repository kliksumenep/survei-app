INSERT INTO survei.master_template_versions (
  template_id,
  version_number,
  config,
  change_notes,
  created_by
)
VALUES (
  'ce09c065-8eec-444b-b2c6-3dddb24d2fd5'::uuid,
  1,
  $mitra_auto_config${
  "schemaVersion": 2,
  "surveyId": "04d1394d-4b51-4f40-986c-2d784b4e2a5b",
  "slug": "",
  "survey": {
    "category": "business",
    "title": "Bagaimana Pengalaman Anda Bersama Mitra Auto?",
    "description": "Yth. Bapak/Ibu pelanggan Mitra Auto, kami ingin memahami pengalaman Anda menggunakan layanan bengkel, mulai dari servis, perawatan, hingga perbaikan kendaraan. Masukan Anda akan menjadi bahan evaluasi untuk meningkatkan kualitas pelayanan.",
    "surveyInfo": "Partisipasi bersifat sukarela. Formulir ini merupakan simulasi master; jawaban tidak dikirim atau disimpan ke server.",
    "criteria": [
      "Berusia 18 tahun atau lebih.",
      "Pernah menggunakan layanan Mitra Auto.",
      "Pernah melakukan servis, perawatan, atau perbaikan kendaraan di Mitra Auto."
    ],
    "consent": "Saya telah membaca informasi di atas dan bersedia berpartisipasi secara sukarela dalam survei kepuasan pelanggan Mitra Auto."
  },
  "organizer": {
    "name": "MITRA AUTO",
    "category": "BENGKEL MOBIL & AUTO SERVICE ? YOGYAKARTA",
    "responsible": {
      "name": "Admin Mitra Auto (Contoh)",
      "role": "Penanggung Jawab Survei"
    },
    "contacts": {
      "whatsapp": "6281364300500",
      "email": "bang.allie@gmail.com",
      "location": "Yogyakarta"
    }
  },
  "assets": {
    "bannerImage": "",
    "organizerLogo": ""
  },
  "questions": [
    {
      "questionId": "5aae8296-5a7f-4e6f-bba9-0aaa8d03cc63",
      "type": "yesno",
      "title": "Apakah ini kunjungan pertama Anda ke Mitra Auto?",
      "description": "",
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
            "1 · Sangat rendah",
            "2 · Rendah",
            "3 · Sedang",
            "4 · Tinggi",
            "5 · Sangat tinggi"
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
            "A · Pilihan pertama",
            "B · Pilihan kedua",
            "C · Pilihan ketiga",
            "D · Pilihan keempat",
            "E · Pilihan kelima"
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
      "questionId": "06d27866-ba95-4201-af83-794ed50c9017",
      "type": "radio",
      "title": "Layanan apa yang terakhir Anda gunakan di Mitra Auto?",
      "description": "",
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
            "Servis berkala",
            "Ganti oli",
            "Perbaikan mesin",
            "Kelistrikan",
            "AC mobil",
            "Kaki-kaki dan rem",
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
            "1 · Sangat rendah",
            "2 · Rendah",
            "3 · Sedang",
            "4 · Tinggi",
            "5 · Sangat tinggi"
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
            "A · Pilihan pertama",
            "B · Pilihan kedua",
            "C · Pilihan ketiga",
            "D · Pilihan keempat",
            "E · Pilihan kelima"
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
      "questionId": "a2db15ac-20cc-4e99-917f-2120f64ab3e0",
      "type": "checkbox",
      "title": "Layanan apa saja yang pernah Anda gunakan di Mitra Auto?",
      "description": "",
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
            "Servis berkala",
            "Ganti oli",
            "Perbaikan mesin",
            "Kelistrikan",
            "AC mobil",
            "Kaki-kaki dan rem",
            "Lainnya"
          ]
        },
        "scale": {
          "options": [
            "1 · Sangat rendah",
            "2 · Rendah",
            "3 · Sedang",
            "4 · Tinggi",
            "5 · Sangat tinggi"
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
            "A · Pilihan pertama",
            "B · Pilihan kedua",
            "C · Pilihan ketiga",
            "D · Pilihan keempat",
            "E · Pilihan kelima"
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
      "questionId": "21b0fd3b-d228-4f97-b962-b24aab7c2b5f",
      "type": "scale",
      "title": "Seberapa puas Anda terhadap pelayanan Mitra Auto secara keseluruhan?",
      "description": "",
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
            "1 · Sangat tidak puas",
            "2 · Tidak puas",
            "3 · Cukup puas",
            "4 · Puas",
            "5 · Sangat puas"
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
            "A · Pilihan pertama",
            "B · Pilihan kedua",
            "C · Pilihan ketiga",
            "D · Pilihan keempat",
            "E · Pilihan kelima"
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
      "questionId": "9975e287-5e82-4215-bebc-36aa65b2a005",
      "type": "stars",
      "title": "Bagaimana penilaian Anda terhadap keramahan petugas kami?",
      "description": "",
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
            "1 · Sangat rendah",
            "2 · Rendah",
            "3 · Sedang",
            "4 · Tinggi",
            "5 · Sangat tinggi"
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
            "A · Pilihan pertama",
            "B · Pilihan kedua",
            "C · Pilihan ketiga",
            "D · Pilihan keempat",
            "E · Pilihan kelima"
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
      "questionId": "ceb743c2-67f6-4a81-a6be-995e55d4421f",
      "type": "choice_ae",
      "title": "Apa alasan utama Anda memilih Mitra Auto?",
      "description": "",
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
            "1 · Sangat rendah",
            "2 · Rendah",
            "3 · Sedang",
            "4 · Tinggi",
            "5 · Sangat tinggi"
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
            "A · Harga kompetitif",
            "B · Lokasi strategis",
            "C · Pelayanan ramah",
            "D · Kualitas pengerjaan",
            "E · Rekomendasi orang lain"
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
      "questionId": "cf0e7f17-b3d7-4866-ad1b-b6d16a36e5d8",
      "type": "select",
      "title": "Apa merek kendaraan yang Anda gunakan?",
      "description": "",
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
            "1 · Sangat rendah",
            "2 · Rendah",
            "3 · Sedang",
            "4 · Tinggi",
            "5 · Sangat tinggi"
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
            "A · Pilihan pertama",
            "B · Pilihan kedua",
            "C · Pilihan ketiga",
            "D · Pilihan keempat",
            "E · Pilihan kelima"
          ]
        },
        "select": {
          "options": [
            "Toyota",
            "Honda",
            "Suzuki",
            "Mitsubishi",
            "Daihatsu",
            "Nissan",
            "Hyundai",
            "Wuling",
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
      "questionId": "9b7e2d79-5d7a-4e93-96ae-2336afe6bfd2",
      "type": "toggle",
      "title": "Apakah Anda bersedia menerima informasi promo dan pengingat servis?",
      "description": "",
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
            "1 · Sangat rendah",
            "2 · Rendah",
            "3 · Sedang",
            "4 · Tinggi",
            "5 · Sangat tinggi"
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
            "A · Pilihan pertama",
            "B · Pilihan kedua",
            "C · Pilihan ketiga",
            "D · Pilihan keempat",
            "E · Pilihan kelima"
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
      "questionId": "6e037480-617e-4208-b0e7-f882ea59be06",
      "type": "matrix",
      "title": "Bagaimana penilaian Anda terhadap aspek pelayanan bengkel berikut?",
      "description": "",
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
            "1 · Sangat rendah",
            "2 · Rendah",
            "3 · Sedang",
            "4 · Tinggi",
            "5 · Sangat tinggi"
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
            "A · Pilihan pertama",
            "B · Pilihan kedua",
            "C · Pilihan ketiga",
            "D · Pilihan keempat",
            "E · Pilihan kelima"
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
            "Keramahan petugas",
            "Kecepatan pelayanan",
            "Kualitas pengerjaan",
            "Kebersihan ruang tunggu"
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
      "questionId": "f123cd11-e1f5-4e6f-b03c-c60ebde1df70",
      "type": "ranking",
      "title": "Urutkan aspek pelayanan yang menurut Anda paling perlu ditingkatkan.",
      "description": "",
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
            "1 · Sangat rendah",
            "2 · Rendah",
            "3 · Sedang",
            "4 · Tinggi",
            "5 · Sangat tinggi"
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
            "A · Pilihan pertama",
            "B · Pilihan kedua",
            "C · Pilihan ketiga",
            "D · Pilihan keempat",
            "E · Pilihan kelima"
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
            "Kecepatan pelayanan",
            "Kualitas pengerjaan",
            "Harga layanan",
            "Fasilitas ruang tunggu"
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
      "questionId": "a01fd25f-c0ba-4ef1-8d5c-8296693d4426",
      "type": "input",
      "title": "Berapa kilometer kendaraan Anda saat kunjungan terakhir?",
      "description": "",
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
            "1 · Sangat rendah",
            "2 · Rendah",
            "3 · Sedang",
            "4 · Tinggi",
            "5 · Sangat tinggi"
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
            "A · Pilihan pertama",
            "B · Pilihan kedua",
            "C · Pilihan ketiga",
            "D · Pilihan keempat",
            "E · Pilihan kelima"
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
          "placeholder": "Contoh: 45000",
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
      "questionId": "19a31a6b-d48c-4385-b12d-161b440046e4",
      "type": "datetimeupload",
      "title": "Kapan kunjungan servis terakhir Anda? Unggah foto kendaraan atau bukti servis jika tersedia.",
      "description": "",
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
            "1 · Sangat rendah",
            "2 · Rendah",
            "3 · Sedang",
            "4 · Tinggi",
            "5 · Sangat tinggi"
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
            "A · Pilihan pertama",
            "B · Pilihan kedua",
            "C · Pilihan ketiga",
            "D · Pilihan keempat",
            "E · Pilihan kelima"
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
    }
  ],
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
$mitra_auto_config$::jsonb,
  'Versi pertama Master Mitra Auto',
  '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid
)
RETURNING id, template_id, version_number, config->>'schemaVersion' AS schema_version, jsonb_array_length(config->'questions') AS question_count;