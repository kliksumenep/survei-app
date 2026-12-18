-- Batch Master Survei 10: 10 template baru, semuanya disimpan sebagai draft.
-- Config disalin dari master-survei-10-*.json. Tidak mengubah master existing.
-- Jalankan sekali pada project Supabase yang memiliki tabel master dan versi.
BEGIN;

DO $preflight$
DECLARE
  v_conflicts text;
BEGIN
  SELECT string_agg(code, ', ' ORDER BY code) INTO v_conflicts
  FROM survei.master_templates
  WHERE code IN (
      'M10-AKA-01',
      'M10-PEM-02',
      'M10-BIS-03',
      'M10-KES-04',
      'M10-SDM-05',
      'M10-RIS-06',
      'M10-DIK-07',
      'M10-ORG-08',
      'M10-MAS-09',
      'M10-PAR-10'
  );
  IF v_conflicts IS NOT NULL THEN
    RAISE EXCEPTION 'Batch dibatalkan; kode Master sudah ada: %', v_conflicts
      USING ERRCODE = '23505';
  END IF;
  IF EXISTS (SELECT 1 FROM survei.master_templates WHERE id IN ('0f274beb-9e0c-5934-acbc-e3fb6400a12e'::uuid,
      'f729c415-3457-5768-9d58-5289b2c6975d'::uuid,
      '3015254a-1b18-5fe6-86b1-3209b528fd7e'::uuid,
      'bb50fa34-bc5e-535a-9a45-d3c47f6d09f2'::uuid,
      'cbe3895d-0228-54e3-ad5e-3299ba1918a9'::uuid,
      '009ebaf2-4995-5214-9e20-13c463e1ad10'::uuid,
      '082a69ab-2e37-5068-bae1-2bdc17e4a169'::uuid,
      'b1f5f840-c9f5-5879-9e51-b51434e9e69a'::uuid,
      'aa98e9f5-1d1e-5e77-94f7-197188079ffe'::uuid,
      '39f6c2cc-53da-53cc-a251-ae2891372d2a'::uuid))
     OR EXISTS (SELECT 1 FROM survei.master_template_versions WHERE id IN ('645ddafc-8cbb-5558-b1f8-4b714a5315c1'::uuid,
      'cb0903af-b5d9-5b6a-b799-b8e063bfb564'::uuid,
      '82eba357-085a-5c07-b747-5c17e01409e7'::uuid,
      'c3acee04-3ffa-50c8-bcae-7048737188b8'::uuid,
      '347fa441-03e1-5dd1-a50e-035e3bb77e23'::uuid,
      'e903d924-4766-56e0-b74f-6002a46facd1'::uuid,
      'd7c48c2d-4a3b-5eaa-942c-cab9a84f5796'::uuid,
      'c42529e4-3628-5972-ba64-36220a06781b'::uuid,
      '7273db38-9510-533e-a871-96a888e1acba'::uuid,
      'a2b8a2f1-4552-5ea1-b940-34fd95621e1e'::uuid)) THEN
    RAISE EXCEPTION 'Batch dibatalkan; UUID master atau versi sudah digunakan.'
      USING ERRCODE = '23505';
  END IF;
END
$preflight$;

INSERT INTO survei.master_templates
  (id, code, name, category, description, complexity, thumbnail_url, status, current_version_id, created_by)
