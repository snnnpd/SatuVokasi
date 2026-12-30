<a id="top"></a>
# SatuVokasi - Platform Layanan Informasi Akademik Sekolah Vokasi IPB University

<p align="center">
  <img src="assets/readme/1sv-desktop-sekilastentang.png" width="800">
  <br>
  <span>Gambar 1. Tampilan beranda SatuVokasi</span>
</p>

SatuVokasi merupakan platform layanan informasi akademik berbasis web yang dikembangkan untuk memenuhi kebutuhan informasi mahasiswa Sekolah Vokasi IPB University. Website ini mengintegrasikan berbagai informasi dan layanan akademik dalam satu platform digital yang dapat diakses melalui perangkat mobile maupun desktop. SatuVokasi dilengkapi dengan **DIVA (Digital Interactive Vocational Assistant)** yang memanfaatkan kecerdasan buatan untuk membantu mahasiswa memperoleh informasi akademik melalui interaksi percakapan. Selain itu, tersedia Portal Informasi Akademik, direktori Frequently Asked Questions (FAQ), serta Mode Admin untuk pengelolaan dan pemeliharaan sistem. Pengembangan SatuVokasi bertujuan untuk mempermudah akses informasi akademik, meningkatkan efektivitas pencarian informasi, serta mendukung pengelolaan informasi akademik secara terstruktur dan berkelanjutan.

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
| Web App | [SatuVokasi (Desktop)](https://script.google.com/macros/s/AKfycbyZvBvThyQC1ea0_h8CXYGQzVLzGFuLOuZurY9oU02XsT3hx6lThtPyG9DVlb1SUQpQwg/exec) · [Mobile](https://script.google.com/macros/s/AKfycbyZvBvThyQC1ea0_h8CXYGQzVLzGFuLOuZurY9oU02XsT3hx6lThtPyG9DVlb1SUQpQwg/exec?ui=mobile) |
| Repository | [GitHub SatuVokasi](https://github.com/snnnpd/SatuVokasi) |
| Lisensi | [MIT](LICENSE) |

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

- **Pertanyaan lanjutan:** DIVA memahami pertanyaan yang merujuk ke percakapan sebelumnya, misalnya "kalau untuk D4?" setelah bertanya tentang syarat cuti.
- **Percakapan tersimpan:** percakapan tetap ada saat halaman dimuat ulang, dan terhapus saat tab browser ditutup atau tombol **Sesi Baru** ditekan.
- **Penilaian jawaban:** setiap jawaban dapat dinilai 👍/👎 dan disalin dengan tombol **Salin**.
- **Jawaban otomatis:** jawaban diberi keterangan bahwa jawaban dibuat otomatis. Untuk keputusan resmi, mahasiswa tetap diarahkan ke Sub-Bagian Pendidikan.

### 3. Frequently Asked Questions (FAQ)

<p align="center">
  <img src="assets/readme/4faq-fiturutama.png" width="800">
  <br>
  <span>Gambar 4. Halaman Frequently Asked Questions (FAQ)</span>
</p>

Menyediakan kumpulan pertanyaan dan jawaban akademik yang dikelompokkan berdasarkan kategori sehingga mahasiswa dapat menemukan informasi secara mandiri. Daftar FAQ dan banner **Info Penting** di Beranda diambil dari materi Knowledge Base yang ditandai `faq` atau `info_penting` pada kolom `tampil_di`.

### 4. Dashboard Admin

<p align="center">
  <img src="assets/readme/5dashboardadmin-fiturutama.png" width="800">
  <br>
  <span>Gambar 5. Halaman beranda Dashboard Admin</span>
</p>

Halaman khusus administrator untuk memantau aktivitas dan performa sistem, mengelola informasi, serta mengevaluasi kualitas jawaban DIVA, termasuk daftar jawaban yang dinilai 👎 dan pertanyaan yang belum terjawab.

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
| Node.js | Menjalankan tes otomatis dan clasp di komputer pengembang. |
| clasp | Mengirim kode dari komputer ke Google Apps Script dan membuat deployment. |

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

### 1. Pemahaman Pertanyaan Lanjutan

Bila percakapan sudah memiliki riwayat, Gemini menulis ulang pertanyaan baru menjadi pertanyaan mandiri. Contohnya, "kalau untuk D4?" ditulis ulang menjadi "Apa syarat cuti akademik untuk mahasiswa D4?". Tahap ini dilewati untuk pertanyaan pertama.

### 2. Hybrid Search

Sistem mencari materi Knowledge Base dengan dua cara sekaligus:

- **Semantic search**, yaitu kemiripan makna menggunakan embedding Gemini dan PostgreSQL pgvector pada Supabase.
- **Lexical search**, yaitu kecocokan kata kunci yang diberi bobot berdasarkan seberapa jarang kata tersebut muncul (IDF).

Pertanyaan tentang mata kuliah atau kurikulum suatu program studi dijawab langsung dari data program studi.

### 3. Query Understanding

Bila hasil pencarian pertama belum cukup yakin, Gemini menulis ulang pertanyaan menjadi bentuk baku beserta kata kuncinya, lalu pencarian diulang.

### 4. Pemilihan Materi

Sistem memilih paling banyak dua materi yang paling relevan. Bila dua materi teratas sama kuatnya, DIVA meminta pengguna memperjelas pertanyaan. Bila tidak ada materi yang cocok, DIVA memberikan respons alternatif dan mencatat pertanyaan tersebut sebagai *Unmatched Query*.

### 5. Answer Generation

Gemini menyusun jawaban **hanya** dari materi yang terpilih. Jawaban yang memuat angka atau tautan yang tidak ada di materi ditolak, lalu DIVA menampilkan isi materi Knowledge Base apa adanya.

### 6. Response Delivery

Jawaban ditampilkan melalui antarmuka DIVA. Setiap interaksi dicatat pada sheet `Chat_Logs` bersama penilaian 👍/👎 dari pengguna.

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
2. Masukkan alamat website SatuVokasi (lihat baris **Web App** pada [Informasi Website](#informasi-website)).
3. Tunggu hingga halaman utama selesai dimuat.
4. Pilih layanan yang ingin digunakan.

### Tampilan Desktop dan Mobile

SatuVokasi memiliki dua tampilan. Tampilan desktop terbuka secara bawaan. Tampilan mobile dibuka dengan menambahkan `?ui=mobile` pada alamat website, atau dengan tombol **📱 Tampilan Mobile** pada header desktop. Tombol 🖥️ pada header mobile kembali ke tampilan desktop.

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
6. Ajukan pertanyaan lanjutan bila perlu. DIVA memahami pertanyaan yang merujuk ke jawaban sebelumnya.
7. Gunakan dokumen pendukung apabila tersedia.
8. Berikan penilaian 👍/👎 terhadap jawaban untuk membantu evaluasi kualitas DIVA.
9. Tekan **Sesi Baru** untuk memulai percakapan baru dengan topik lain.

### Batas Kemampuan DIVA

- DIVA hanya menjawab dari materi Knowledge Base. Pertanyaan di luar materi tersebut dijawab dengan respons alternatif dan dicatat untuk ditinjau administrator.
- DIVA tidak dapat melihat data pribadi mahasiswa, seperti nilai, status pembayaran UKT, atau status KRS. Informasi tersebut tetap diperiksa melalui SIMAK IPB atau Sub-Bagian Pendidikan.
- Setiap pertanyaan dicatat pada sheet `Chat_Logs`. Jangan menuliskan data pribadi, seperti NIM, nomor telepon, atau password, pada kolom percakapan.
- Waktu jawaban bergantung pada layanan Gemini dan Supabase. Sebagian pertanyaan dapat membutuhkan waktu hingga lebih dari satu menit.
- Jawaban DIVA bersifat informatif. Untuk keputusan resmi, mahasiswa tetap mengacu pada Buku Pedoman Akademik dan Sub-Bagian Pendidikan.

Contoh pertanyaan yang sesuai: "Bagaimana cara mengajukan cuti akademik?", "Kapan batas pembayaran UKT?", "Apa syarat mengikuti UAS?".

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

### Akun dan Login Admin

Akun admin tidak dibuat otomatis. Pemilik sistem menambahkannya secara manual sebagai baris baru pada sheet `Admin_Users` dengan urutan kolom berikut:

| Kolom | Isi |
| :--- | :--- |
| A | ID admin |
| B | Nama admin |
| C | Email (dipakai untuk login) |
| D | Password |
| E | Peran, misalnya `Admin Akademik` |
| F | Status: `Aktif` atau `Nonaktif` |
| G | Waktu login terakhir (diisi otomatis) |

Password boleh ditulis sebagai teks biasa. Saat login pertama berhasil, sistem otomatis menggantinya dengan hash bersalt. Login dibatasi 5 kali gagal per email dan 30 percobaan untuk semua email dalam 15 menit. Sesi admin berakhir setelah 6 jam tidak aktif.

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

### Jawaban yang Dinilai Kurang Membantu

Jawaban yang dinilai 👎 oleh pengguna tampil di Dashboard Admin bersama pertanyaan pengguna dan materi Knowledge Base yang dipakai. Untuk pertanyaan lanjutan, dashboard juga menampilkan versi lengkap yang dipahami DIVA. Administrator dapat langsung memperbaiki jawaban materi tersebut melalui tombol **Edit**.

### Training History

Halaman Training History digunakan untuk melihat dan mengelola riwayat perubahan Knowledge Base.

Fitur yang tersedia meliputi:

- Melihat riwayat pelatihan.
- Mencari dan memfilter riwayat.
- Memperbarui materi yang telah tersimpan.
- Menghapus riwayat dan materi terkait.

### Impor Materi KB Otomatis

Materi dalam jumlah banyak, misalnya hasil ekstraksi dari dokumen akademik, dapat dimasukkan tanpa mengisi formulir satu per satu. Setiap materi melewati jalur yang sama dengan **Latih Model AI**: variasi pertanyaan, embedding, dan Riwayat Pelatihan (atas nama `Impor Otomatis (Claude Code)`) ikut dibuat.

1. Buat token acak minimal 32 karakter, lalu simpan sebagai Script Property `KB_IMPORT_TOKEN`. Simpan token yang sama di komputer pada file `~/.satuvokasi/kb_import_token`. Jangan simpan token di repository.
2. Siapkan file JSON berisi daftar materi: `[{ "category", "question", "answer", "keywords", "display", "links", "source" }]`. `display` boleh kosong, `faq`, atau `info_penting`. `source` adalah nama dokumen asal.
3. Jalankan `node tools/kb-import.js list` untuk melihat pertanyaan yang sudah ada di KB, agar materi baru tidak tumpang-tindih.
4. Jalankan `node tools/kb-import.js import materi.json`. Materi dikirim 5 per permintaan.

Pertanyaan yang sama persis dengan materi KB yang sudah ada otomatis dilewati. Setiap materi dicatat di sheet `Import_KB` beserta statusnya. Materi yang sudah masuk dapat diubah atau dihapus melalui **Riwayat Pelatihan**.

### DIVA Testing

Administrator dapat menguji respons DIVA melalui chatbot pada Dashboard Admin untuk memastikan informasi yang baru ditambahkan telah tersedia dan menghasilkan jawaban yang sesuai. Chatbot ini memakai mesin yang sama dengan DIVA untuk mahasiswa, termasuk pemahaman pertanyaan lanjutan.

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
  <span>Gambar 10. Lingkungan pengembangan SatuVokasi pada Google Apps Script</span>
</p>

Google Apps Script berfungsi sebagai lingkungan backend sekaligus penghubung antara frontend dan berbagai layanan eksternal. Komunikasi antara frontend dan backend dilakukan menggunakan mekanisme `google.script.run`, sedangkan pemanggilan komponen HTML dilakukan melalui fungsi template yang tersedia dalam proyek.

### Memulai Pengembangan dengan clasp

[clasp](https://github.com/google/clasp) dipakai untuk menyunting kode di komputer lalu mengirimnya ke Apps Script.

1. Pasang [Node.js](https://nodejs.org/) versi 20 atau lebih baru, lalu pasang clasp: `npm install -g @google/clasp`.
2. Aktifkan **Google Apps Script API** di [pengaturan Apps Script](https://script.google.com/home/usersettings).
3. Masuk dengan akun Google yang memiliki akses ke proyek: `clasp login`.
4. Clone repository ini, lalu buat file `.clasp.json` di folder utama. File ini tidak disimpan di repository. Cara termudah adalah menjalankan `clasp clone <Script ID>` di folder kosong, lalu menyalin `.clasp.json` yang dihasilkan ke folder repository. Script ID ada di **Project Settings** pada editor Apps Script.
5. Jalankan `node --test` untuk memastikan semua tes lulus.
6. Setelah mengubah kode, jalankan `clasp push` untuk mengirim perubahan ke Apps Script, lalu lakukan [deployment](#deployment).

> `clasp push` menimpa kode di Apps Script dengan isi folder lokal. Jalankan `clasp pull` di folder terpisah lebih dulu bila ada kemungkinan kode diubah langsung di editor Apps Script.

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

Sheet yang dipakai pada Google Spreadsheet:

| Sheet | Isi |
| :--- | :--- |
| `Admin_Users` | Akun administrator (lihat [Mode Admin](#mode-admin)). |
| `Admin_Knowledge_Files` | Riwayat pelatihan model AI. |
| `Chat_Logs` | Log setiap pertanyaan, jawaban, materi yang dipakai, penilaian 👍/👎, dan pertanyaan lengkap hasil pemahaman pertanyaan lanjutan. |
| `Unmatched_Queries` | Pertanyaan yang belum dapat dijawab DIVA. |
| `Import_KB` | Catatan setiap materi yang dikirim lewat [impor otomatis](#impor-materi-kb-otomatis), beserta status `Masuk`, `Dilewati`, atau `Gagal`. |

Sheet `Admin_Knowledge_Files`, `Chat_Logs`, `Unmatched_Queries`, dan `Import_KB` dibuat otomatis bila belum ada. Kolom baru pada `Chat_Logs` juga ditambahkan otomatis.

### Skema Tabel Supabase

Materi Knowledge Base disimpan pada tabel `public.knowledge_base`. Kolom yang dibaca dan ditulis oleh kode:

| Kolom | Tipe | Isi |
| :--- | :--- | :--- |
| `id` | `text`, primary key | ID materi, misalnya `KB_1735000000000_1234`. Dibuat oleh backend saat materi ditambahkan. |
| `source_sheet` | `text` | Asal materi, misalnya nama sheet lama saat migrasi. |
| `category` | `text` | Kategori materi, dipakai untuk pengelompokan FAQ dan dasbor. |
| `intent` | `text` | Maksud pertanyaan (opsional). |
| `keywords` | `text` | Kata kunci untuk lexical search. |
| `question` | `text`, wajib | Pertanyaan utama. |
| `answer` | `text`, wajib | Jawaban yang menjadi sumber jawaban DIVA. |
| `variations` | `text` | Variasi pertanyaan, termasuk yang dibuat otomatis oleh Gemini. |
| `display` | `text` | Penanda tampilan: `faq` dan/atau `info_penting` (kolom `tampil_di` pada sheet lama). |
| `file_url`, `file_name` | `text` | Dokumen pendukung di Google Drive. |
| `links` | `text` | Tautan pendukung. |
| `embedding` | `vector(768)` | Embedding `gemini-embedding-001` dengan 768 dimensi. |
| `embedding_model` | `text` | Nama model yang membuat embedding. |
| `embedding_hash` | `text` | Hash MD5 teks materi, untuk mendeteksi materi yang embedding-nya perlu dibuat ulang. |
| `created_at`, `updated_at` | `timestamptz` | Waktu dibuat dan diperbarui. Kode tidak mengisinya, jadi keduanya perlu nilai bawaan dari database. |

Semantic search memanggil fungsi RPC `match_knowledge_base(query_embedding, match_count)`. Fungsi ini mengembalikan `id` dan `similarity` (semakin besar semakin mirip), paling banyak 100 baris.

Kode SQL berikut **disusun dari cara kode memakai tabel**, bukan disalin dari database yang berjalan. Gunakan sebagai titik awal bila membangun ulang proyek Supabase, lalu bandingkan dengan definisi aslinya di **SQL Editor** Supabase.

```sql
create extension if not exists vector;

create table public.knowledge_base (
  id              text primary key,
  source_sheet    text,
  category        text,
  intent          text,
  keywords        text,
  question        text not null,
  answer          text not null,
  variations      text,
  display         text,
  file_url        text,
  file_name       text,
  links           text,
  embedding       vector(768),
  embedding_model text,
  embedding_hash  text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create or replace function public.match_knowledge_base(
  query_embedding vector(768),
  match_count     int default 20
)
returns table (id text, similarity float)
language sql stable
as $$
  select kb.id, 1 - (kb.embedding <=> query_embedding) as similarity
  from public.knowledge_base kb
  where kb.embedding is not null
  order by kb.embedding <=> query_embedding
  limit least(match_count, 100);
$$;
```

Backend mengakses tabel dengan `SUPABASE_SECRET_KEY`. Jangan membuka akses tabel ini untuk kunci publik (`anon`/publishable).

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
  <span>Gambar 13. Tampilan Repository GitHub SatuVokasi</span>
</p>

Git dan GitHub digunakan untuk mengelola perubahan kode sumber, menyimpan riwayat pengembangan, serta menjaga ketersediaan salinan proyek.

Repository resmi: [https://github.com/snnnpd/SatuVokasi](https://github.com/snnnpd/SatuVokasi)

---

# Struktur Proyek

<p align="right">
  <a href="#top"><sup>↑ Kembali ke Atas</sup></a>
</p>

Proyek SatuVokasi disusun menggunakan pendekatan modular untuk memisahkan komponen antarmuka, backend, konfigurasi, dan fungsi pendukung sistem.

Semua file kode berada di folder utama karena Google Apps Script tidak mendukung subfolder.

### Antarmuka

| File | Fungsi |
| :--- | :--- |
| `DeskIndex.html`, `Desk*.html` | Tampilan desktop: header, Beranda, DIVA, FAQ, footer, dan modal login admin (`DeskAdmin.html`). |
| `Index.html`, `View*.html`, `Header.html`, `BottomNav.html`, `Styles.html` | Tampilan mobile (`?ui=mobile`). `ViewSync.html` mengisi FAQ dan Info Penting dari Knowledge Base. |
| `AdminDashboardPage.html`, `AdminDashboard*.html` | Dashboard Admin: grafik, penilaian 👎, Actionable Insights, Latih Model AI, Riwayat Pelatihan, dan chatbot admin. |

### Backend

| File | Fungsi |
| :--- | :--- |
| `WebApp.js` | Fungsi `doGet()`: memilih tampilan desktop, mobile, atau Dashboard Admin. |
| `Config.js` | Semester berjalan, ID Spreadsheet, dan pembacaan kunci rahasia dari Script Properties. |
| `Auth.js` | Login admin, hash password, batas percobaan login, dan sesi admin. |
| `ChatbotEngine.js` | Mesin pencarian DIVA (hybrid search), pemilihan materi, pencatatan log, dan daftar FAQ. |
| `QueryUnderstanding.js` | Penulisan ulang pertanyaan lanjutan dan pertanyaan yang kurang jelas dengan Gemini. |
| `AnswerGeneration.js` | Penyusunan jawaban dari materi Knowledge Base dan pemeriksaan angka serta tautan. |
| `SemanticEngine.js`, `GeminiHelper.js`, `QuestionVariations.js` | Embedding, pemanggilan Gemini, dan pembuatan variasi pertanyaan otomatis. |
| `KnowledgeBase.js`, `SupabaseClient.js`, `SupabaseKnowledgeBase.js` | Pembacaan dan penulisan Knowledge Base di Supabase serta file di Google Drive. |
| `ChatLog.js`, `UnmatchedQueries.js`, `TrainingHistory.js` | Data untuk Dashboard Admin: log, penilaian, pertanyaan tidak terjawab, dan riwayat pelatihan. |
| `DesktopBridge.js`, `Formatters.js` | Penghubung tampilan desktop ke mesin DIVA dan format jawaban. |
| `KbImport.js` | Endpoint impor materi KB otomatis bertoken (lihat [Impor Materi KB Otomatis](#impor-materi-kb-otomatis)). |
| `Evaluation.js`, `Diagnostics.js`, `SupabaseMigration.js`, `Triggers.js` | Alat yang dijalankan manual dari editor Apps Script: uji akurasi, diagnosis embedding, migrasi data, dan pemasangan trigger. |

### File Pendukung

| File | Fungsi |
| :--- | :--- |
| `appsscript.json` | Manifest Apps Script: zona waktu, izin akses (OAuth scope), dan pengaturan Web App. |
| `.clasp.json`, `.claspignore` | Pengaturan clasp. `.clasp.json` tidak disimpan di repository (lihat [Memulai Pengembangan dengan clasp](#memulai-pengembangan-dengan-clasp)). `.claspignore` hanya meneruskan file `.js`, `.html`, dan `appsscript.json` ke Apps Script. |
| `tools/kb-import.js` | Alat di komputer pengembang untuk mengirim materi ke endpoint impor. Tidak ikut di-push ke Apps Script. |
| `tests/` | Tes otomatis (lihat [Pengujian Otomatis](#pengujian-otomatis)). |
| `assets/readme/` | Gambar untuk README. |
| `README_*.md` | Catatan perubahan per tahap pengembangan. |
| `LICENSE` | Lisensi MIT. Kode boleh dipakai, diubah, dan disebarkan selama pemberitahuan hak cipta dan lisensi tetap disertakan. |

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
  <span>Gambar 14. Halaman Deployment SatuVokasi pada Google Apps Script</span>
</p>

Setiap perubahan dipublikasikan sebagai **deployment baru**, lalu deployment lama dihapus.

1. Buka proyek Google Apps Script.
2. Pastikan seluruh file dan fungsi telah tersimpan.
3. Lakukan pengujian terhadap perubahan yang diterapkan, termasuk tes otomatis (lihat [Pengujian Otomatis](#pengujian-otomatis)).
4. Pilih menu **Deploy** pada Google Apps Script Editor, lalu pilih **New deployment**.
5. Pilih jenis **Web app**, isi deskripsi singkat perubahan, lalu pilih **Deploy**.
6. Buka URL Web App yang baru untuk memastikan pembaruan berhasil.
7. Pilih **Deploy** → **Manage deployments**, lalu hapus (**Archive**) deployment versi lama. Deployment **@HEAD** (Test deployment) tidak perlu dihapus.
8. Perbarui link Web App pada tabel ringkasan proyek di README ini ke URL deployment yang baru.

Langkah 4–7 juga bisa dijalankan dengan [clasp](https://github.com/google/clasp): `clasp push`, `clasp deploy -d "<deskripsi>"`, lalu `clasp undeploy <id deployment lama>`.

> Setiap deployment memiliki URL sendiri. Setelah deployment lama dihapus, URL lamanya tidak dapat dibuka lagi, sehingga pengguna perlu memakai URL terbaru. Google Apps Script membatasi maksimal 20 deployment berversi dalam satu proyek.

### Konfigurasi Deployment

Konfigurasi deployment Web App SatuVokasi menggunakan:

| Pengaturan | Konfigurasi |
| :--- | :--- |
| Deployment Type | Web App |
| Execute as | User deploying |
| Who has access | Anyone |

Meskipun endpoint Web App dapat diakses secara publik, seluruh fungsi administratif tetap harus melakukan validasi hak akses dan sesi pada sisi backend.

### Konfigurasi Proyek

| Pengaturan | Lokasi | Keterangan |
| :--- | :--- | :--- |
| `ACADEMIC_SEMESTER` | `Config.js` | Semester berjalan, misalnya `"Ganjil 2026/2027"`. Label semester dan tahun akademik pada tampilan desktop dan mobile ikut berubah. |
| `SPREADSHEET_ID` | `Config.js` | ID Google Spreadsheet data pendukung. |
| `GEMINI_API_KEY` | Script Properties | Wajib. Dipakai untuk embedding dan jawaban Gemini. |
| `SUPABASE_URL`, `SUPABASE_SECRET_KEY` | Script Properties | Wajib. Akses Knowledge Base di Supabase dari backend. |
| `SUPABASE_PUBLISHABLE_KEY` | Script Properties | Opsional, hanya sebagai referensi. |
| `GOOGLE_SEARCH_API_KEY`, `GOOGLE_SEARCH_ENGINE_ID` | Script Properties | Opsional. |
| `KB_IMPORT_TOKEN` | Script Properties | Opsional. Token rahasia minimal 32 karakter untuk [impor materi KB otomatis](#impor-materi-kb-otomatis). Bila kosong, impor selalu ditolak. |

Script Properties diisi melalui **Project Settings** → **Script properties** pada editor Apps Script. Jalankan `checkSecretsConfigured()` dari editor untuk memeriksa kunci yang sudah terisi, tanpa menampilkan isinya.

Setelah memasang proyek baru, jalankan `setupAutoVectorTrigger()` sekali dari editor agar embedding dibuat otomatis saat Knowledge Base berubah.

### Pengujian Otomatis

Folder `tests/` berisi tes yang dijalankan di komputer dengan Node.js 18 atau lebih baru, tanpa dependensi tambahan. Jalankan dari folder utama proyek:

```bash
node --test
```

- `tests/server.test.js` menguji logika server dengan layanan Google tiruan: login admin dan batas percobaan, pesan error publik, escape HTML, daftar FAQ, pertanyaan lanjutan DIVA, kolom pertanyaan lengkap pada `Chat_Logs`, Knowledge Base yang tidak bisa diambil dari browser, pencarian baris 👍/👎, analitik dasbor, dan catatan durasi per tahap.
- `tests/browser.test.js` membuka halaman desktop, mobile, dan Dashboard Admin di Edge/Chrome headless: penyaring HTML jawaban bot, simpan-pulihkan percakapan dan tab, riwayat chat, navigasi keyboard, tahun akademik, dan garis fokus tombol. Tes ini dilewati bila browser tidak ditemukan. Atur variabel `EDGE_PATH` bila browser terpasang di lokasi lain.

Folder `tests/` tidak ikut di-push ke Apps Script karena dikecualikan oleh `.claspignore`. Jalankan tes sebelum setiap push. Bila ada tes yang gagal, jangan lakukan push maupun deployment.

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

Bila DIVA terasa lambat, buka **Eksekusi** pada editor Apps Script. Setiap pertanyaan mencatat baris `DIVA durasi ms: total=… hasil=…` beserta durasi tiap tahap (konteks, kb, embedding, supabase, pahami, susun_jawaban, log), sehingga tahap yang lambat dapat diketahui. Isi pertanyaan tidak ikut dicatat.

### Daftar Periksa Pergantian Semester

1. Ubah `ACADEMIC_SEMESTER` di `Config.js`, misalnya menjadi `"Genap 2026/2027"`. Label semester di header mobile, Beranda, halaman DIVA, dan tahun Buku Pedoman Akademik ikut berubah.
2. Perbarui materi Knowledge Base yang bergantung pada semester, seperti kalender akademik, jadwal pembayaran UKT, pengisian KRS, dan jadwal ujian.
3. Periksa materi yang ditandai `faq` atau `info_penting` pada kolom `tampil_di`, lalu sesuaikan banner **Info Penting** di Beranda.
4. Tinjau **Unmatched Queries** dan jawaban yang dinilai 👎 dari semester sebelumnya, lalu lengkapi materi yang kurang.
5. Jalankan `node --test`, lakukan [deployment](#deployment) baru, lalu uji beberapa pertanyaan pada tampilan desktop dan mobile.

### Keamanan Sistem

Langkah keamanan yang sudah diterapkan:

| Aspek | Penerapan |
| :--- | :--- |
| Kunci rahasia | Kunci API dan Supabase disimpan di Script Properties dan hanya dibaca oleh backend. Kunci tidak ditulis di kode maupun dikirim ke browser. |
| Password admin | Disimpan sebagai hash SHA-256 bersalt yang diulang berkali-kali. Password lama otomatis diubah ke format ini saat login berhasil. |
| Login admin | Pesan gagal login sama untuk email tidak terdaftar dan password salah, sehingga email terdaftar tidak bisa ditebak. Dibatasi 5 kali gagal per email dan 30 percobaan untuk semua email dalam 15 menit. |
| Sesi admin | Disimpan di CacheService dengan token acak. Setiap fungsi admin memeriksa token pada backend. |
| Fungsi editor | Fungsi diagnosis, migrasi, dan pembuatan ulang embedding hanya berjalan bila dijalankan dari editor Apps Script oleh akun pemilik deployment. |
| Pesan error | Pengguna hanya melihat pesan umum. Detail error dicatat di log eksekusi Apps Script. |
| Tampilan jawaban | Teks dari Knowledge Base dan pengguna di-escape. HTML jawaban DIVA disaring sehingga hanya tag format dasar dan tautan `http`/`https` yang ditampilkan. |

Hal yang perlu dijaga:

- Membatasi hak akses administrator dan menonaktifkan akun yang tidak dipakai (kolom Status = `Nonaktif`).
- Tidak menulis kredensial rahasia secara langsung dalam kode sumber, karena repository ini bersifat publik.
- Fungsi Apps Script yang namanya tidak diakhiri garis bawah (`_`) dapat dipanggil dari browser. Fungsi baru yang mengubah data harus memeriksa sesi admin.

### Pemecahan Masalah

Fungsi pada kolom Langkah dijalankan dari editor Apps Script, lalu hasilnya dibaca di log eksekusi.

| Gejala | Kemungkinan Penyebab | Langkah |
| :--- | :--- | :--- |
| DIVA selalu menjawab bahwa informasi belum tersedia | Kunci API belum terisi, koneksi Supabase gagal, atau materi belum memiliki embedding. | Jalankan `checkSecretsConfigured()` dan `testSupabaseConnection()`. Bila keduanya berhasil, jalankan `generateVectorsForKnowledgeBase()`. |
| DIVA sangat lambat | Salah satu tahap, misalnya Gemini atau Supabase, membutuhkan waktu lama. | Buka **Eksekusi**, lalu baca baris `DIVA durasi ms` untuk melihat tahap yang paling lama (lihat [Pemeliharaan Sistem](#pemeliharaan-sistem)). |
| Link website tidak dapat dibuka | Deployment lama sudah dihapus. | Gunakan link terbaru pada baris **Web App** di [Informasi Website](#informasi-website). |
| Login admin ditolak walaupun password benar | Batas percobaan login tercapai, atau status akun `Nonaktif`. | Tunggu 15 menit, lalu periksa kolom Status pada sheet `Admin_Users`. |
| Materi yang diubah langsung di Supabase belum dipakai DIVA | Knowledge Base disimpan di cache selama 10 menit. Perubahan melalui Dashboard Admin langsung mengosongkan cache, sedangkan perubahan langsung di Supabase tidak. | Tunggu 10 menit, atau jalankan `clearKBCache()`. |
| Perubahan kode belum terlihat di website | Kode sudah di-push, tetapi belum dibuat deployment baru. | Lakukan [deployment](#deployment) baru, lalu buka URL yang baru. |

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
9. [README_MODULARISASI.md](README_MODULARISASI.md), [README_PENERAPAN_DIVA.md](README_PENERAPAN_DIVA.md), [README_SUPABASE_STAGE2.md](README_SUPABASE_STAGE2.md) — Catatan perubahan tahap modularisasi Dashboard Admin, identitas DIVA, dan perpindahan Knowledge Base ke Supabase.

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