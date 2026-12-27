<a id="top"></a>
# SatuVokasi - Platform Layanan Informasi Akademik Sekolah Vokasi IPB University

<p align="center">
  <img src="assets/readme/1sv-desktop-sekilastentang.png" width="800">
  <br>
  <span>Gambar 1. Tampilan beranda SatuVokasi</span>
</p>

SatuVokasi merupakan platform layanan informasi akademik berbasis mobile web yang dikembangkan untuk memenuhi kebutuhan informasi mahasiswa Sekolah Vokasi IPB University. Website ini mengintegrasikan berbagai informasi dan layanan akademik dalam satu platform digital yang dapat diakses melalui perangkat mobile maupun desktop. SatuVokasi dilengkapi dengan **DIVA (Digital Interactive Vocational Assistant)** yang memanfaatkan kecerdasan buatan untuk membantu mahasiswa memperoleh informasi akademik melalui interaksi percakapan. Selain itu, tersedia Portal Informasi Akademik, direktori Frequently Asked Questions (FAQ), serta Mode Admin untuk pengelolaan dan pemeliharaan sistem. Pengembangan SatuVokasi bertujuan untuk mempermudah akses informasi akademik, meningkatkan efektivitas pencarian informasi, serta mendukung pengelolaan informasi akademik secara terstruktur dan berkelanjutan.

---

## Daftar Isi

<div align="center">
  <table width="100%">
    <tbody>
      <tr>
        <td align="center" width="25%" nowrap>
          <strong><a href="#sekilas-tentang">Sekilas Tentang</a></strong>
        </td>
        <td align="center" width="25%" nowrap>
          <strong><a href="#fitur-utama">Fitur Utama</a></strong>
        </td>
        <td align="center" width="25%" nowrap>
          <strong><a href="#teknologi-yang-digunakan">Teknologi</a></strong>
        </td>
        <td align="center" width="25%" nowrap>
          <strong><a href="#arsitektur-sistem">Arsitektur Sistem</a></strong>
        </td>
      </tr>
      <tr>
        <td align="center" width="25%" nowrap>
          <strong><a href="#mekanisme-kerja-diva">DIVA</a></strong>
        </td>
        <td align="center" width="25%" nowrap>
          <strong><a href="#panduan-penggunaan">Panduan Penggunaan</a></strong>
        </td>
        <td align="center" width="25%" nowrap>
          <strong><a href="#mode-admin">Mode Admin</a></strong>
        </td>
        <td align="center" width="25%" nowrap>
          <strong><a href="#pengembangan-sistem">Pengembangan</a></strong>
        </td>
      </tr>
      <tr>
        <td align="center" width="25%" nowrap>
          <strong><a href="#struktur-proyek">Struktur Proyek</a></strong>
        </td>
        <td align="center" width="25%" nowrap>
          <strong><a href="#deployment">Deployment</a></strong>
        </td>
        <td align="center" width="25%" nowrap>
          <strong><a href="#pemeliharaan-dan-keamanan">Pemeliharaan</a></strong>
        </td>
        <td align="center" width="25%" nowrap>
          <strong><a href="#referensi">Referensi</a></strong>
        </td>
      </tr>
    </tbody>
  </table>
</div>

---

# Sekilas Tentang

<p align="right">
  <a href="#top"><sup>↑ Kembali ke Atas</sup></a>
</p>

### Latar Belakang

Mahasiswa Sekolah Vokasi IPB University membutuhkan berbagai informasi terkait kegiatan akademik dan administrasi perkuliahan, seperti kalender akademik, registrasi, magang, tugas akhir, serta layanan administrasi lainnya. Informasi tersebut sering kali tersebar pada berbagai platform dan dokumen sehingga membutuhkan waktu untuk menemukan informasi yang sesuai. SatuVokasi dikembangkan sebagai solusi digital untuk mengintegrasikan berbagai sumber informasi akademik dan menyediakan fasilitas pencarian informasi berbasis kecerdasan buatan.

### Tujuan Pengembangan