VALUES
  ('0f274beb-9e0c-5934-acbc-e3fb6400a12e'::uuid, 'M10-AKA-01', 'Kuesioner Penelitian Akademik Kuantitatif', 'academic', 'Survei contoh pengalaman pembelajaran, dukungan, dan persepsi mahasiswa untuk penelitian kuantitatif.', 'intermediate', NULL, 'draft', NULL, '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('f729c415-3457-5768-9d58-5289b2c6975d'::uuid, 'M10-PEM-02', 'Kepuasan Masyarakat terhadap Layanan Publik', 'organization', 'Evaluasi akses, kejelasan, kecepatan, kompetensi petugas, sarana, dan kepuasan layanan publik.', 'intermediate', NULL, 'draft', NULL, '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('3015254a-1b18-5fe6-86b1-3209b528fd7e'::uuid, 'M10-BIS-03', 'Kepuasan Pelanggan dan Kualitas Layanan', 'business', 'Evaluasi pengalaman pelanggan terhadap kualitas, nilai, kepuasan, dan niat menggunakan kembali.', 'intermediate', NULL, 'draft', NULL, '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('bb50fa34-bc5e-535a-9a45-d3c47f6d09f2'::uuid, 'M10-KES-04', 'Pengalaman dan Kepuasan Pasien', 'organization', 'Evaluasi proses layanan, komunikasi, fasilitas, kenyamanan, dan pengalaman pasien tanpa mengumpulkan rincian medis sensitif.', 'intermediate', NULL, 'draft', NULL, '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('cbe3895d-0228-54e3-ad5e-3299ba1918a9'::uuid, 'M10-SDM-05', 'Kepuasan dan Keterlibatan Karyawan', 'business', 'Evaluasi lingkungan kerja, komunikasi, dukungan, pengembangan, dan keseimbangan kerja.', 'expert', NULL, 'draft', NULL, '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('009ebaf2-4995-5214-9e20-13c463e1ad10'::uuid, 'M10-RIS-06', 'Template Survei Riset Profesional', 'organization', 'Template evaluasi program dan pengalaman peserta untuk adaptasi sesuai tujuan riset, populasi, dan rencana analisis.', 'expert', NULL, 'draft', NULL, '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('082a69ab-2e37-5068-bae1-2bdc17e4a169'::uuid, 'M10-DIK-07', 'Kepuasan Siswa dan Orang Tua terhadap Layanan Sekolah', 'academic', 'Evaluasi pengalaman pembelajaran, komunikasi, fasilitas, keamanan, dan dukungan layanan sekolah.', 'intermediate', NULL, 'draft', NULL, '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('b1f5f840-c9f5-5879-9e51-b51434e9e69a'::uuid, 'M10-ORG-08', 'Kebutuhan dan Kepuasan Anggota Organisasi', 'organization', 'Pemetaan manfaat keanggotaan, komunikasi, layanan, partisipasi, dan prioritas pengembangan organisasi.', 'intermediate', NULL, 'draft', NULL, '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('aa98e9f5-1d1e-5e77-94f7-197188079ffe'::uuid, 'M10-MAS-09', 'Pemetaan Kebutuhan dan Potensi Masyarakat', 'organization', 'Pemetaan prioritas kebutuhan, akses layanan, aset lokal, dan peluang partisipasi komunitas.', 'intermediate', NULL, 'draft', NULL, '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('39f6c2cc-53da-53cc-a251-ae2891372d2a'::uuid, 'M10-PAR-10', 'Pengalaman dan Kepuasan Wisatawan atau Peserta Event', 'business', 'Evaluasi akses, fasilitas, layanan, nilai pengalaman, dan niat berkunjung atau berpartisipasi kembali.', 'intermediate', NULL, 'draft', NULL, '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid);

INSERT INTO survei.master_template_versions
  (id, template_id, version_number, config, change_notes, created_by)
VALUES
  ('645ddafc-8cbb-5558-b1f8-4b714a5315c1'::uuid, '0f274beb-9e0c-5934-acbc-e3fb6400a12e'::uuid, 1, $m10_config_01$
{
  "schemaVersion": 2,
  "surveyId": "m10-akademik-v1",
  "slug": "",
  "survey": {
    "category": "academic",
    "title": "Pengalaman Pembelajaran Mahasiswa pada Semester Berjalan",
    "description": "Tujuan: memetakan pengalaman belajar, dukungan pembelajaran, dan persepsi mahasiswa terhadap proses perkuliahan. Gunakan hasil secara agregat untuk evaluasi dan perbaikan.",
    "surveyInfo": "Sasaran: mahasiswa aktif yang mengikuti perkuliahan pada semester berjalan. Pengisian bersifat sukarela. Jangan menuliskan nama, NIM, atau informasi pribadi pada jawaban terbuka. Instrumen ini contoh awal; sesuaikan dengan konstruk, populasi, dan prosedur etik penelitian Anda sebelum digunakan sebagai instrumen penelitian.",
    "criteria": [
      "Mahasiswa aktif pada program studi atau mata kuliah yang menjadi cakupan survei.",
      "Memiliki pengalaman mengikuti pembelajaran pada semester berjalan."
    ],
    "consent": "Saya telah membaca informasi survei dan bersedia berpartisipasi secara sukarela. Saya memahami bahwa saya dapat tidak melanjutkan pengisian."
  },
  "organizer": {
    "name": "Tim Peneliti Akademik (Contoh)",
    "category": "Penelitian dan evaluasi pembelajaran",
    "responsible": {
      "name": "Koordinator Penelitian (Contoh)",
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
      "questionId": "m10-01-q01",
      "type": "yesno",
      "title": "Apakah Anda mengikuti pembelajaran pada semester berjalan?",
      "description": "Pertanyaan penyaring. Jika tidak, survei ini mungkin tidak sesuai dengan pengalaman Anda.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        }
      }
    },
    {
      "questionId": "m10-01-q02",
      "type": "select",
      "title": "Jenjang pendidikan yang sedang Anda tempuh?",
      "description": "Pilih satu kategori; jangan menuliskan nama institusi atau identitas pribadi.",
      "required": true,
      "typeSettings": {
        "select": {
          "options": [
            "Diploma",
            "Sarjana (S1)",
            "Magister (S2)",
            "Doktor (S3)",
            "Lainnya"
          ]
        }
      }
    },
    {
      "questionId": "m10-01-q03",
      "type": "radio",
      "title": "Moda pembelajaran yang paling sering Anda ikuti semester ini?",
      "description": "Pilih moda yang paling menggambarkan pengalaman Anda.",
      "required": true,
      "typeSettings": {
        "radio": {
          "options": [
            "Tatap muka",
            "Daring",
            "Blended/hybrid",
            "Praktikum atau studio",
            "Lainnya"
          ]
        }
      }
    },
    {
      "questionId": "m10-01-q04",
      "type": "checkbox",
      "title": "Sumber belajar apa yang paling sering membantu Anda?",
      "description": "Pilih semua yang sesuai.",
      "required": false,
      "typeSettings": {
        "checkbox": {
          "options": [
            "Penjelasan dosen",
            "Bahan bacaan atau modul",
            "Diskusi kelas",
            "Praktikum/proyek",
            "Platform pembelajaran",
            "Belajar bersama teman",
            "Lainnya"
          ]
        }
      }
    },
    {
      "questionId": "m10-01-q05",
      "type": "scale",
      "title": "Seberapa jelas tujuan dan capaian pembelajaran disampaikan?",
      "description": "Nilai pengalaman Anda selama semester ini.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat tidak jelas",
            "2 · Tidak jelas",
            "3 · Cukup jelas",
            "4 · Jelas",
            "5 · Sangat jelas"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat tidak jelas",
          "maxLabel": "Sangat jelas"
        }
      }
    },
    {
      "questionId": "m10-01-q06",
      "type": "matrix",
      "title": "Seberapa setuju Anda dengan pernyataan berikut?",
      "description": "Gunakan skala yang sama untuk setiap aspek.",
      "required": true,
      "typeSettings": {
        "matrix": {
          "rows": [
            "Materi relevan dengan capaian pembelajaran",
            "Umpan balik membantu saya memperbaiki pemahaman",
            "Kesempatan bertanya dan berdiskusi tersedia"
          ],
          "cols": [
            "Sangat tidak setuju",
            "Tidak setuju",
            "Netral",
            "Setuju",
            "Sangat setuju"
          ]
        }
      }
    },
    {
      "questionId": "m10-01-q07",
      "type": "stars",
      "title": "Bagaimana penilaian keseluruhan Anda terhadap pengalaman belajar semester ini?",
      "description": "Penilaian umum, bukan penilaian terhadap individu pengajar.",
      "required": true,
      "typeSettings": {
        "stars": {
          "count": 5
        }
      }
    },
    {
      "questionId": "m10-01-q08",
      "type": "input",
      "title": "Apa satu perubahan yang paling membantu meningkatkan pembelajaran?",
      "description": "Jawaban singkat; jangan mencantumkan nama atau informasi pribadi.",
      "required": false,
      "typeSettings": {
        "input": {
          "inputType": "text",
          "placeholder": "Tulis saran secara singkat",
          "min": "",
          "max": ""
        }
      }
    }
  ],
  "publication": {
    "latestPublishedVersionId": "",
    "latestPublishedAt": ""
  },
  "openGraph": {
    "title": "Pengalaman Pembelajaran Mahasiswa",
    "description": "Survei contoh untuk evaluasi pengalaman pembelajaran.",
    "image": ""
  }
}
$m10_config_01$::jsonb, 'Versi pertama Master M10-AKA-01 (Batch Master Survei 10).', '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('cb0903af-b5d9-5b6a-b799-b8e063bfb564'::uuid, 'f729c415-3457-5768-9d58-5289b2c6975d'::uuid, 1, $m10_config_02$
{
  "schemaVersion": 2,
  "surveyId": "m10-pemerintah-v1",
  "slug": "",
  "survey": {
    "category": "organization",
    "title": "Kepuasan Masyarakat terhadap Layanan Publik",
    "description": "Tujuan: mengetahui pengalaman masyarakat saat mengakses layanan, kejelasan proses, waktu penyelesaian, dan peluang perbaikan.",
    "surveyInfo": "Sasaran: masyarakat yang baru-baru ini menggunakan layanan publik yang menjadi cakupan survei. Pengisian sukarela. Jangan masukkan NIK, nomor berkas, alamat lengkap, atau nama petugas. Hasil sebaiknya diringkas secara agregat untuk perbaikan layanan.",
    "criteria": [
      "Pernah mengakses layanan yang sedang dievaluasi dalam 12 bulan terakhir.",
      "Dapat menjawab berdasarkan pengalaman pribadi sebagai pengguna layanan."
    ],
    "consent": "Saya memahami tujuan survei dan bersedia memberikan umpan balik secara sukarela. Saya tidak akan mencantumkan data identitas pribadi."
  },
  "organizer": {
    "name": "Tim Evaluasi Layanan Publik (Contoh)",
    "category": "Evaluasi pelayanan masyarakat",
    "responsible": {
      "name": "Koordinator Evaluasi (Contoh)",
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
      "questionId": "m10-02-q01",
      "type": "select",
      "title": "Jenis layanan apa yang Anda akses?",
      "description": "Pilih kategori layanan; jangan tulis nomor permohonan.",
      "required": true,
      "typeSettings": {
        "select": {
          "options": [
            "Administrasi kependudukan",
            "Perizinan",
            "Kesehatan",
            "Pendidikan",
            "Bantuan/program sosial",
            "Layanan lainnya"
          ]
        }
      }
    },
    {
      "questionId": "m10-02-q02",
      "type": "radio",
      "title": "Bagaimana Anda mengakses layanan tersebut?",
      "description": "Pilih kanal utama yang digunakan.",
      "required": true,
      "typeSettings": {
        "radio": {
          "options": [
            "Loket langsung",
            "Situs atau aplikasi",
            "Telepon/pusat bantuan",
            "Kanal lain"
          ]
        }
      }
    },
    {
      "questionId": "m10-02-q03",
      "type": "scale",
      "title": "Seberapa mudah menemukan informasi persyaratan layanan?",
      "description": "Nilai dari pengalaman Anda.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat sulit",
            "2 · Sulit",
            "3 · Cukup mudah",
            "4 · Mudah",
            "5 · Sangat mudah"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat sulit",
          "maxLabel": "Sangat mudah"
        }
      }
    },
    {
      "questionId": "m10-02-q04",
      "type": "scale",
      "title": "Seberapa jelas prosedur dan tahapan layanan?",
      "description": "Pertimbangkan kejelasan petunjuk sebelum dan selama proses.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat tidak jelas",
            "2 · Tidak jelas",
            "3 · Cukup jelas",
            "4 · Jelas",
            "5 · Sangat jelas"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat tidak jelas",
          "maxLabel": "Sangat jelas"
        }
      }
    },
    {
      "questionId": "m10-02-q05",
      "type": "scale",
      "title": "Bagaimana penilaian Anda terhadap waktu penyelesaian?",
      "description": "Bandingkan dengan estimasi waktu yang diinformasikan, bila ada.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat tidak sesuai",
            "2 · Tidak sesuai",
            "3 · Cukup sesuai",
            "4 · Sesuai",
            "5 · Sangat sesuai"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat tidak sesuai",
          "maxLabel": "Sangat sesuai"
        }
      }
    },
    {
      "questionId": "m10-02-q06",
      "type": "matrix",
      "title": "Bagaimana pengalaman Anda terhadap aspek layanan berikut?",
      "description": "Pilih satu penilaian pada setiap baris.",
      "required": true,
      "typeSettings": {
        "matrix": {
          "rows": [
            "Keramahan dan sikap petugas",
            "Kompetensi dalam menjelaskan layanan",
            "Kenyamanan dan aksesibilitas sarana"
          ],
          "cols": [
            "Sangat buruk",
            "Buruk",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        }
      }
    },
    {
      "questionId": "m10-02-q07",
      "type": "stars",
      "title": "Seberapa puas Anda secara keseluruhan terhadap layanan ini?",
      "description": "Nilai pengalaman layanan secara umum.",
      "required": true,
      "typeSettings": {
        "stars": {
          "count": 5
        }
      }
    },
    {
      "questionId": "m10-02-q08",
      "type": "input",
      "title": "Apa perbaikan paling penting yang Anda sarankan?",
      "description": "Jangan sertakan identitas pribadi atau nomor dokumen.",
      "required": false,
      "typeSettings": {
        "input": {
          "inputType": "text",
          "placeholder": "Tulis saran singkat",
          "min": "",
          "max": ""
        }
      }
    }
  ],
  "publication": {
    "latestPublishedVersionId": "",
    "latestPublishedAt": ""
  },
  "openGraph": {
    "title": "Kepuasan Masyarakat terhadap Layanan Publik",
    "description": "Survei contoh evaluasi layanan publik.",
    "image": ""
  }
}
$m10_config_02$::jsonb, 'Versi pertama Master M10-PEM-02 (Batch Master Survei 10).', '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('82eba357-085a-5c07-b747-5c17e01409e7'::uuid, '3015254a-1b18-5fe6-86b1-3209b528fd7e'::uuid, 1, $m10_config_03$
{
  "schemaVersion": 2,
  "surveyId": "m10-bisnis-v1",
  "slug": "",
  "survey": {
    "category": "business",
    "title": "Kepuasan Pelanggan dan Kualitas Layanan",
    "description": "Tujuan: mengevaluasi pengalaman pelanggan terhadap produk/layanan, mutu, nilai, kepuasan, serta niat menggunakan kembali.",
    "surveyInfo": "Sasaran: pelanggan yang pernah menggunakan produk atau layanan dalam enam bulan terakhir. Pengisian sukarela. Jangan masukkan nomor transaksi, informasi pembayaran, atau identitas pribadi. Gunakan hasil untuk meningkatkan produk dan layanan.",
    "criteria": [
      "Pernah membeli atau menggunakan produk/layanan dalam enam bulan terakhir.",
      "Menjawab berdasarkan pengalaman sendiri."
    ],
    "consent": "Saya bersedia memberikan umpan balik secara sukarela untuk evaluasi produk atau layanan."
  },
  "organizer": {
    "name": "Tim Pengalaman Pelanggan (Contoh)",
    "category": "Evaluasi produk dan layanan",
    "responsible": {
      "name": "Pengelola Survei (Contoh)",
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
      "questionId": "m10-03-q01",
      "type": "yesno",
      "title": "Apakah Anda menggunakan produk atau layanan ini dalam enam bulan terakhir?",
      "description": "Pertanyaan penyaring.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        }
      }
    },
    {
      "questionId": "m10-03-q02",
      "type": "select",
      "title": "Kategori produk atau layanan apa yang Anda gunakan?",
      "description": "Pilih kategori yang paling sesuai.",
      "required": true,
      "typeSettings": {
        "select": {
          "options": [
            "Produk fisik",
            "Layanan langsung",
            "Layanan digital",
            "Paket/berlangganan",
            "Lainnya"
          ]
        }
      }
    },
    {
      "questionId": "m10-03-q03",
      "type": "radio",
      "title": "Bagaimana Anda paling sering membeli atau mengaksesnya?",
      "description": "Pilih kanal utama.",
      "required": true,
      "typeSettings": {
        "radio": {
          "options": [
            "Toko/lokasi langsung",
            "Situs resmi",
            "Aplikasi",
            "Marketplace",
            "Mitra/reseller",
            "Lainnya"
          ]
        }
      }
    },
    {
      "questionId": "m10-03-q04",
      "type": "checkbox",
      "title": "Aspek apa yang paling memengaruhi pilihan Anda?",
      "description": "Pilih maksimal beberapa aspek yang relevan.",
      "required": false,
      "typeSettings": {
        "checkbox": {
          "options": [
            "Kualitas",
            "Harga",
            "Kemudahan akses",
            "Kecepatan layanan",
            "Reputasi",
            "Layanan purnajual",
            "Rekomendasi"
          ]
        }
      }
    },
    {
      "questionId": "m10-03-q05",
      "type": "scale",
      "title": "Bagaimana penilaian Anda terhadap kualitas produk/layanan?",
      "description": "Nilai berdasarkan pengalaman terakhir.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat buruk",
            "2 · Buruk",
            "3 · Cukup",
            "4 · Baik",
            "5 · Sangat baik"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat buruk",
          "maxLabel": "Sangat baik"
        }
      }
    },
    {
      "questionId": "m10-03-q06",
      "type": "scale",
      "title": "Seberapa sepadan manfaat yang diterima dengan biaya yang dikeluarkan?",
      "description": "Pertimbangkan nilai keseluruhan, bukan hanya harga.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat tidak sepadan",
            "2 · Tidak sepadan",
            "3 · Cukup sepadan",
            "4 · Sepadan",
            "5 · Sangat sepadan"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat tidak sepadan",
          "maxLabel": "Sangat sepadan"
        }
      }
    },
    {
      "questionId": "m10-03-q07",
      "type": "stars",
      "title": "Seberapa puas Anda secara keseluruhan?",
      "description": "Penilaian umum terhadap pengalaman Anda.",
      "required": true,
      "typeSettings": {
        "stars": {
          "count": 5
        }
      }
    },
    {
      "questionId": "m10-03-q08",
      "type": "toggle",
      "title": "Apakah Anda berniat menggunakan atau membeli kembali?",
      "description": "Pilih persetujuan bila kemungkinan besar Anda akan kembali.",
      "required": true,
      "typeSettings": {
        "toggle": {
          "label": "Ya, saya berniat menggunakan kembali"
        }
      }
    },
    {
      "questionId": "m10-03-q09",
      "type": "input",
      "title": "Apa satu hal yang sebaiknya ditingkatkan?",
      "description": "Jawaban singkat; hindari data pribadi atau data transaksi.",
      "required": false,
      "typeSettings": {
        "input": {
          "inputType": "text",
          "placeholder": "Tulis saran Anda",
          "min": "",
          "max": ""
        }
      }
    }
  ],
  "publication": {
    "latestPublishedVersionId": "",
    "latestPublishedAt": ""
  },
  "openGraph": {
    "title": "Kepuasan Pelanggan dan Kualitas Layanan",
    "description": "Survei contoh pengalaman pelanggan.",
    "image": ""
  }
}
$m10_config_03$::jsonb, 'Versi pertama Master M10-BIS-03 (Batch Master Survei 10).', '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('c3acee04-3ffa-50c8-bcae-7048737188b8'::uuid, 'bb50fa34-bc5e-535a-9a45-d3c47f6d09f2'::uuid, 1, $m10_config_04$
{
  "schemaVersion": 2,
  "surveyId": "m10-kesehatan-v1",
  "slug": "",
  "survey": {
    "category": "organization",
    "title": "Pengalaman dan Kepuasan Pasien terhadap Layanan Kesehatan",
    "description": "Tujuan: memahami pengalaman pasien pada proses layanan, komunikasi, kenyamanan, dan fasilitas untuk perbaikan mutu.",
    "surveyInfo": "Sasaran: pasien atau pendamping yang telah menyelesaikan kunjungan layanan. Survei ini bukan sarana konsultasi medis. Jangan mengisi diagnosis, nomor rekam medis, nama tenaga kesehatan, atau rincian medis sensitif. Jawaban sukarela dan sebaiknya dianalisis secara agregat.",
    "criteria": [
      "Pernah mengakses layanan kesehatan yang dievaluasi.",
      "Menjawab berdasarkan pengalaman pada kunjungan yang telah selesai."
    ],
    "consent": "Saya memahami bahwa survei ini hanya mengevaluasi pengalaman layanan, bukan kondisi medis. Saya bersedia berpartisipasi secara sukarela."
  },
  "organizer": {
    "name": "Tim Peningkatan Mutu Layanan (Contoh)",
    "category": "Evaluasi pengalaman layanan kesehatan",
    "responsible": {
      "name": "Koordinator Mutu (Contoh)",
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
      "questionId": "m10-04-q01",
      "type": "select",
      "title": "Jenis layanan apa yang Anda akses?",
      "description": "Pilih kategori umum saja; jangan tulis diagnosis atau rincian medis.",
      "required": true,
      "typeSettings": {
        "select": {
          "options": [
            "Rawat jalan",
            "Pemeriksaan penunjang",
            "Farmasi",
            "Layanan gigi",
            "Konsultasi umum",
            "Layanan lainnya"
          ]
        }
      }
    },
    {
      "questionId": "m10-04-q02",
      "type": "radio",
      "title": "Apakah Anda menjawab sebagai pasien atau pendamping?",
      "description": "Pilih satu.",
      "required": true,
      "typeSettings": {
        "radio": {
          "options": [
            "Pasien",
            "Pendamping pasien"
          ]
        }
      }
    },
    {
      "questionId": "m10-04-q03",
      "type": "scale",
      "title": "Seberapa mudah proses pendaftaran dan alur layanan dipahami?",
      "description": "Nilai kejelasan informasi dan langkah yang perlu dilakukan.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat sulit",
            "2 · Sulit",
            "3 · Cukup mudah",
            "4 · Mudah",
            "5 · Sangat mudah"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat sulit",
          "maxLabel": "Sangat mudah"
        }
      }
    },
    {
      "questionId": "m10-04-q04",
      "type": "select",
      "title": "Berapa lama kira-kira waktu tunggu sebelum dilayani?",
      "description": "Pilih rentang perkiraan; tidak perlu mencatat jam atau tanggal kunjungan.",
      "required": false,
      "typeSettings": {
        "select": {
          "options": [
            "Kurang dari 15 menit",
            "15–30 menit",
            "31–60 menit",
            "Lebih dari 60 menit",
            "Tidak ingat"
          ]
        }
      }
    },
    {
      "questionId": "m10-04-q05",
      "type": "scale",
      "title": "Seberapa baik petugas menjelaskan informasi yang Anda perlukan?",
      "description": "Jangan menilai atau menyebut individu tertentu.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat kurang",
            "2 · Kurang",
            "3 · Cukup",
            "4 · Baik",
            "5 · Sangat baik"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat kurang",
          "maxLabel": "Sangat baik"
        }
      }
    },
    {
      "questionId": "m10-04-q06",
      "type": "matrix",
      "title": "Bagaimana penilaian Anda terhadap fasilitas layanan?",
      "description": "Nilai setiap aspek yang Anda alami.",
      "required": true,
      "typeSettings": {
        "matrix": {
          "rows": [
            "Kebersihan area layanan",
            "Kenyamanan ruang tunggu",
            "Kemudahan menemukan lokasi layanan"
          ],
          "cols": [
            "Sangat buruk",
            "Buruk",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        }
      }
    },
    {
      "questionId": "m10-04-q07",
      "type": "stars",
      "title": "Seberapa puas Anda terhadap pengalaman layanan secara keseluruhan?",
      "description": "Nilai proses layanan, bukan hasil klinis.",
      "required": true,
      "typeSettings": {
        "stars": {
          "count": 5
        }
      }
    },
    {
      "questionId": "m10-04-q08",
      "type": "input",
      "title": "Apa perbaikan layanan yang paling Anda harapkan?",
      "description": "Jangan sertakan informasi medis, identitas, atau nama petugas.",
      "required": false,
      "typeSettings": {
        "input": {
          "inputType": "text",
          "placeholder": "Tulis masukan singkat",
          "min": "",
          "max": ""
        }
      }
    }
  ],
  "publication": {
    "latestPublishedVersionId": "",
    "latestPublishedAt": ""
  },
  "openGraph": {
    "title": "Pengalaman dan Kepuasan Pasien",
    "description": "Survei contoh pengalaman layanan kesehatan.",
    "image": ""
  }
}
$m10_config_04$::jsonb, 'Versi pertama Master M10-KES-04 (Batch Master Survei 10).', '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('347fa441-03e1-5dd1-a50e-035e3bb77e23'::uuid, 'cbe3895d-0228-54e3-ad5e-3299ba1918a9'::uuid, 1, $m10_config_05$
{
  "schemaVersion": 2,
  "surveyId": "m10-sdm-v1",
  "slug": "",
  "survey": {
    "category": "business",
    "title": "Kepuasan dan Keterlibatan Karyawan",
    "description": "Tujuan: memahami faktor lingkungan kerja, komunikasi, dukungan, pengembangan, dan keseimbangan kerja yang dapat ditingkatkan.",
    "surveyInfo": "Sasaran: karyawan atau pekerja dalam unit yang menjadi cakupan evaluasi. Partisipasi sukarela. Jangan mencantumkan nama, jabatan spesifik yang mudah mengidentifikasi, nama rekan, atau rincian kasus personal. Pengelola perlu menjelaskan siapa yang dapat mengakses data dan melaporkan hasil secara agregat; survei ini tidak menjanjikan anonimitas teknis.",
    "criteria": [
      "Bekerja atau berkontribusi pada organisasi yang dievaluasi.",
      "Memiliki pengalaman kerja pada periode evaluasi."
    ],
    "consent": "Saya memahami tujuan evaluasi ini dan memilih untuk berpartisipasi secara sukarela. Saya tidak akan mengisi identitas pribadi atau informasi pihak lain."
  },
  "organizer": {
    "name": "Tim Pengembangan SDM (Contoh)",
    "category": "Evaluasi pengalaman kerja",
    "responsible": {
      "name": "Koordinator SDM (Contoh)",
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
      "questionId": "m10-05-q01",
      "type": "select",
      "title": "Berapa lama Anda bekerja di organisasi ini?",
      "description": "Pilih rentang; jangan tuliskan tanggal mulai atau identitas.",
      "required": true,
      "typeSettings": {
        "select": {
          "options": [
            "Kurang dari 6 bulan",
            "6–12 bulan",
            "1–3 tahun",
            "Lebih dari 3 tahun",
            "Memilih tidak menjawab"
          ]
        }
      }
    },
    {
      "questionId": "m10-05-q02",
      "type": "matrix",
      "title": "Seberapa setuju Anda dengan pernyataan tentang lingkungan kerja?",
      "description": "Jawab berdasarkan pengalaman umum; hindari menyebut individu.",
      "required": true,
      "typeSettings": {
        "matrix": {
          "rows": [
            "Saya memahami prioritas dan harapan kerja",
            "Saya memperoleh sumber daya untuk menjalankan pekerjaan",
            "Komunikasi yang diperlukan tersedia tepat waktu",
            "Saya dapat menyampaikan masukan dengan aman"
          ],
          "cols": [
            "Sangat tidak setuju",
            "Tidak setuju",
            "Netral",
            "Setuju",
            "Sangat setuju"
          ]
        }
      }
    },
    {
      "questionId": "m10-05-q03",
      "type": "scale",
      "title": "Seberapa memadai dukungan yang Anda terima untuk menyelesaikan pekerjaan?",
      "description": "Pertimbangkan alat, informasi, dan koordinasi yang relevan.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat tidak memadai",
            "2 · Tidak memadai",
            "3 · Cukup",
            "4 · Memadai",
            "5 · Sangat memadai"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat tidak memadai",
          "maxLabel": "Sangat memadai"
        }
      }
    },
    {
      "questionId": "m10-05-q04",
      "type": "scale",
      "title": "Bagaimana keseimbangan beban kerja dan waktu yang tersedia?",
      "description": "Jawab untuk kondisi kerja secara umum.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat tidak seimbang",
            "2 · Tidak seimbang",
            "3 · Cukup seimbang",
            "4 · Seimbang",
            "5 · Sangat seimbang"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat tidak seimbang",
          "maxLabel": "Sangat seimbang"
        }
      }
    },
    {
      "questionId": "m10-05-q05",
      "type": "checkbox",
      "title": "Dukungan pengembangan apa yang paling bermanfaat bagi Anda?",
      "description": "Pilih semua yang sesuai.",
      "required": false,
      "typeSettings": {
        "checkbox": {
          "options": [
            "Pelatihan keterampilan",
            "Pendampingan/mentoring",
            "Kejelasan jalur karier",
            "Umpan balik kerja",
            "Perbaikan proses dan alat",
            "Fleksibilitas kerja",
            "Lainnya"
          ]
        }
      }
    },
    {
      "questionId": "m10-05-q06",
      "type": "scale",
      "title": "Seberapa besar peluang Anda menggunakan keterampilan dan berkembang?",
      "description": "Nilai dukungan pengembangan yang tersedia.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat kecil",
            "2 · Kecil",
            "3 · Cukup",
            "4 · Besar",
            "5 · Sangat besar"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat kecil",
          "maxLabel": "Sangat besar"
        }
      }
    },
    {
      "questionId": "m10-05-q07",
      "type": "toggle",
      "title": "Apakah Anda mengetahui kanal untuk meminta dukungan atau menyampaikan kendala kerja?",
      "description": "Pilih ya bila kanal dan cara mengaksesnya cukup jelas.",
      "required": true,
      "typeSettings": {
        "toggle": {
          "label": "Ya, saya mengetahui kanal dukungan"
        }
      }
    },
    {
      "questionId": "m10-05-q08",
      "type": "input",
      "title": "Perubahan apa yang paling membantu meningkatkan pengalaman kerja?",
      "description": "Jangan masukkan nama, kasus personal, atau informasi rahasia organisasi.",
      "required": false,
      "typeSettings": {
        "input": {
          "inputType": "text",
          "placeholder": "Tulis saran secara singkat",
          "min": "",
          "max": ""
        }
      }
    }
  ],
  "publication": {
    "latestPublishedVersionId": "",
    "latestPublishedAt": ""
  },
  "openGraph": {
    "title": "Kepuasan dan Keterlibatan Karyawan",
    "description": "Survei contoh pengalaman kerja dan dukungan SDM.",
    "image": ""
  }
}
$m10_config_05$::jsonb, 'Versi pertama Master M10-SDM-05 (Batch Master Survei 10).', '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('e903d924-4766-56e0-b74f-6002a46facd1'::uuid, '009ebaf2-4995-5214-9e20-13c463e1ad10'::uuid, 1, $m10_config_06$
{
  "schemaVersion": 2,
  "surveyId": "m10-riset-v1",
  "slug": "",
  "survey": {
    "category": "organization",
    "title": "Evaluasi Program dan Pengalaman Peserta",
    "description": "Tujuan: menyediakan instrumen riset profesional untuk mengevaluasi relevansi, mutu pelaksanaan, hasil yang dirasakan, dan prioritas perbaikan program.",
    "surveyInfo": "Sasaran: peserta atau penerima layanan/program yang telah mengikuti kegiatan. Template ini perlu disesuaikan dengan pertanyaan penelitian, populasi, metode sampling, dan rencana analisis. Partisipasi sukarela; jangan mencantumkan identitas atau data sensitif yang tidak diperlukan.",
    "criteria": [
      "Pernah mengikuti atau menerima program/layanan yang dievaluasi.",
      "Menjawab berdasarkan pengalaman langsung."
    ],
    "consent": "Saya telah membaca tujuan evaluasi dan bersedia berpartisipasi secara sukarela. Saya dapat melewati pertanyaan opsional atau berhenti sebelum mengirim jawaban."
  },
  "organizer": {
    "name": "Tim Riset dan Evaluasi (Contoh)",
    "category": "Riset program dan evaluasi layanan",
    "responsible": {
      "name": "Koordinator Riset (Contoh)",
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
      "questionId": "m10-06-q01",
      "type": "yesno",
      "title": "Apakah Anda mengikuti atau menerima program yang sedang dievaluasi?",
      "description": "Pertanyaan penyaring; sesuaikan periode dan definisi program sebelum pelaksanaan.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        }
      }
    },
    {
      "questionId": "m10-06-q02",
      "type": "select",
      "title": "Dalam peran apa Anda mengikuti program?",
      "description": "Pilih peran yang paling sesuai tanpa menuliskan nama organisasi atau identitas.",
      "required": true,
      "typeSettings": {
        "select": {
          "options": [
            "Peserta langsung",
            "Penerima manfaat",
            "Pendamping",
            "Relawan/pelaksana",
            "Lainnya"
          ]
        }
      }
    },
    {
      "questionId": "m10-06-q03",
      "type": "radio",
      "title": "Seberapa sering Anda terlibat dalam kegiatan program?",
      "description": "Pilih perkiraan yang paling sesuai.",
      "required": true,
      "typeSettings": {
        "radio": {
          "options": [
            "Satu kali",
            "Beberapa kali",
            "Rutin",
            "Tidak ingat"
          ]
        }
      }
    },
    {
      "questionId": "m10-06-q04",
      "type": "scale",
      "title": "Seberapa relevan materi atau kegiatan dengan kebutuhan Anda?",
      "description": "Nilai manfaat dan kesesuaian kegiatan.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat tidak relevan",
            "2 · Tidak relevan",
            "3 · Cukup relevan",
            "4 · Relevan",
            "5 · Sangat relevan"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat tidak relevan",
          "maxLabel": "Sangat relevan"
        }
      }
    },
    {
      "questionId": "m10-06-q05",
      "type": "matrix",
      "title": "Bagaimana penilaian Anda terhadap pelaksanaan program?",
      "description": "Nilai aspek yang Anda alami; gunakan kategori yang sama.",
      "required": true,
      "typeSettings": {
        "matrix": {
          "rows": [
            "Informasi sebelum kegiatan",
            "Kejelasan tujuan dan instruksi",
            "Kesempatan untuk berpartisipasi",
            "Kesesuaian waktu dan tempat"
          ],
          "cols": [
            "Sangat buruk",
            "Buruk",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        }
      }
    },
    {
      "questionId": "m10-06-q06",
      "type": "choice_ae",
      "title": "Perubahan apa yang paling Anda rasakan setelah mengikuti program?",
      "description": "Pilih satu hasil yang paling utama; sesuaikan pilihan dengan program yang dinilai.",
      "required": true,
      "typeSettings": {
        "choice_ae": {
          "options": [
            "A · Pengetahuan atau pemahaman bertambah",
            "B · Keterampilan meningkat",
            "C · Akses terhadap layanan membaik",
            "D · Kepercayaan diri/partisipasi meningkat",
            "E · Belum merasakan perubahan"
          ]
        }
      }
    },
    {
      "questionId": "m10-06-q07",
      "type": "scale",
      "title": "Seberapa yakin Anda bahwa perubahan tersebut berkaitan dengan program?",
      "description": "Pilih netral/ragu bila faktor lain juga berpengaruh.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat tidak yakin",
            "2 · Tidak yakin",
            "3 · Ragu-ragu",
            "4 · Yakin",
            "5 · Sangat yakin"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat tidak yakin",
          "maxLabel": "Sangat yakin"
        }
      }
    },
    {
      "questionId": "m10-06-q08",
      "type": "ranking",
      "title": "Urutkan aspek yang paling perlu diprioritaskan untuk perbaikan.",
      "description": "Letakkan kebutuhan paling penting di urutan pertama.",
      "required": true,
      "typeSettings": {
        "ranking": {
          "options": [
            "Informasi dan sosialisasi",
            "Akses dan jadwal kegiatan",
            "Mutu materi/layanan",
            "Pendampingan setelah kegiatan"
          ]
        }
      }
    },
    {
      "questionId": "m10-06-q09",
      "type": "input",
      "title": "Apa saran utama Anda untuk program berikutnya?",
      "description": "Terima kasih atas masukan Anda; jangan tulis identitas pribadi atau informasi pihak lain.",
      "required": false,
      "typeSettings": {
        "input": {
          "inputType": "text",
          "placeholder": "Masukkan saran singkat",
          "min": "",
          "max": ""
        }
      }
    }
  ],
  "publication": {
    "latestPublishedVersionId": "",
    "latestPublishedAt": ""
  },
  "openGraph": {
    "title": "Evaluasi Program dan Pengalaman Peserta",
    "description": "Template evaluasi program untuk riset profesional.",
    "image": ""
  }
}
$m10_config_06$::jsonb, 'Versi pertama Master M10-RIS-06 (Batch Master Survei 10).', '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('d7c48c2d-4a3b-5eaa-942c-cab9a84f5796'::uuid, '082a69ab-2e37-5068-bae1-2bdc17e4a169'::uuid, 1, $m10_config_07$
{
  "schemaVersion": 2,
  "surveyId": "m10-pendidikan-v1",
  "slug": "",
  "survey": {
    "category": "academic",
    "title": "Kepuasan Siswa dan Orang Tua terhadap Layanan Sekolah",
    "description": "Tujuan: menghimpun pengalaman tentang pembelajaran, komunikasi sekolah, fasilitas, keamanan, dan dukungan kepada siswa.",
    "surveyInfo": "Sasaran: siswa atau orang tua/wali sesuai kelompok yang ditetapkan sekolah. Bila responden adalah anak, sekolah harus memastikan persetujuan orang tua/wali dan perlindungan yang sesuai sebelum survei dibagikan. Jangan menuliskan nama siswa, nomor induk, alamat, atau informasi sensitif.",
    "criteria": [
      "Memiliki pengalaman langsung sebagai siswa atau orang tua/wali di sekolah yang dievaluasi.",
      "Untuk responden anak, ikuti prosedur persetujuan dan perlindungan anak yang berlaku."
    ],
    "consent": "Saya memahami tujuan survei dan bersedia memberikan umpan balik secara sukarela. Jika pengisian melibatkan anak, persetujuan wali dan aturan perlindungan anak harus dipenuhi sebelum pengumpulan data."
  },
  "organizer": {
    "name": "Tim Evaluasi Layanan Sekolah (Contoh)",
    "category": "Evaluasi pembelajaran dan layanan pendidikan",
    "responsible": {
      "name": "Koordinator Sekolah (Contoh)",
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
      "questionId": "m10-07-q01",
      "type": "select",
      "title": "Anda mengisi survei sebagai siapa?",
      "description": "Pilih satu; jangan menuliskan nama siswa.",
      "required": true,
      "typeSettings": {
        "select": {
          "options": [
            "Siswa",
            "Orang tua/wali",
            "Pendamping yang berwenang"
          ]
        }
      }
    },
    {
      "questionId": "m10-07-q02",
      "type": "radio",
      "title": "Jenjang pendidikan yang menjadi acuan jawaban Anda?",
      "description": "Pilih kategori jenjang, bukan kelas atau rombongan belajar spesifik.",
      "required": true,
      "typeSettings": {
        "radio": {
          "options": [
            "PAUD/TK",
            "SD/MI",
            "SMP/MTs",
            "SMA/SMK/MA",
            "Lainnya"
          ]
        }
      }
    },
    {
      "questionId": "m10-07-q03",
      "type": "scale",
      "title": "Seberapa jelas informasi tentang kegiatan dan pembelajaran?",
      "description": "Nilai komunikasi yang Anda terima selama periode evaluasi.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat tidak jelas",
            "2 · Tidak jelas",
            "3 · Cukup jelas",
            "4 · Jelas",
            "5 · Sangat jelas"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat tidak jelas",
          "maxLabel": "Sangat jelas"
        }
      }
    },
    {
      "questionId": "m10-07-q04",
      "type": "matrix",
      "title": "Seberapa baik pengalaman pada aspek sekolah berikut?",
      "description": "Pilih satu jawaban pada setiap baris.",
      "required": true,
      "typeSettings": {
        "matrix": {
          "rows": [
            "Dukungan terhadap proses belajar",
            "Komunikasi sekolah dengan siswa/orang tua",
            "Ketersediaan fasilitas belajar",
            "Kenyamanan dan rasa aman di lingkungan sekolah"
          ],
          "cols": [
            "Sangat kurang",
            "Kurang",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        }
      }
    },
    {
      "questionId": "m10-07-q05",
      "type": "checkbox",
      "title": "Informasi apa yang ingin lebih sering disampaikan sekolah?",
      "description": "Pilih semua yang sesuai.",
      "required": false,
      "typeSettings": {
        "checkbox": {
          "options": [
            "Agenda dan kalender akademik",
            "Perkembangan pembelajaran",
            "Kegiatan siswa",
            "Layanan konseling/dukungan",
            "Perubahan kebijakan",
            "Informasi fasilitas",
            "Lainnya"
          ]
        }
      }
    },
    {
      "questionId": "m10-07-q06",
      "type": "scale",
      "title": "Seberapa mudah memperoleh bantuan saat ada pertanyaan atau kendala?",
      "description": "Nilai akses terhadap kanal bantuan sekolah.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat sulit",
            "2 · Sulit",
            "3 · Cukup mudah",
            "4 · Mudah",
            "5 · Sangat mudah"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat sulit",
          "maxLabel": "Sangat mudah"
        }
      }
    },
    {
      "questionId": "m10-07-q07",
      "type": "stars",
      "title": "Bagaimana penilaian Anda terhadap layanan sekolah secara keseluruhan?",
      "description": "Penilaian umum berdasarkan pengalaman yang relevan.",
      "required": true,
      "typeSettings": {
        "stars": {
          "count": 5
        }
      }
    },
    {
      "questionId": "m10-07-q08",
      "type": "input",
      "title": "Apa satu saran yang paling penting untuk meningkatkan layanan sekolah?",
      "description": "Jangan menyebut nama siswa, guru, atau informasi pribadi.",
      "required": false,
      "typeSettings": {
        "input": {
          "inputType": "text",
          "placeholder": "Tulis saran secara singkat",
          "min": "",
          "max": ""
        }
      }
    }
  ],
  "publication": {
    "latestPublishedVersionId": "",
    "latestPublishedAt": ""
  },
  "openGraph": {
    "title": "Kepuasan terhadap Layanan Sekolah",
    "description": "Survei contoh pengalaman pendidikan.",
    "image": ""
  }
}
$m10_config_07$::jsonb, 'Versi pertama Master M10-DIK-07 (Batch Master Survei 10).', '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('c42529e4-3628-5972-ba64-36220a06781b'::uuid, 'b1f5f840-c9f5-5879-9e51-b51434e9e69a'::uuid, 1, $m10_config_08$
{
  "schemaVersion": 2,
  "surveyId": "m10-organisasi-v1",
  "slug": "",
  "survey": {
    "category": "organization",
    "title": "Kebutuhan dan Kepuasan Anggota Organisasi",
    "description": "Tujuan: mengidentifikasi manfaat keanggotaan, kualitas komunikasi dan layanan, partisipasi, serta prioritas pengembangan organisasi.",
    "surveyInfo": "Sasaran: anggota aktif atau anggota yang pernah berinteraksi dengan organisasi dalam 12 bulan terakhir. Partisipasi sukarela. Hindari nama, nomor keanggotaan, atau informasi yang dapat mengidentifikasi anggota lain.",
    "criteria": [
      "Anggota atau pernah berinteraksi dengan organisasi dalam 12 bulan terakhir.",
      "Dapat menilai layanan atau kegiatan yang pernah diikuti."
    ],
    "consent": "Saya memahami bahwa survei digunakan untuk evaluasi organisasi dan bersedia berpartisipasi secara sukarela."
  },
  "organizer": {
    "name": "Tim Pengembangan Organisasi (Contoh)",
    "category": "Evaluasi layanan dan kebutuhan anggota",
    "responsible": {
      "name": "Koordinator Organisasi (Contoh)",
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
      "questionId": "m10-08-q01",
      "type": "select",
      "title": "Jenis keanggotaan yang paling sesuai dengan Anda?",
      "description": "Pilih kategori umum; jangan memasukkan nomor anggota.",
      "required": true,
      "typeSettings": {
        "select": {
          "options": [
            "Anggota individu",
            "Perwakilan lembaga",
            "Relawan",
            "Pengurus",
            "Lainnya"
          ]
        }
      }
    },
    {
      "questionId": "m10-08-q02",
      "type": "radio",
      "title": "Seberapa sering Anda mengikuti kegiatan organisasi dalam 12 bulan terakhir?",
      "description": "Pilih perkiraan.",
      "required": true,
      "typeSettings": {
        "radio": {
          "options": [
            "Tidak pernah",
            "1–2 kali",
            "3–5 kali",
            "Lebih dari 5 kali"
          ]
        }
      }
    },
    {
      "questionId": "m10-08-q03",
      "type": "checkbox",
      "title": "Kanal komunikasi organisasi apa yang Anda gunakan?",
      "description": "Pilih semua kanal yang relevan.",
      "required": false,
      "typeSettings": {
        "checkbox": {
          "options": [
            "Email",
            "Situs atau portal",
            "Grup pesan",
            "Pertemuan langsung",
            "Media sosial",
            "Kontak sekretariat",
            "Lainnya"
          ]
        }
      }
    },
    {
      "questionId": "m10-08-q04",
      "type": "scale",
      "title": "Seberapa bermanfaat keanggotaan bagi kebutuhan profesional atau komunitas Anda?",
      "description": "Nilai manfaat yang benar-benar Anda rasakan.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat tidak bermanfaat",
            "2 · Tidak bermanfaat",
            "3 · Cukup bermanfaat",
            "4 · Bermanfaat",
            "5 · Sangat bermanfaat"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat tidak bermanfaat",
          "maxLabel": "Sangat bermanfaat"
        }
      }
    },
    {
      "questionId": "m10-08-q05",
      "type": "matrix",
      "title": "Bagaimana penilaian Anda terhadap layanan organisasi?",
      "description": "Nilai hanya layanan yang pernah Anda gunakan.",
      "required": true,
      "typeSettings": {
        "matrix": {
          "rows": [
            "Kejelasan informasi untuk anggota",
            "Kemudahan menghubungi pengelola",
            "Mutu kegiatan dan jejaring",
            "Tindak lanjut atas masukan anggota"
          ],
          "cols": [
            "Sangat buruk",
            "Buruk",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        }
      }
    },
    {
      "questionId": "m10-08-q06",
      "type": "ranking",
      "title": "Urutkan prioritas pengembangan yang paling penting bagi anggota.",
      "description": "Letakkan kebutuhan terpenting pada urutan pertama.",
      "required": true,
      "typeSettings": {
        "ranking": {
          "options": [
            "Pelatihan dan pengembangan kapasitas",
            "Informasi dan advokasi",
            "Jejaring dan kolaborasi",
            "Layanan administrasi anggota",
            "Kegiatan komunitas"
          ]
        }
      }
    },
    {
      "questionId": "m10-08-q07",
      "type": "toggle",
      "title": "Apakah Anda berminat terlibat dalam kegiatan organisasi mendatang?",
      "description": "Pilih ya bila bersedia menerima informasi kegiatan; pastikan pengelola menyediakan kanal persetujuan kontak terpisah.",
      "required": false,
      "typeSettings": {
        "toggle": {
          "label": "Ya, saya berminat"
        }
      }
    },
    {
      "questionId": "m10-08-q08",
      "type": "input",
      "title": "Apa satu perubahan yang akan membuat organisasi lebih bermanfaat bagi anggota?",
      "description": "Jangan tulis identitas atau informasi pribadi pihak lain.",
      "required": false,
      "typeSettings": {
        "input": {
          "inputType": "text",
          "placeholder": "Tulis masukan singkat",
          "min": "",
          "max": ""
        }
      }
    }
  ],
  "publication": {
    "latestPublishedVersionId": "",
    "latestPublishedAt": ""
  },
  "openGraph": {
    "title": "Kebutuhan dan Kepuasan Anggota Organisasi",
    "description": "Survei contoh untuk pengembangan organisasi.",
    "image": ""
  }
}
$m10_config_08$::jsonb, 'Versi pertama Master M10-ORG-08 (Batch Master Survei 10).', '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('7273db38-9510-533e-a871-96a888e1acba'::uuid, 'aa98e9f5-1d1e-5e77-94f7-197188079ffe'::uuid, 1, $m10_config_09$
{
  "schemaVersion": 2,
  "surveyId": "m10-pemberdayaan-v1",
  "slug": "",
  "survey": {
    "category": "organization",
    "title": "Pemetaan Kebutuhan dan Potensi Masyarakat",
    "description": "Tujuan: memetakan prioritas kebutuhan, akses layanan, aset lokal, dan peluang partisipasi sebagai dasar perencanaan program pemberdayaan.",
    "surveyInfo": "Sasaran: warga dewasa atau perwakilan yang memahami kebutuhan komunitas. Pengisian sukarela. Jangan menuliskan nama, alamat rumah lengkap, nomor identitas, kondisi kesehatan, status hukum, atau informasi sensitif. Hindari pertanyaan yang dapat menimbulkan risiko bagi responden; laporkan temuan secara agregat.",
    "criteria": [
      "Berdomisili atau aktif berkontribusi di komunitas yang menjadi cakupan pemetaan.",
      "Berusia dewasa atau memiliki persetujuan yang sesuai untuk berpartisipasi."
    ],
    "consent": "Saya memahami tujuan pemetaan dan bersedia berpartisipasi secara sukarela. Saya dapat melewati pertanyaan opsional yang tidak nyaman dijawab."
  },
  "organizer": {
    "name": "Tim Pemberdayaan Masyarakat (Contoh)",
    "category": "Pemetaan kebutuhan dan potensi komunitas",
    "responsible": {
      "name": "Koordinator Program (Contoh)",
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
      "questionId": "m10-09-q01",
      "type": "yesno",
      "title": "Apakah Anda tinggal atau aktif berkegiatan di komunitas yang sedang dipetakan?",
      "description": "Pertanyaan penyaring; jangan masukkan alamat spesifik.",
      "required": true,
      "typeSettings": {
        "yesno": {
          "options": [
            "Ya",
            "Tidak"
          ]
        }
      }
    },
    {
      "questionId": "m10-09-q02",
      "type": "radio",
      "title": "Peran apa yang paling menggambarkan keterlibatan Anda di komunitas?",
      "description": "Pilih kategori umum, bukan nama kelompok tertentu.",
      "required": true,
      "typeSettings": {
        "radio": {
          "options": [
            "Warga/anggota komunitas",
            "Relawan",
            "Pelaku usaha lokal",
            "Penggerak atau pengelola kegiatan",
            "Lainnya",
            "Memilih tidak menjawab"
          ]
        }
      }
    },
    {
      "questionId": "m10-09-q03",
      "type": "checkbox",
      "title": "Bidang kebutuhan apa yang paling perlu mendapat perhatian?",
      "description": "Pilih hingga beberapa prioritas; sesuaikan daftar dengan konteks lokal.",
      "required": true,
      "typeSettings": {
        "checkbox": {
          "options": [
            "Pendidikan dan keterampilan",
            "Kesempatan kerja/usaha",
            "Akses layanan dasar",
            "Lingkungan dan kebersihan",
            "Transportasi dan aksesibilitas",
            "Ruang kegiatan bersama",
            "Informasi dan literasi digital",
            "Lainnya"
          ]
        }
      }
    },
    {
      "questionId": "m10-09-q04",
      "type": "checkbox",
      "title": "Potensi atau aset apa yang sudah dimiliki komunitas?",
      "description": "Pilih aset yang dapat dikembangkan bersama.",
      "required": false,
      "typeSettings": {
        "checkbox": {
          "options": [
            "Keterampilan warga",
            "Kelompok atau jejaring lokal",
            "Usaha dan produk lokal",
            "Ruang atau fasilitas bersama",
            "Pengetahuan budaya/lokal",
            "Dukungan relawan",
            "Belum mengetahui",
            "Lainnya"
          ]
        }
      }
    },
    {
      "questionId": "m10-09-q05",
      "type": "scale",
      "title": "Seberapa mudah warga memperoleh informasi tentang layanan atau program yang tersedia?",
      "description": "Nilai akses informasi secara umum.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat sulit",
            "2 · Sulit",
            "3 · Cukup mudah",
            "4 · Mudah",
            "5 · Sangat mudah"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat sulit",
          "maxLabel": "Sangat mudah"
        }
      }
    },
    {
      "questionId": "m10-09-q06",
      "type": "select",
      "title": "Bentuk dukungan apa yang paling dibutuhkan untuk mengembangkan potensi lokal?",
      "description": "Pilih satu kebutuhan utama.",
      "required": true,
      "typeSettings": {
        "select": {
          "options": [
            "Pelatihan dan pendampingan",
            "Akses informasi",
            "Sarana atau ruang kegiatan",
            "Jejaring dan kemitraan",
            "Akses pasar atau pembiayaan",
            "Lainnya"
          ]
        }
      }
    },
    {
      "questionId": "m10-09-q07",
      "type": "ranking",
      "title": "Urutkan bidang program yang sebaiknya dimulai lebih dahulu.",
      "description": "Letakkan prioritas paling mendesak di urutan pertama.",
      "required": true,
      "typeSettings": {
        "ranking": {
          "options": [
            "Peningkatan keterampilan",
            "Penguatan usaha/potensi lokal",
            "Perbaikan akses layanan",
            "Pengelolaan lingkungan",
            "Penguatan partisipasi warga"
          ]
        }
      }
    },
    {
      "questionId": "m10-09-q08",
      "type": "input",
      "title": "Apa usulan program yang paling realistis dan bermanfaat bagi komunitas?",
      "description": "Jangan menuliskan nama, alamat, atau rincian sensitif warga.",
      "required": false,
      "typeSettings": {
        "input": {
          "inputType": "text",
          "placeholder": "Tulis usulan secara singkat",
          "min": "",
          "max": ""
        }
      }
    }
  ],
  "publication": {
    "latestPublishedVersionId": "",
    "latestPublishedAt": ""
  },
  "openGraph": {
    "title": "Pemetaan Kebutuhan dan Potensi Masyarakat",
    "description": "Survei contoh untuk perencanaan pemberdayaan komunitas.",
    "image": ""
  }
}
$m10_config_09$::jsonb, 'Versi pertama Master M10-MAS-09 (Batch Master Survei 10).', '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid),
  ('a2b8a2f1-4552-5ea1-b940-34fd95621e1e'::uuid, '39f6c2cc-53da-53cc-a251-ae2891372d2a'::uuid, 1, $m10_config_10$
{
  "schemaVersion": 2,
  "surveyId": "m10-pariwisata-v1",
  "slug": "",
  "survey": {
    "category": "business",
    "title": "Pengalaman dan Kepuasan Wisatawan atau Peserta Event",
    "description": "Tujuan: menilai akses, informasi, fasilitas, layanan, nilai pengalaman, dan kemungkinan kunjungan atau partisipasi kembali.",
    "surveyInfo": "Sasaran: wisatawan, tamu, atau peserta yang telah menyelesaikan kunjungan/event. Pengisian sukarela. Jangan menyertakan nomor tiket, data pembayaran, atau identitas pribadi. Jika jawaban digunakan untuk promosi lanjutan, mintalah persetujuan kontak melalui proses terpisah.",
    "criteria": [
      "Pernah mengunjungi destinasi, menginap, atau mengikuti event yang dievaluasi.",
      "Mengisi setelah pengalaman kunjungan atau acara selesai."
    ],
    "consent": "Saya memahami tujuan evaluasi pengalaman dan bersedia memberikan umpan balik secara sukarela."
  },
  "organizer": {
    "name": "Tim Pengalaman Pengunjung (Contoh)",
    "category": "Evaluasi pariwisata, event, dan layanan tamu",
    "responsible": {
      "name": "Koordinator Pengalaman (Contoh)",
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
      "questionId": "m10-10-q01",
      "type": "select",
      "title": "Pengalaman apa yang Anda evaluasi?",
      "description": "Pilih kategori umum; jangan masukkan nomor tiket atau reservasi.",
      "required": true,
      "typeSettings": {
        "select": {
          "options": [
            "Destinasi wisata",
            "Hotel/penginapan",
            "Restoran",
            "Konser/pertunjukan",
            "Pameran/konferensi",
            "Event olahraga",
            "Lainnya"
          ]
        }
      }
    },
    {
      "questionId": "m10-10-q02",
      "type": "datetimeupload",
      "title": "Kapan kunjungan atau event berlangsung?",
      "description": "Tanggal bersifat opsional. Tidak perlu mengunggah tiket atau dokumen identitas.",
      "required": false,
      "typeSettings": {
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
      "questionId": "m10-10-q03",
      "type": "radio",
      "title": "Apa tujuan utama kunjungan atau partisipasi Anda?",
      "description": "Pilih satu tujuan utama.",
      "required": true,
      "typeSettings": {
        "radio": {
          "options": [
            "Liburan/rekreasi",
            "Menghadiri acara",
            "Pekerjaan atau bisnis",
            "Mengunjungi keluarga/teman",
            "Pendidikan atau budaya",
            "Lainnya"
          ]
        }
      }
    },
    {
      "questionId": "m10-10-q04",
      "type": "scale",
      "title": "Seberapa mudah memperoleh informasi dan menemukan akses ke lokasi?",
      "description": "Nilai informasi sebelum dan selama kunjungan.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat sulit",
            "2 · Sulit",
            "3 · Cukup mudah",
            "4 · Mudah",
            "5 · Sangat mudah"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat sulit",
          "maxLabel": "Sangat mudah"
        }
      }
    },
    {
      "questionId": "m10-10-q05",
      "type": "matrix",
      "title": "Bagaimana penilaian Anda terhadap aspek pengalaman berikut?",
      "description": "Nilai aspek yang Anda alami.",
      "required": true,
      "typeSettings": {
        "matrix": {
          "rows": [
            "Keramahan dan kesiapan petugas",
            "Kebersihan area",
            "Kenyamanan dan fasilitas",
            "Kesesuaian informasi dengan kondisi nyata"
          ],
          "cols": [
            "Sangat buruk",
            "Buruk",
            "Cukup",
            "Baik",
            "Sangat baik"
          ]
        }
      }
    },
    {
      "questionId": "m10-10-q06",
      "type": "stars",
      "title": "Seberapa puas Anda secara keseluruhan dengan pengalaman ini?",
      "description": "Penilaian umum terhadap kunjungan atau acara.",
      "required": true,
      "typeSettings": {
        "stars": {
          "count": 5
        }
      }
    },
    {
      "questionId": "m10-10-q07",
      "type": "scale",
      "title": "Seberapa sepadan pengalaman yang Anda terima dengan biaya dan waktu yang dikeluarkan?",
      "description": "Pertimbangkan nilai pengalaman secara keseluruhan.",
      "required": true,
      "typeSettings": {
        "scale": {
          "options": [
            "1 · Sangat tidak sepadan",
            "2 · Tidak sepadan",
            "3 · Cukup sepadan",
            "4 · Sepadan",
            "5 · Sangat sepadan"
          ],
          "min": 1,
          "max": 5,
          "minLabel": "Sangat tidak sepadan",
          "maxLabel": "Sangat sepadan"
        }
      }
    },
    {
      "questionId": "m10-10-q08",
      "type": "toggle",
      "title": "Apakah Anda berminat berkunjung atau mengikuti kegiatan serupa kembali?",
      "description": "Jawab berdasarkan kemungkinan Anda sendiri.",
      "required": true,
      "typeSettings": {
        "toggle": {
          "label": "Ya, saya berminat kembali"
        }
      }
    },
    {
      "questionId": "m10-10-q09",
      "type": "choice_ae",
      "title": "Apa yang paling menentukan rekomendasi Anda kepada orang lain?",
      "description": "Pilih faktor utama.",
      "required": true,
      "typeSettings": {
        "choice_ae": {
          "options": [
            "A · Mutu atraksi atau isi acara",
            "B · Pelayanan petugas",
            "C · Kemudahan akses",
            "D · Fasilitas dan kebersihan",
            "E · Nilai terhadap biaya"
          ]
        }
      }
    },
    {
      "questionId": "m10-10-q10",
      "type": "input",
      "title": "Apa saran utama untuk meningkatkan pengalaman pengunjung?",
      "description": "Terima kasih telah berbagi; jangan tuliskan nomor tiket atau identitas.",
      "required": false,
      "typeSettings": {
        "input": {
          "inputType": "text",
          "placeholder": "Tulis saran singkat",
          "min": "",
          "max": ""
        }
      }
    }
  ],
  "publication": {
    "latestPublishedVersionId": "",
    "latestPublishedAt": ""
  },
  "openGraph": {
    "title": "Pengalaman dan Kepuasan Pengunjung",
    "description": "Survei contoh evaluasi wisata dan event.",
    "image": ""
  }
}
$m10_config_10$::jsonb, 'Versi pertama Master M10-PAR-10 (Batch Master Survei 10).', '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid);

