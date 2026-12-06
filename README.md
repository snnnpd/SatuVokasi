\<a id="top">\</a>

# SatuVokasi — Platform Layanan Informasi Akademik Sekolah Vokasi IPB University

SatuVokasi merupakan platform layanan informasi akademik berbasis **mobile web** yang dikembangkan untuk memenuhi kebutuhan informasi mahasiswa Sekolah Vokasi IPB University. Website ini mengintegrasikan berbagai informasi dan layanan akademik dalam satu platform digital yang dapat diakses melalui perangkat mobile maupun desktop.

SatuVokasi dilengkapi dengan **AI Chatbot** yang memanfaatkan kecerdasan buatan untuk membantu mahasiswa memperoleh informasi akademik melalui interaksi percakapan. Selain itu, tersedia Portal Informasi Akademik, direktori Frequently Asked Questions (FAQ), serta Mode Admin untuk pengelolaan dan pemeliharaan sistem.

Pengembangan SatuVokasi bertujuan untuk mempermudah akses informasi akademik, meningkatkan efektivitas pencarian informasi, serta mendukung pengelolaan informasi akademik secara terstruktur dan berkelanjutan.

---

## Daftar Isi

|                  Navigasi                 |                  Navigasi                 |                  Navigasi                  |                 Navigasi                |
| :---------------------------------------: | :---------------------------------------: | :----------------------------------------: | :-------------------------------------: |
|    [Sekilas Tentang](#sekilas-tentang)    |        [Fitur Utama](#fitur-utama)        |   [Teknologi](#teknologi-yang-digunakan)   | [Arsitektur Sistem](#arsitektur-sistem) |
| [AI Chatbot](#mekanisme-kerja-ai-chatbot) | [Panduan Penggunaan](#panduan-penggunaan) |          [Mode Admin](#mode-admin)         |   [Pengembangan](#pengembangan-sistem)  |
|    [Struktur Proyek](#struktur-proyek)    |         [Deployment](#deployment)         | [Pemeliharaan](#pemeliharaan-dan-keamanan) |         [Referensi](#referensi)         |

---

# Sekilas Tentang

[\<sup>^ kembali ke atas ^\</sup>](#top)

### Latar Belakang

Mahasiswa Sekolah Vokasi IPB University membutuhkan berbagai informasi terkait kegiatan akademik dan administrasi perkuliahan, seperti kalender akademik, registrasi, magang, tugas akhir, serta layanan administrasi lainnya.

Informasi tersebut sering kali tersebar pada berbagai platform dan dokumen sehingga membutuhkan waktu untuk menemukan informasi yang sesuai.

SatuVokasi dikembangkan sebagai solusi digital untuk mengintegrasikan berbagai sumber informasi akademik dan menyediakan fasilitas pencarian informasi berbasis kecerdasan buatan.

### Tujuan Pengembangan

1. **Integrasi Informasi Akademik:** Menghimpun berbagai informasi dan layanan akademik dalam satu platform.
2. **Kemudahan Akses Informasi:** Mempermudah mahasiswa dalam menemukan informasi akademik.
3. **Pemanfaatan Kecerdasan Buatan:** Menghadirkan AI Chatbot sebagai asisten informasi akademik.
4. **Efektivitas Layanan:** Mempercepat proses pencarian dan penyampaian informasi.
5. **Pengelolaan Informasi Berkelanjutan:** Memungkinkan administrator memperbarui dan mengevaluasi informasi secara berkala.

### Kelompok Pengguna

| Pengguna      | Deskripsi                                                                                                                 |
| :------------ | :------------------------------------------------------------------------------------------------------------------------ |
| Mahasiswa     | Mengakses informasi akademik, menggunakan AI Chatbot, menelusuri FAQ, dan mengakses layanan akademik.                     |
| Administrator | Mengelola Knowledge Base, memantau aktivitas sistem, mengevaluasi performa chatbot, dan memelihara infrastruktur website. |

### Informasi Website

| Keterangan              | Deskripsi                                                 |
| :---------------------- | :-------------------------------------------------------- |
| Nama Proyek             | SatuVokasi                                                |
| Jenis Aplikasi          | Mobile Web                                                |
| Institusi               | Sekolah Vokasi IPB University                             |
| Platform Backend        | Google Apps Script                                        |
| Database Knowledge Base | Supabase                                                  |
| AI Service              | Google Gemini API                                         |
| Repository              | [GitHub SatuVokasi](https://github.com/snnnpd/SatuVokasi) |

---

# Fitur Utama

[\<sup>^ kembali ke atas ^\</sup>](#top)

SatuVokasi menyediakan beberapa fitur utama untuk mendukung kebutuhan informasi akademik mahasiswa.

### 1. Portal Informasi Akademik

Menyediakan akses menuju berbagai informasi, dokumen, dan layanan akademik melalui tautan ke platform eksternal, seperti:

- SIMAK IPB
- RANIA SV
- FRIDA SV
- MONIKA SV

### 2. AI Chatbot

Asisten virtual berbasis kecerdasan buatan yang memungkinkan mahasiswa mengajukan pertanyaan seputar informasi akademik melalui percakapan.

Chatbot memanfaatkan Knowledge Base sebagai sumber pengetahuan untuk menghasilkan jawaban yang relevan dengan pertanyaan pengguna.

### 3. Frequently Asked Questions (FAQ)

Menyediakan kumpulan pertanyaan dan jawaban akademik yang dikelompokkan berdasarkan kategori sehingga mahasiswa dapat menemukan informasi secara mandiri.

### 4. Dashboard Admin

Halaman khusus administrator untuk memantau aktivitas dan performa sistem, mengelola informasi, serta mengevaluasi kualitas jawaban AI Chatbot.

### 5. Knowledge Base Management

Memungkinkan administrator menambahkan, memperbarui, dan menghapus informasi akademik yang digunakan sebagai sumber pengetahuan AI Chatbot.

### 6. Training History

Menyediakan riwayat pengelolaan dan pelatihan Knowledge Base untuk membantu administrator memantau perubahan informasi yang telah dilakukan.

---

# Teknologi yang Digunakan

[\<sup>^ kembali ke atas ^\</sup>](#top)

SatuVokasi dikembangkan menggunakan kombinasi teknologi web, layanan cloud, database, dan kecerdasan buatan.

| Teknologi          | Fungsi                                                            |
| :----------------- | :---------------------------------------------------------------- |
| HTML5              | Menyusun struktur antarmuka website.                              |
| CSS3               | Mengatur tampilan dan desain antarmuka.                           |
| JavaScript         | Mengelola interaksi pengguna dan logika frontend.                 |
| Google Apps Script | Menangani backend, pemrosesan data, dan integrasi layanan.        |
| Google Spreadsheet | Menyimpan data pendukung dan aktivitas sistem.                    |
| Google Drive       | Menyimpan dokumen dan materi pendukung.                           |
| Supabase           | Menyimpan Knowledge Base dan embedding untuk Semantic Search.     |
| PostgreSQL         | Menjadi basis data relasional pada Supabase.                      |
| pgvector           | Mendukung penyimpanan dan pencarian embedding berbasis vektor.    |
| Google Gemini API  | Mendukung pemahaman pertanyaan dan penyusunan jawaban AI Chatbot. |
| Git & GitHub       | Mengelola kode sumber dan version control proyek.                 |

---

# Arsitektur Sistem

[\<sup>^ kembali ke atas ^\</sup>](#top)

SatuVokasi menggunakan arsitektur berbasis layanan cloud dengan Google Apps Script sebagai backend utama yang menghubungkan antarmuka website dengan berbagai layanan penyimpanan dan kecerdasan buatan.

### Komponen Sistem

1. **Frontend:** Menyediakan antarmuka mobile dan desktop menggunakan HTML, CSS, serta JavaScript.
2. **Backend:** Menggunakan Google Apps Script untuk menangani permintaan pengguna dan pemrosesan data.
3. **Database:** Menggunakan Supabase sebagai penyimpanan utama Knowledge Base.
4. **Cloud Storage:** Memanfaatkan Google Spreadsheet dan Google Drive untuk menyimpan data pendukung serta dokumen.
5. **AI Service:** Mengintegrasikan Google Gemini API untuk mendukung pemrosesan bahasa alami dan penyusunan jawaban chatbot.

### Alur Komunikasi Sistem

Secara umum, komunikasi antarkomponen berlangsung melalui tahapan berikut:

1. Pengguna mengakses website melalui browser.
2. Frontend mengirimkan permintaan kepada backend Google Apps Script.
3. Backend memproses permintaan sesuai fungsi yang dipanggil.
4. Backend berkomunikasi dengan Supabase, Google Spreadsheet, Google Drive, atau Gemini API sesuai kebutuhan.
5. Hasil pemrosesan dikembalikan kepada frontend untuk ditampilkan kepada pengguna.

---

# Mekanisme Kerja AI Chatbot

[\<sup>^ kembali ke atas ^\</sup>](#top)

AI Chatbot SatuVokasi menggunakan pendekatan **Retrieval-Augmented Generation (RAG)** untuk membantu menghasilkan jawaban berdasarkan informasi yang tersedia dalam Knowledge Base.

Secara umum, mekanisme kerjanya terdiri atas beberapa tahapan:

### 1. Query Understanding

Pertanyaan pengguna diproses untuk memahami maksud dan konteks pertanyaan sebelum dilakukan pencarian informasi.

### 2. Semantic Search

Sistem melakukan pencarian informasi berdasarkan kemiripan makna pertanyaan menggunakan embedding dan PostgreSQL pgvector pada Supabase.

### 3. Retrieval Knowledge Base

Sistem mengambil sejumlah informasi yang paling relevan dari Knowledge Base berdasarkan hasil pencarian.

### 4. Context Preparation

Informasi yang ditemukan disiapkan sebagai konteks untuk membantu proses penyusunan jawaban.

### 5. Answer Generation

Google Gemini API digunakan untuk membantu menyusun jawaban berdasarkan konteks informasi yang telah diperoleh.

### 6. Response Delivery

Jawaban ditampilkan kepada pengguna melalui antarmuka AI Chatbot. Apabila informasi yang sesuai belum ditemukan, sistem dapat memberikan respons alternatif.

### Knowledge Base

Knowledge Base merupakan kumpulan informasi akademik terstruktur yang menjadi sumber pengetahuan AI Chatbot.

Dalam implementasinya, Knowledge Base disimpan pada tabel `knowledge_base` di Supabase dan dilengkapi dengan embedding untuk mendukung pencarian semantik.

---

# Panduan Penggunaan

[\<sup>^ kembali ke atas ^\</sup>](#top)

### Persyaratan Akses

Untuk menggunakan SatuVokasi, pengguna memerlukan:

- Smartphone, tablet, laptop, atau komputer.
- Koneksi internet.
- Web browser, seperti Google Chrome, Mozilla Firefox, atau Microsoft Edge.

### Mengakses Website

1. Buka aplikasi web browser.
2. Masukkan alamat website SatuVokasi.
3. Tunggu hingga halaman utama selesai dimuat.
4. Pilih layanan yang ingin digunakan.

### Navigasi Website

SatuVokasi menyediakan tiga halaman utama:

| Halaman | Fungsi                                                                            |
| :------ | :-------------------------------------------------------------------------------- |
| Beranda | Menampilkan informasi umum, portal layanan akademik, dan akses fitur website.     |
| Chatbot | Memungkinkan pengguna memperoleh informasi akademik melalui percakapan dengan AI. |
| FAQ     | Menyediakan kumpulan pertanyaan dan jawaban berdasarkan kategori informasi.       |

### Penggunaan AI Chatbot

1. Buka halaman Chatbot.
2. Masukkan pertanyaan pada kolom percakapan.
3. Kirim pertanyaan.
4. Tunggu hingga sistem memproses permintaan.
5. Baca jawaban yang diberikan.
6. Gunakan dokumen pendukung apabila tersedia.
7. Berikan penilaian terhadap jawaban untuk membantu evaluasi kualitas chatbot.

### Penggunaan FAQ

1. Buka halaman FAQ.
2. Pilih kategori informasi yang dibutuhkan.
3. Telusuri pertanyaan yang tersedia.
4. Pilih pertanyaan untuk membaca jawabannya.

---

# Mode Admin

[\<sup>^ kembali ke atas ^\</sup>](#top)

Mode Admin merupakan fasilitas khusus administrator untuk mengelola dan memantau sistem SatuVokasi.

### Dashboard Admin

Dashboard menyediakan informasi mengenai kondisi dan aktivitas sistem, antara lain:

- Total materi Knowledge Base.
- Unmatched Queries atau pertanyaan yang belum terjawab.
- Statistik penilaian jawaban chatbot.
- Distribusi kategori Knowledge Base.
- Grafik pemantauan sistem dan aktivitas pengelolaan.

### Knowledge Base Management

Administrator dapat melakukan beberapa aktivitas berikut:

1. Menambahkan informasi akademik baru.
2. Memperbarui materi yang telah tersimpan.
3. Menghapus informasi yang tidak relevan.
4. Mengelola kategori dan kata kunci.
5. Menambahkan dokumen atau tautan pendukung.
6. Menguji informasi melalui fitur AI Chatbot.

### Training History

Halaman Training History digunakan untuk melihat dan mengelola riwayat perubahan Knowledge Base.

Fitur yang tersedia meliputi:

- Melihat riwayat pelatihan.
- Mencari dan memfilter riwayat.
- Memperbarui materi yang telah tersimpan.
- Menghapus riwayat dan materi terkait.

### AI Chatbot Testing

Administrator dapat menguji respons AI Chatbot melalui Mode Admin untuk memastikan informasi yang baru ditambahkan telah tersedia dan menghasilkan jawaban yang sesuai.

---

# Pengembangan Sistem

[\<sup>^ kembali ke atas ^\</sup>](#top)

Pengembangan SatuVokasi dilakukan melalui Google Apps Script sebagai lingkungan pengembangan utama.

### Persyaratan Pengembangan

Beberapa kebutuhan yang perlu disiapkan:

- Akun Google dengan akses ke proyek Google Apps Script.
- Google Apps Script Editor.
- Akun GitHub untuk pengelolaan kode sumber.
- Proyek Supabase.
- Google Gemini API Key.
- Akses ke Google Spreadsheet dan Google Drive yang digunakan oleh sistem.

### Lingkungan Pengembangan

Google Apps Script berfungsi sebagai lingkungan backend sekaligus penghubung antara frontend dan berbagai layanan eksternal.

Komunikasi antara frontend dan backend dilakukan menggunakan mekanisme `google.script.run`, sedangkan pemanggilan komponen HTML dilakukan melalui fungsi template yang tersedia dalam proyek.

### Pengembangan Frontend

Pengembangan antarmuka dilakukan menggunakan:

- HTML untuk struktur halaman.
- CSS untuk pengaturan tampilan.
- JavaScript untuk interaksi dan pengelolaan antarmuka.

Perubahan frontend perlu memperhatikan konsistensi tampilan mobile dan desktop.

### Pengembangan Backend

Backend dikembangkan menggunakan Google Apps Script dengan pembagian fungsi berdasarkan modul.

Beberapa tanggung jawab backend meliputi:

- Pengelolaan permintaan pengguna.
- Autentikasi administrator.
- Pengolahan data Knowledge Base.
- Integrasi Supabase.
- Integrasi Gemini API.
- Pencatatan aktivitas dan riwayat sistem.

### Pengelolaan Database

Pengelolaan data dilakukan melalui beberapa layanan:

| Layanan            | Penggunaan                                           |
| :----------------- | :--------------------------------------------------- |
| Supabase           | Penyimpanan Knowledge Base dan embedding.            |
| Google Spreadsheet | Penyimpanan data pendukung dan pencatatan aktivitas. |
| Google Drive       | Penyimpanan dokumen pendukung.                       |

### Version Control

Git dan GitHub digunakan untuk mengelola perubahan kode sumber, menyimpan riwayat pengembangan, serta menjaga ketersediaan salinan proyek.

Repository resmi:

[https://github.com/snnnpd/SatuVokasi](https://github.com/snnnpd/SatuVokasi)

---

# Struktur Proyek

[\<sup>^ kembali ke atas ^\</sup>](#top)

Proyek SatuVokasi disusun menggunakan pendekatan modular untuk memisahkan komponen antarmuka, backend, konfigurasi, dan fungsi pendukung sistem.

Secara umum, struktur file proyek dikelompokkan menjadi:

| Kelompok File          | Fungsi                                                                |
| :--------------------- | :-------------------------------------------------------------------- |
| File Antarmuka Mobile  | Mengelola tampilan website pada perangkat mobile.                     |
| File Antarmuka Desktop | Mengelola tampilan website pada perangkat desktop.                    |
| File Dashboard Admin   | Menyediakan antarmuka pengelolaan sistem.                             |
| File Backend           | Mengelola proses bisnis, komunikasi layanan, dan pengolahan data.     |
| File Integrasi         | Menghubungkan sistem dengan Supabase, Gemini API, dan layanan Google. |
| File Konfigurasi       | Menyimpan konfigurasi proyek dan pengaturan sistem.                   |
| File Dokumentasi       | Menyediakan dokumentasi teknis dan panduan pengembangan.              |

### Hubungan Antarfile

Hubungan antarfile dalam proyek berlangsung melalui tiga mekanisme utama:

1. **Pemuatan Antarmuka:** Google Apps Script menentukan halaman yang ditampilkan melalui fungsi `doGet()` dan mekanisme pemanggilan template HTML.
2. **Komunikasi Frontend dan Backend:** Frontend memanggil fungsi server melalui `google.script.run`.
3. **Pemrosesan Data:** Backend meneruskan permintaan ke modul terkait untuk berkomunikasi dengan layanan penyimpanan maupun AI.

Pengembang perlu memahami hubungan antarfile sebelum melakukan perubahan agar fungsi yang saling bergantung tetap berjalan dengan baik.

---

# Deployment

[\<sup>^ kembali ke atas ^\</sup>](#top)

SatuVokasi dipublikasikan menggunakan fitur Web App pada Google Apps Script.

### Tahapan Deployment

1. Buka proyek Google Apps Script.
2. Pastikan seluruh file dan fungsi telah tersimpan.
3. Lakukan pengujian terhadap perubahan yang diterapkan.
4. Pilih menu **Deploy** pada Google Apps Script Editor.
5. Pilih **Manage deployments**.
6. Edit deployment Web App yang digunakan.
7. Pilih versi terbaru atau buat versi baru.
8. Simpan perubahan deployment.
9. Buka kembali URL Web App untuk memastikan pembaruan berhasil.

### Konfigurasi Deployment

Konfigurasi deployment Web App SatuVokasi menggunakan:

| Pengaturan      | Konfigurasi    |
| :-------------- | :------------- |
| Deployment Type | Web App        |
| Execute as      | User deploying |
| Who has access  | Anyone         |

Meskipun endpoint Web App dapat diakses secara publik, seluruh fungsi administratif tetap harus melakukan validasi hak akses dan sesi pada sisi backend.

---

# Pemeliharaan dan Keamanan

[\<sup>^ kembali ke atas ^\</sup>](#top)

Pemeliharaan diperlukan untuk menjaga ketersediaan, keamanan, dan kualitas layanan SatuVokasi.

### Pemeliharaan Sistem

Beberapa aktivitas pemeliharaan yang perlu dilakukan:

1. Memeriksa fungsi dan performa website secara berkala.
2. Memastikan integrasi Google Apps Script berjalan dengan baik.
3. Memeriksa koneksi dan struktur database Supabase.
4. Memantau penggunaan Gemini API.
5. Memperbarui Knowledge Base berdasarkan informasi akademik terbaru.
6. Menguji kembali fitur setelah perubahan sistem.

### Keamanan Sistem

Beberapa prinsip keamanan yang perlu diperhatikan:

- Membatasi hak akses administrator.
- Melakukan validasi sesi pada backend.
- Tidak menyimpan kredensial rahasia secara langsung dalam kode sumber.
- Mengelola API Key dan konfigurasi sensitif secara aman.
- Memastikan akses database menggunakan kredensial dengan hak akses yang sesuai.

### Backup dan Pemulihan Data

Komponen sistem yang perlu dicadangkan meliputi:

| Komponen           | Data yang Dicadangkan                            |
| :----------------- | :----------------------------------------------- |
| Google Spreadsheet | Data pendukung dan aktivitas sistem.             |
| Google Drive       | Dokumen akademik dan dokumen pendukung.          |
| Supabase           | Tabel `knowledge_base`, metadata, dan embedding. |
| Google Apps Script | Seluruh file kode dan konfigurasi proyek.        |

Pencadangan sebaiknya dilakukan sebelum perubahan besar, seperti migrasi database, perubahan struktur tabel, pembaruan kode utama, maupun penghapusan data dalam jumlah besar.

---

# Referensi

[\<sup>^ kembali ke atas ^\</sup>](#top)

Berikut merupakan referensi utama yang digunakan dalam pengembangan dan pengelolaan SatuVokasi.

### Referensi Institusi

1. [Sekolah Vokasi IPB University](https://sv.ipb.ac.id/) — Website resmi Sekolah Vokasi IPB University sebagai referensi informasi dan layanan akademik.

### Dokumentasi Teknologi

2. [Google Apps Script Documentation](https://developers.google.com/apps-script?hl=id) — Dokumentasi resmi pengembangan aplikasi menggunakan Google Apps Script.
3. [Supabase Documentation](https://supabase.com/docs) — Dokumentasi pengelolaan database, autentikasi, dan layanan Supabase.
4. [Google AI for Developers](https://ai.google.dev/gemini-api/docs) — Dokumentasi resmi integrasi Gemini API.
5. [GitHub Documentation](https://docs.github.com/) — Dokumentasi pengelolaan repository dan version control menggunakan GitHub.

### Referensi Repository

6. [SatuVokasi Repository](https://github.com/snnnpd/SatuVokasi) — Repository utama kode sumber proyek SatuVokasi.
7. [PrestaShop Repository — README Reference](https://github.com/snnnpd/prestashop#sekilas-tentang) — Referensi struktur dokumentasi README menggunakan Markdown Table dan Anchor Links.

### Dokumentasi Internal

8. **Guidebook SatuVokasi — Panduan Penggunaan, Pengembangan, & Pengelolaan Website SatuVokasi.**

---

## Penutup

SatuVokasi dikembangkan sebagai platform pendukung layanan informasi akademik mahasiswa Sekolah Vokasi IPB University. Melalui integrasi teknologi web, database, dan kecerdasan buatan, SatuVokasi diharapkan dapat meningkatkan kemudahan akses informasi serta efektivitas layanan akademik.

Pengembangan dan pemeliharaan secara berkelanjutan menjadi bagian penting untuk menjaga kualitas informasi, keandalan sistem, dan relevansi layanan terhadap kebutuhan mahasiswa.

---

\<p align="center">   \<b>SatuVokasi\</b>\<br>   Platform Layanan Informasi Akademik\<br>   Sekolah Vokasi IPB University \</p>

\<p align="center">   \<a href="#top">↑ Kembali ke Atas\</a> \</p>