1. **Integrasi Informasi Akademik:** Menghimpun berbagai informasi dan layanan akademik dalam satu platform.
2. **Kemudahan Akses Informasi:** Mempermudah mahasiswa dalam menemukan informasi akademik.
3. **Pemanfaatan Kecerdasan Buatan:** Menghadirkan DIVA sebagai asisten informasi akademik.
4. **Efektivitas Layanan:** Mempercepat proses pencarian dan penyampaian informasi.
5. **Pengelolaan Informasi Berkelanjutan:** Memungkinkan administrator memperbarui dan mengevaluasi informasi secara berkala.

### Kelompok Pengguna

| Pengguna | Deskripsi |
| :--- | :--- |
| Mahasiswa | Mengakses informasi akademik, menggunakan DIVA, menelusuri FAQ, dan mengakses layanan akademik. |
| Administrator | Mengelola Knowledge Base, memantau aktivitas sistem, mengevaluasi performa DIVA, dan memelihara infrastruktur website. |

### Informasi Website

| Keterangan | Deskripsi |
| :--- | :--- |
| Nama Proyek | SatuVokasi |
| Jenis Aplikasi | Web App |
| Institusi | Sekolah Vokasi IPB University |
| Platform Backend | Google Apps Script |
| Database Knowledge Base | Supabase |
| AI Service | Google Gemini API |
| Tautan Tetap | [snnnpd.github.io/SatuVokasi](https://snnnpd.github.io/SatuVokasi/) · [Mobile](https://snnnpd.github.io/SatuVokasi/?ui=mobile) |
| Deployment Aktif | [SatuVokasi (Desktop)](https://script.google.com/macros/s/AKfycbwGIBWMFTdPaf5XBnHSe4r1KENAhHoQmzdNbc8O09ANKLqfB8ANjMAwc1DmUEJsiZmb0w/exec) · [Mobile](https://script.google.com/macros/s/AKfycbwGIBWMFTdPaf5XBnHSe4r1KENAhHoQmzdNbc8O09ANKLqfB8ANjMAwc1DmUEJsiZmb0w/exec?ui=mobile) |
| Repository | [GitHub SatuVokasi](https://github.com/snnnpd/SatuVokasi) |

---

# Fitur Utama

<p align="right">
  <a href="#top"><sup>↑ Kembali ke Atas</sup></a>
</p>

SatuVokasi menyediakan beberapa fitur utama untuk mendukung kebutuhan informasi akademik mahasiswa.

### 1. Portal Informasi Akademik

<p align="center">
  <img src="assets/readme/2portal-layanan-akademik-fiturutama.png" width="800">
  <br>
  <span>Gambar 2. Portal informasi layanan akademik</span>
</p>

Menyediakan akses menuju berbagai informasi, dokumen, dan layanan akademik melalui tautan ke platform eksternal, seperti:

- SIMAK IPB
- RANIA SV
- FRIDA SV
- MONIKA SV

### 2. DIVA

<p align="center">
  <img src="assets/readme/3diva-fiturutama.png" width="800">
  <br>
  <span>Gambar 3. Halaman beranda DIVA (Digital Interactive Vocational Assistant)</span>
</p>

Asisten virtual berbasis kecerdasan buatan yang memungkinkan mahasiswa mengajukan pertanyaan seputar informasi akademik melalui percakapan. DIVA memanfaatkan Knowledge Base sebagai sumber pengetahuan untuk menghasilkan jawaban yang relevan dengan pertanyaan pengguna.

### 3. Frequently Asked Questions (FAQ)

<p align="center">
  <img src="assets/readme/4faq-fiturutama.png" width="800">
  <br>
  <span>Gambar 4. Halaman Frequently Asked Questions (FAQ)</span>
</p>

Menyediakan kumpulan pertanyaan dan jawaban akademik yang dikelompokkan berdasarkan kategori sehingga mahasiswa dapat menemukan informasi secara mandiri.

### 4. Dashboard Admin

<p align="center">
  <img src="assets/readme/5dashboardadmin-fiturutama.png" width="800">
  <br>
  <span>Gambar 5. Halaman beranda Dashboard Admin</span>
</p>

Halaman khusus administrator untuk memantau aktivitas dan performa sistem, mengelola informasi, serta mengevaluasi kualitas jawaban DIVA.

### 5. Knowledge Base Management

<p align="center">
  <img src="assets/readme/6kbmanage-fiturutama.png" width="800">
  <br>
  <span>Gambar 6. Halaman pelatihan KB pada Dashboard Admin</span>
</p>

Memungkinkan administrator menambahkan, memperbarui, dan menghapus informasi akademik yang digunakan sebagai sumber pengetahuan DIVA.

### 6. Training History

<p align="center">
  <img src="assets/readme/7trainhistory-fiturutama.png" width="800">
  <br>
  <span>Gambar 7. Halaman daftar riwayat pelatihan KB</span>
</p>

Menyediakan riwayat pengelolaan dan pelatihan Knowledge Base untuk membantu administrator memantau perubahan informasi yang telah dilakukan.

---

# Teknologi yang Digunakan

<p align="right">
  <a href="#top"><sup>↑ Kembali ke Atas</sup></a>
</p>

SatuVokasi dikembangkan menggunakan kombinasi teknologi web, layanan cloud, database, dan kecerdasan buatan.

| Teknologi | Fungsi |
| :--- | :--- |
| HTML5 | Menyusun struktur antarmuka website. |
| CSS3 | Mengatur tampilan dan desain antarmuka. |
| JavaScript | Mengelola interaksi pengguna dan logika frontend. |
| Google Apps Script | Menangani backend, pemrosesan data, dan integrasi layanan. |
| Google Spreadsheet | Menyimpan data pendukung dan aktivitas sistem. |
| Google Drive | Menyimpan dokumen dan materi pendukung. |
| Supabase | Menyimpan Knowledge Base dan embedding untuk Semantic Search. |
| PostgreSQL | Menjadi basis data relasional pada Supabase. |
| pgvector | Mendukung penyimpanan dan pencarian embedding berbasis vektor. |
| Google Gemini API | Mendukung pemahaman pertanyaan dan penyusunan jawaban DIVA. |
| Git & GitHub | Mengelola kode sumber dan version control proyek. |

---

# Arsitektur Sistem

<p align="right">
  <a href="#top"><sup>↑ Kembali ke Atas</sup></a>
</p>

<p align="center">
  <img src="assets/readme/8arsitektursistem.png" width="800">
  <br>
  <span>Gambar 8. Arsitektur sistem SatuVokasi</span>
</p>

SatuVokasi menggunakan arsitektur berbasis layanan cloud dengan Google Apps Script sebagai backend utama yang menghubungkan antarmuka website dengan berbagai layanan penyimpanan dan kecerdasan buatan.

### Komponen Sistem

1. **Frontend:** Menyediakan antarmuka mobile dan desktop menggunakan HTML, CSS, serta JavaScript.
2. **Backend:** Menggunakan Google Apps Script untuk menangani permintaan pengguna dan pemrosesan data.
3. **Database:** Menggunakan Supabase sebagai penyimpanan utama Knowledge Base.
4. **Cloud Storage:** Memanfaatkan Google Spreadsheet dan Google Drive untuk menyimpan data pendukung serta dokumen.
5. **AI Service:** Mengintegrasikan Google Gemini API untuk mendukung pemrosesan bahasa alami dan penyusunan jawaban DIVA.

### Alur Komunikasi Sistem

Secara umum, komunikasi antarkomponen berlangsung melalui tahapan berikut:

1. Pengguna mengakses website melalui browser.
2. Frontend mengirimkan permintaan kepada backend Google Apps Script.
3. Backend memproses permintaan sesuai fungsi yang dipanggil.
4. Backend berkomunikasi dengan Supabase, Google Spreadsheet, Google Drive, atau Gemini API sesuai kebutuhan.
5. Hasil pemrosesan dikembalikan kepada frontend untuk ditampilkan kepada pengguna.

---

# Mekanisme Kerja DIVA

<p align="right">
  <a href="#top"><sup>↑ Kembali ke Atas</sup></a>
</p>

<p align="center">
  <img src="assets/readme/9alurkerjadiva.png" width="800">
  <br>
  <span>Gambar 9. Alur Kerja DIVA pada SatuVokasi</span>
</p>

DIVA SatuVokasi menggunakan pendekatan **Retrieval-Augmented Generation (RAG)** untuk membantu menghasilkan jawaban berdasarkan informasi yang tersedia dalam Knowledge Base.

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

Jawaban ditampilkan kepada pengguna melalui antarmuka DIVA. Apabila informasi yang sesuai belum ditemukan, sistem dapat memberikan respons alternatif.

### Knowledge Base

Knowledge Base merupakan kumpulan informasi akademik terstruktur yang menjadi sumber pengetahuan DIVA. Dalam implementasinya, Knowledge Base disimpan pada tabel `knowledge_base` di Supabase dan dilengkapi dengan embedding untuk mendukung pencarian semantik.

---

# Panduan Penggunaan

<p align="right">
  <a href="#top"><sup>↑ Kembali ke Atas</sup></a>
</p>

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

| Halaman | Fungsi |
| :--- | :--- |
| Beranda | Menampilkan informasi umum, portal layanan akademik, dan akses fitur website. |
| DIVA | Memungkinkan pengguna memperoleh informasi akademik melalui percakapan dengan DIVA. |
| FAQ | Menyediakan kumpulan pertanyaan dan jawaban berdasarkan kategori informasi. |

### Penggunaan DIVA

1. Buka halaman DIVA.
2. Masukkan pertanyaan pada kolom percakapan.
3. Kirim pertanyaan.
4. Tunggu hingga sistem memproses permintaan.
5. Baca jawaban yang diberikan.
6. Gunakan dokumen pendukung apabila tersedia.
7. Berikan penilaian terhadap jawaban untuk membantu evaluasi kualitas DIVA.

### Penggunaan FAQ

1. Buka halaman FAQ.
2. Pilih kategori informasi yang dibutuhkan.
3. Telusuri pertanyaan yang tersedia.
4. Pilih pertanyaan untuk membaca jawabannya.

---

# Mode Admin

<p align="right">
  <a href="#top"><sup>↑ Kembali ke Atas</sup></a>
</p>

Mode Admin merupakan fasilitas khusus administrator untuk mengelola dan memantau sistem SatuVokasi.

### Dashboard Admin

Dashboard menyediakan informasi mengenai kondisi dan aktivitas sistem, antara lain:

- Total materi Knowledge Base.
- Unmatched Queries atau pertanyaan yang belum terjawab.
- Statistik penilaian jawaban DIVA.
- Distribusi kategori Knowledge Base.
- Grafik pemantauan sistem dan aktivitas pengelolaan.

### Knowledge Base Management

Administrator dapat melakukan beberapa aktivitas berikut:

1. Menambahkan informasi akademik baru.
2. Memperbarui materi yang telah tersimpan.
3. Menghapus informasi yang tidak relevan.
4. Mengelola kategori dan kata kunci.
5. Menambahkan dokumen atau tautan pendukung.
6. Menguji informasi melalui fitur DIVA.

### Training History

Halaman Training History digunakan untuk melihat dan mengelola riwayat perubahan Knowledge Base.

Fitur yang tersedia meliputi:

- Melihat riwayat pelatihan.
- Mencari dan memfilter riwayat.
- Memperbarui materi yang telah tersimpan.
- Menghapus riwayat dan materi terkait.

### DIVA Testing

Administrator dapat menguji respons DIVA melalui Mode Admin untuk memastikan informasi yang baru ditambahkan telah tersedia dan menghasilkan jawaban yang sesuai.

---

# Pengembangan Sistem

<p align="right">
  <a href="#top"><sup>↑ Kembali ke Atas</sup></a>
</p>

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

<p align="center">
  <img src="assets/readme/10lingkungan-pengembangan.png" width="800">
  <br>
  <span>Gambar 10. Lingkungan pengembangan SatuVokasi pada Google Appscript</span>
</p>

Google Apps Script berfungsi sebagai lingkungan backend sekaligus penghubung antara frontend dan berbagai layanan eksternal. Komunikasi antara frontend dan backend dilakukan menggunakan mekanisme `google.script.run`, sedangkan pemanggilan komponen HTML dilakukan melalui fungsi template yang tersedia dalam proyek.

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

| Layanan | Penggunaan |
| :--- | :--- |
| Supabase | Penyimpanan Knowledge Base dan embedding. |
| Google Spreadsheet | Penyimpanan data pendukung dan pencatatan aktivitas. |
| Google Drive | Penyimpanan dokumen pendukung. |

<p align="center">
  <img src="assets/readme/11supabase.png" width="800">
  <br>
  <span>Gambar 11. Tampilan Supabase SatuVokasi</span>
</p>
<p align="center">
  <img src="assets/readme/12spreadsheet.png" width="800">
  <br>
  <span>Gambar 12. Tampilan Google Spreadsheet SatuVokasi</span>
</p>

### Version Control

<p align="center">
  <img src="assets/readme/13github.png" width="800">
  <br>
  <span>Gambar 13. Tampilan Repository Github SatuVokasi</span>
</p>
Git dan GitHub digunakan untuk mengelola perubahan kode sumber, menyimpan riwayat pengembangan, serta menjaga ketersediaan salinan proyek.

Repository resmi: [https://github.com/snnnpd/SatuVokasi](https://github.com/snnnpd/SatuVokasi)

---

# Struktur Proyek

<p align="right">
  <a href="#top"><sup>↑ Kembali ke Atas</sup></a>
</p>

Proyek SatuVokasi disusun menggunakan pendekatan modular untuk memisahkan komponen antarmuka, backend, konfigurasi, dan fungsi pendukung sistem.

Secara umum, struktur file proyek dikelompokkan menjadi:

| Kelompok File | Fungsi |
| :--- | :--- |
| File Antarmuka Mobile | Mengelola tampilan website pada perangkat mobile. |
| File Antarmuka Desktop | Mengelola tampilan website pada perangkat desktop. |
| File Dashboard Admin | Menyediakan antarmuka pengelolaan sistem. |
| File Backend | Mengelola proses bisnis, komunikasi layanan, dan pengolahan data. |
| File Integrasi | Menghubungkan sistem dengan Supabase, Gemini API, dan layanan Google. |
| File Konfigurasi | Menyimpan konfigurasi proyek dan pengaturan sistem. |
| File Dokumentasi | Menyediakan dokumentasi teknis dan panduan pengembangan. |

### Hubungan Antarfile

Hubungan antarfile dalam proyek berlangsung melalui tiga mekanisme utama:

1. **Pemuatan Antarmuka:** Google Apps Script menentukan halaman yang ditampilkan melalui fungsi `doGet()` dan mekanisme pemanggilan template HTML.
2. **Komunikasi Frontend dan Backend:** Frontend memanggil fungsi server melalui `google.script.run`.
3. **Pemrosesan Data:** Backend meneruskan permintaan ke modul terkait untuk berkomunikasi dengan layanan penyimpanan maupun AI.

Pengembang perlu memahami hubungan antarfile sebelum melakukan perubahan agar fungsi yang saling bergantung tetap berjalan dengan baik.

---

# Deployment

<p align="right">
  <a href="#top"><sup>↑ Kembali ke Atas</sup></a>
</p>

SatuVokasi dipublikasikan menggunakan fitur Web App pada Google Apps Script.

### Tahapan Deployment
<p align="center">
  <img src="assets/readme/14deployment.png" width="800">
  <br>
  <span>Gambar 14. Halaman Deployment SatuVokasi pada Google Appscript</span>
</p>
Setiap perubahan dipublikasikan sebagai **deployment baru**, lalu deployment lama dihapus.

1. Buka proyek Google Apps Script.
2. Pastikan seluruh file dan fungsi telah tersimpan.
3. Lakukan pengujian terhadap perubahan yang diterapkan, termasuk tes otomatis (lihat [Pengujian Otomatis](#pengujian-otomatis)).
4. Pilih menu **Deploy** pada Google Apps Script Editor, lalu pilih **New deployment**.
5. Pilih jenis **Web app**, isi deskripsi singkat perubahan, lalu pilih **Deploy**.
6. Buka URL Web App yang baru untuk memastikan pembaruan berhasil.
7. Pilih **Deploy** → **Manage deployments**, lalu arsipkan deployment versi lama. Deployment **@HEAD** (Test deployment) tidak perlu dihapus.
8. Ganti ID deployment lama dengan yang baru di baris **Deployment Aktif** pada tabel ringkasan README ini dan di `docs/index.html`. `docs/index.html` adalah halaman pengalih untuk **Tautan Tetap** (GitHub Pages), sehingga tautan yang sudah dibagikan tetap mengarah ke deployment terbaru.

Langkah 4–7 juga bisa dijalankan dengan [clasp](https://github.com/google/clasp): `clasp push`, `clasp deploy -d "<deskripsi>"`, lalu `clasp undeploy <id deployment lama>`.

> Setiap deployment memiliki URL sendiri. Setelah deployment lama dihapus, URL lamanya tidak dapat dibuka lagi. Karena itu, bagikan **Tautan Tetap**, bukan URL deployment. Google Apps Script membatasi maksimal 20 deployment berversi dalam satu proyek.

### Konfigurasi Deployment

Konfigurasi deployment Web App SatuVokasi menggunakan:

| Pengaturan | Konfigurasi |
| :--- | :--- |
| Deployment Type | Web App |
| Execute as | User deploying |
| Who has access | Anyone |

Meskipun endpoint Web App dapat diakses secara publik, seluruh fungsi administratif tetap harus melakukan validasi hak akses dan sesi pada sisi backend.

### Pengujian Otomatis

Folder `tests/` berisi tes yang dijalankan di komputer dengan Node.js 18 atau lebih baru, tanpa dependensi tambahan. Jalankan dari folder utama proyek:

```bash
node --test
```

- `tests/server.test.js` menguji logika server dengan layanan Google tiruan: login admin dan batas percobaan, pesan error publik, escape HTML, daftar FAQ, dan pertanyaan lanjutan DIVA.
- `tests/browser.test.js` membuka halaman desktop dan mobile di Edge/Chrome headless: penyaring HTML jawaban bot, simpan-pulihkan percakapan, dan riwayat chat. Tes ini dilewati bila browser tidak ditemukan. Atur variabel `EDGE_PATH` bila browser terpasang di lokasi lain.

Folder `tests/` tidak ikut di-push ke Apps Script karena dikecualikan oleh `.claspignore`.

---

# Pemeliharaan dan Keamanan

<p align="right">
  <a href="#top"><sup>↑ Kembali ke Atas</sup></a>
</p>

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

| Komponen | Data yang Dicadangkan |
| :--- | :--- |
| Google Spreadsheet | Data pendukung dan aktivitas sistem. |
| Google Drive | Dokumen akademik dan dokumen pendukung. |
| Supabase | Tabel `knowledge_base`, metadata, dan embedding. |
| Google Apps Script | Seluruh file kode dan konfigurasi proyek. |

Pencadangan sebaiknya dilakukan sebelum perubahan besar, seperti migrasi database, perubahan struktur tabel, pembaruan kode utama, maupun penghapusan data dalam jumlah besar.

---

# Referensi

<p align="right">
  <a href="#top"><sup>↑ Kembali ke Atas</sup></a>
</p>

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

8. [Guidebook SatuVokasi](https://docs.google.com/document/d/1PB1GH1vH2E9LkERFPqwPHlSSO2ZDuN3w0YEK940dylE/edit?tab=t.0) — Panduan Penggunaan, Pengembangan, & Pengelolaan Website SatuVokasi.

---

## Penutup

SatuVokasi dikembangkan sebagai platform pendukung layanan informasi akademik mahasiswa Sekolah Vokasi IPB University. Melalui integrasi teknologi web, database, dan kecerdasan buatan, SatuVokasi diharapkan dapat meningkatkan kemudahan akses informasi serta efektivitas layanan akademik. Pengembangan dan pemeliharaan secara berkelanjutan menjadi bagian penting untuk menjaga kualitas informasi, keandalan sistem, dan relevansi layanan terhadap kebutuhan mahasiswa.

---

<p align="center">
  <b>SatuVokasi</b><br>
  Platform Layanan Informasi Akademik<br>
  Sekolah Vokasi IPB University
</p>

<p align="center">
  <a href="#top">↑ Kembali ke Atas</a>
</p>