DO $link_versions$
DECLARE
  v_updated integer;
BEGIN
  UPDATE survei.master_templates AS master
  SET current_version_id = versions.version_id,
      updated_by = '7282f8d4-fa76-468c-8d9d-1707b9c8b6fd'::uuid,
      updated_at = now()
  FROM (VALUES
      ('0f274beb-9e0c-5934-acbc-e3fb6400a12e'::uuid, '645ddafc-8cbb-5558-b1f8-4b714a5315c1'::uuid),
      ('f729c415-3457-5768-9d58-5289b2c6975d'::uuid, 'cb0903af-b5d9-5b6a-b799-b8e063bfb564'::uuid),
      ('3015254a-1b18-5fe6-86b1-3209b528fd7e'::uuid, '82eba357-085a-5c07-b747-5c17e01409e7'::uuid),
      ('bb50fa34-bc5e-535a-9a45-d3c47f6d09f2'::uuid, 'c3acee04-3ffa-50c8-bcae-7048737188b8'::uuid),
      ('cbe3895d-0228-54e3-ad5e-3299ba1918a9'::uuid, '347fa441-03e1-5dd1-a50e-035e3bb77e23'::uuid),
      ('009ebaf2-4995-5214-9e20-13c463e1ad10'::uuid, 'e903d924-4766-56e0-b74f-6002a46facd1'::uuid),
      ('082a69ab-2e37-5068-bae1-2bdc17e4a169'::uuid, 'd7c48c2d-4a3b-5eaa-942c-cab9a84f5796'::uuid),
      ('b1f5f840-c9f5-5879-9e51-b51434e9e69a'::uuid, 'c42529e4-3628-5972-ba64-36220a06781b'::uuid),
      ('aa98e9f5-1d1e-5e77-94f7-197188079ffe'::uuid, '7273db38-9510-533e-a871-96a888e1acba'::uuid),
      ('39f6c2cc-53da-53cc-a251-ae2891372d2a'::uuid, 'a2b8a2f1-4552-5ea1-b940-34fd95621e1e'::uuid)
  ) AS versions(template_id, version_id)
  WHERE master.id = versions.template_id
    AND master.status = 'draft'
    AND master.current_version_id IS NULL;
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_updated <> 10 THEN
    RAISE EXCEPTION 'Batch dibatalkan; hanya % dari 10 Master yang berhasil dihubungkan.', v_updated;
  END IF;
