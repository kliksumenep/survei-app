# Checklist Integrasi Demo Report ke Workspace Produksi

## Sumber data nyata
- [x] Ambil survei aktif melalui `OnlineApi.getSurveyWorkspace`.
- [x] Gunakan hanya `latestPublishedVersionId` dan snapshot yang cocok.
- [x] Ambil respons melalui `OnlineApi.listAllResponses`.
- [x] Jangan memuat modul data sintetis demo ke workspace produksi.
- [x] Tampilkan status "belum dipublikasikan" atau "belum ada respons" jika data belum cukup.

## Ringkasan respons dan profil
- [x] Tampilkan jumlah respons versi aktif.
- [x] Batasi respons lintas versi agar tidak dicampur.
- [ ] Tampilkan profil hanya jika data profil tersedia pada respons produksi.
- [ ] Jangan menghasilkan profil sintetis.

## Statistik dan distribusi
- [x] Hitung distribusi dari jawaban respons produksi.
- [ ] Hitung persentase berdasarkan respons valid.
- [ ] Hitung statistik deskriptif hanya untuk nilai numerik yang valid.
- [ ] Jangan menghitung ulang atau mengubah angka setelah desain dipilih.

## Grafik dan tabel
- [x] Tabel distribusi menggunakan satu model dokumen.
- [ ] Grafik menggunakan array distribusi yang sama.
- [ ] Hindari grafik atau tabel palsu saat jawaban tidak tersedia.

## Analisis dan interpretasi
- [ ] Ringkasan berbasis angka berasal dari nilai tertinggi yang benar-benar terhitung.
- [ ] Tabulasi silang belum tersedia sampai data profil lapangan tersedia.
- [ ] Interpretasi AI tidak disimulasikan sebagai hasil nyata.

## Kesimpulan dan rekomendasi
- [x] Kesimpulan hanya menggunakan temuan terhitung.
- [x] Status rekomendasi "belum dikonfigurasi" bila tidak ada rekomendasi yang disahkan.
- [ ] Jangan membuat rekomendasi buatan.

## Pembahasan dan keterbatasan
- [ ] Cantumkan versi aktif dan jumlah respons.
- [ ] Catat respons lintas versi sebagai keterbatasan.
- [ ] Cantumkan disclaimer data respons nyata.

## Lampiran
- [x] Lampiran membaca Master/snapshot aktif.
- [x] Lampiran memuat daftar pertanyaan dan tipe yang tersedia.
- [x] Lampiran mengikuti pengaturan Report Designer.

## Report Designer
- [x] Identitas institusi, penyusun, alamat, website, dan kontak.
- [x] Logo PNG/JPEG/SVG yang aman.
- [x] Warna utama dan aksen.
- [ ] Header, footer, nomor halaman, dan kerahasiaan.
- [ ] Template disimpan lokal untuk demo workspace.

## Preview
- [x] Preview menggunakan satu `report` model yang sama dengan export.
- [x] Status memuat, kosong, atau error ditampilkan eksplisit.
- [x] Desain tidak mengubah angka.

## PDF
- [ ] PDF menggunakan versi aktif dan respons aktif.
- [ ] Cover, metodologi, hasil, kesimpulan, rekomendasi, keterbatasan, dan lampiran.
- [ ] Header/footer/nomor halaman mengikuti desain.
- [ ] Disclaimer produksi selalu ada.

## XLSX
- [ ] Ringkasan.
- [ ] Distribusi jawaban.
- [ ] Statistik.
- [ ] Profil bila data tersedia.
- [ ] Data respons.

## CSV
- [ ] Header jelas.
- [ ] BOM UTF-8.
- [ ] Karakter Indonesia.
- [ ] ID respons, waktu, versi, jawaban, dan disclaimer.

## JSON
- [ ] Model dokumen lengkap.
- [ ] Konfigurasi desain aktif.
- [ ] Status dan sumber data produksi.

## Konsistensi preview/export
- [x] Preview dan export memakai objek report yang sama.
- [ ] Desain hanya mengubah tampilan dan identitas.
- [ ] Angka tidak dihitung ulang saat export.

## Isolasi demo dan produksi
- [ ] Dataset sintetis hanya digunakan oleh halaman demo.
- [x] Workspace produksi hanya memanggil API/`responses` nyata.
- [x] Tidak ada fallback respons sintetis ketika respons produksi kosong.

## Responsif
- [ ] Desktop 1366 × 768.
- [ ] Tablet 768 × 1024.
- [ ] Mobile 390 × 844.
- [ ] Tidak ada overflow dokumen.

## Pengujian integrasi
- [ ] Belum dipublikasikan.
- [ ] Belum ada respons.
- [ ] Respons satu versi aktif.
- [ ] Respons lintas versi tidak dicampur.
- [ ] Peran tanpa akses respons ditolak.
- [ ] Regresi Builder, Publikasi, dan Respons.

## Persistence Report Designer
- [x] Desain lokal disimpan terpisah untuk setiap project/survey ID.
- [x] Desain proyek dimuat kembali saat tab Laporan dibuka.
- [x] Perubahan desain ditandai `Belum disimpan` sebelum disimpan.
- [x] Penyimpanan lokal ditandai `Tersimpan lokal`; tidak diklaim sebagai penyimpanan online.
- [x] Reset atau hapus desain proyek hanya melalui konfirmasi.
- [x] Desain proyek tidak tercampur dengan proyek lain.
- [ ] Penyimpanan online lintas perangkat belum tersedia karena schema/RLS belum memiliki tabel report desain.
- [ ] Tidak ada tabel `report_designs` atau API persistence online pada schema Supabase saat ini.
- [ ] Pengujian lintas sesi/perangkat memerlukan mekanisme server yang disetujui.

### Kebutuhan online yang perlu disetujui
- Tambahkan tabel desain laporan yang terikat `survey_id`.
- Tambahkan `organization_id`, `updated_by`, dan timestamp pembaruan.
- Tambahkan constraint satu desain aktif per proyek atau riwayat desain jika diperlukan.
- Tambahkan RLS hanya untuk owner/admin/editor sesuai kebijakan workspace.
- Tambahkan API PostgREST/RPC minimal untuk load/save/reset.
- Jangan menyimpan desain sebagai perubahan `draft_config` survei atau snapshot publikasi.
