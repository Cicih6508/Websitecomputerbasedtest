# CBT-AI - Kelompok Cicih dan Fitri

## Deskripsi
Aplikasi Computer Based Test berbasis web untuk ujian pilihan ganda dan esai.
Dipakai oleh tiga peran: mahasiswa, dosen, dan admin keuangan.

## Fitur Utama
- Portal dengan tiga pintu masuk, halaman login berbeda tiap peran, lalu layar loading
- Tombol aksi melayang sebagai jalan pintas
- Menu utama bernomor per peran, mengikuti flowchart
- F1: setiap dosen login dan menyusun soal PG/esai miliknya sendiri (dengan bobot), serta membuat dan menutup token ujian
- F2: penilaian otomatis PG, koreksi esai oleh dosen, nilai akhir, predikat, status MENUNGGU KOREKSI / FINAL, statistik kelas
- F3: mahasiswa baru bisa ujian setelah pembayaran (simulasi) diverifikasi admin

Rumus: nilai akhir = (poin PG + poin esai) / total bobot x 100.
Predikat: >= 85 Sangat Baik, >= 70 Baik, >= 60 Cukup, selain itu Perlu Perbaikan.

## Persyaratan Sistem
- Peramban modern (Chrome, Edge, Firefox). Tanpa pustaka tambahan, tanpa server.

## Cara Menjalankan
Ekstrak ZIP terlebih dahulu, lalu buka `index.html` dengan klik dua kali.

## Akun Uji (fiktif)
- Dosen: D01 / 4821 dan D02 / 7390
- Admin keuangan: A01 / 9001
- Mahasiswa (NIM): 6725301045 (LUNAS), 6725301050 (BELUM), 6725301051 (MENUNGGU), 6725301052 (DITOLAK)
- Token ujian: DPUTS01 (D01), DPQUIZ2 (D02)

## Struktur Berkas
- `index.html`, `style.css`, `app.js` : aplikasi
- `fonts.css` : font Schibsted Grotesk dan Atkinson Hyperlegible Next (lisensi di `LISENSI_FONT.txt`)
- `data/` : data contoh (`akun_dosen.csv`, `akun_admin.csv`, `bank_soal.csv`, `ujian.csv`, `pembayaran.csv`, `jawaban_esai.csv`, `rekap_nilai.csv`)
- Saat dijalankan, data disimpan di localStorage peramban. Berkas pada `data/` hanya contoh struktur data dan tidak dibaca atau ditulis aplikasi.
- Untuk kembali ke data awal, hapus data situs (localStorage) pada peramban.

## Bantuan Tambahan
Dalam pengembangan program ini, saya menggunakan bantuan Claude AI untuk membantu memperbaiki kode pada bagian pengerjaan soal esai. Perubahan dilakukan pada struktur percabangan dan indentasi di dalam fungsi jalankan_sesi_ujian(), khususnya pada bagian penanganan jawaban esai.
Selain itu, dilakukan penyesuaian pada fungsi kerjakan_soal_esai() agar input kosong ketika peserta menekan Enter dapat diproses sebagai jawaban yang dilewati, bukan dianggap sebagai kesalahan. Perubahan tersebut bertujuan agar alur pengerjaan soal esai berjalan sesuai dengan kebutuhan program CBT.
Karena pada  buku panduan halaman Skenario Uji 4.6 terdapat point mengerjakan soal tanpa esai dan bantuan tersebut berguna agar soal esai dapat di skip tanpa mengubah panduan yang lain.
Claude AI juga digunakan untuk menyesuaikan alur aplikasi web dengan flowchart, memperbarui tampilan, memperbaiki bug, dan menguji fitur.

Tim Pengembang

## Catatan
Pembayaran hanya simulasi. Seluruh data dan PIN fiktif.

## Anggota Kelompok
Cicih Paramita    (6726600025) - Html - Css -Javascript
Fitri Khaerunnisa (6726600026) - Python - csv
Seluruh anggota bekerja sesuai dengan jobdesk tetapi saling membantu dikarenakan selama proses pembuatan seringkali ditemukan error dan berusaha agar website dapat berjalan maksimal.