END
$link_versions$;

DO $validate_batch$
DECLARE
  v_total_questions integer;
  v_unique_questions integer;
BEGIN
  IF EXISTS (
    WITH expected(code, template_id, version_id, question_count) AS (
      VALUES
      ('M10-AKA-01', '0f274beb-9e0c-5934-acbc-e3fb6400a12e'::uuid, '645ddafc-8cbb-5558-b1f8-4b714a5315c1'::uuid, 8),
      ('M10-PEM-02', 'f729c415-3457-5768-9d58-5289b2c6975d'::uuid, 'cb0903af-b5d9-5b6a-b799-b8e063bfb564'::uuid, 8),
      ('M10-BIS-03', '3015254a-1b18-5fe6-86b1-3209b528fd7e'::uuid, '82eba357-085a-5c07-b747-5c17e01409e7'::uuid, 9),
      ('M10-KES-04', 'bb50fa34-bc5e-535a-9a45-d3c47f6d09f2'::uuid, 'c3acee04-3ffa-50c8-bcae-7048737188b8'::uuid, 8),
      ('M10-SDM-05', 'cbe3895d-0228-54e3-ad5e-3299ba1918a9'::uuid, '347fa441-03e1-5dd1-a50e-035e3bb77e23'::uuid, 8),
      ('M10-RIS-06', '009ebaf2-4995-5214-9e20-13c463e1ad10'::uuid, 'e903d924-4766-56e0-b74f-6002a46facd1'::uuid, 9),
      ('M10-DIK-07', '082a69ab-2e37-5068-bae1-2bdc17e4a169'::uuid, 'd7c48c2d-4a3b-5eaa-942c-cab9a84f5796'::uuid, 8),
      ('M10-ORG-08', 'b1f5f840-c9f5-5879-9e51-b51434e9e69a'::uuid, 'c42529e4-3628-5972-ba64-36220a06781b'::uuid, 8),
      ('M10-MAS-09', 'aa98e9f5-1d1e-5e77-94f7-197188079ffe'::uuid, '7273db38-9510-533e-a871-96a888e1acba'::uuid, 8),
      ('M10-PAR-10', '39f6c2cc-53da-53cc-a251-ae2891372d2a'::uuid, 'a2b8a2f1-4552-5ea1-b940-34fd95621e1e'::uuid, 10)
    )
    SELECT 1
    FROM expected
    LEFT JOIN survei.master_templates AS master ON master.code = expected.code
    LEFT JOIN survei.master_template_versions AS version
      ON version.id = master.current_version_id AND version.template_id = master.id
    WHERE master.id IS NULL
       OR master.id <> expected.template_id
       OR master.status <> 'draft'
       OR master.current_version_id <> expected.version_id
       OR version.id IS NULL
       OR version.version_number <> 1
       OR version.config->>'schemaVersion' <> '2'
       OR jsonb_typeof(version.config->'questions') <> 'array'
       OR jsonb_array_length(version.config->'questions') <> expected.question_count
  ) THEN
    RAISE EXCEPTION 'Batch dibatalkan; metadata, versi aktif, status, schemaVersion, atau jumlah pertanyaan tidak sesuai.';
  END IF;

  SELECT count(*), count(DISTINCT item.question->>'questionId')
    INTO v_total_questions, v_unique_questions
  FROM survei.master_templates AS master
  JOIN survei.master_template_versions AS version
    ON version.id = master.current_version_id AND version.template_id = master.id
  CROSS JOIN LATERAL jsonb_array_elements(version.config->'questions') AS item(question)
  WHERE master.id IN ('0f274beb-9e0c-5934-acbc-e3fb6400a12e'::uuid,
      'f729c415-3457-5768-9d58-5289b2c6975d'::uuid,
      '3015254a-1b18-5fe6-86b1-3209b528fd7e'::uuid,
      'bb50fa34-bc5e-535a-9a45-d3c47f6d09f2'::uuid,
      'cbe3895d-0228-54e3-ad5e-3299ba1918a9'::uuid,
      '009ebaf2-4995-5214-9e20-13c463e1ad10'::uuid,
      '082a69ab-2e37-5068-bae1-2bdc17e4a169'::uuid,
      'b1f5f840-c9f5-5879-9e51-b51434e9e69a'::uuid,
      'aa98e9f5-1d1e-5e77-94f7-197188079ffe'::uuid,
      '39f6c2cc-53da-53cc-a251-ae2891372d2a'::uuid);
  IF v_total_questions <> v_unique_questions THEN
    RAISE EXCEPTION 'Batch dibatalkan; ditemukan questionId kosong atau duplikat (% total, % unik).',
      v_total_questions, v_unique_questions;
  END IF;
END
$validate_batch$;

COMMIT;
