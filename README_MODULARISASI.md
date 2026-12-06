# SatuVokasi — struktur modular

## Dashboard Admin

`AdminDashboard.html` sekarang menjadi entry point/orchestrator. Isi sebelumnya dipisahkan tanpa mengubah isi CSS, markup, atau JavaScript:

- `AdminDashboardStyles.html` — seluruh CSS Dashboard Admin.
- `AdminDashboardMarkup.html` — seluruh markup/topbar, halaman, dan modal.
- `AdminDashboardCore.html` — state global, autentikasi sesi, navigasi tab, dan pemuatan analytics.
- `AdminDashboardFeedback.html` — KPI feedback dan pengelolaan jawaban kurang membantu.
- `AdminDashboardCharts.html` — renderer grafik dashboard.
- `AdminDashboardInsights.html` — Actionable Insights, jawab langsung, dan penghapusan pertanyaan.
- `AdminDashboardTraining.html` — validasi tautan dan pengiriman form Latih Model AI.
- `AdminDashboardHistory.html` — daftar, filter, lihat, edit, dan hapus riwayat pelatihan.

Partial dipanggil menggunakan `includeTemplate()` agar pemanggilan bertingkat dievaluasi oleh HtmlService. Helper `include()` yang lama tidak diubah.

## Halaman Bantuan Mobile

`ViewBantuan.html` dihapus dan pemanggilannya di `Index.html` dihapus. `BottomNav.html` pada sumber sudah berisi tiga menu: Beranda, Chatbot, dan FAQ.

## Catatan pemeliharaan

File lain tidak dihapus karena pada pemeriksaan sumber belum ada bukti kuat bahwa file tersebut tidak digunakan. Penghapusan yang tidak terverifikasi berisiko memutus routing atau fungsi backend Apps Script.


## Perbaikan handoff dashboard (25 November 2026)

- `doGet(e)` menangkap `handoff` dan `return` sebelum template dievaluasi.
- Nilai `HANDOFF_CODE` disisipkan server-side ke `AdminDashboardPage.html`.
- `AdminDashboardPage.html` memuat partial dashboard secara langsung, bukan melalui orchestrator bertingkat.
- Fungsi `openFullAdminPortal` diekspos eksplisit melalui `window`.
- Kode handoff diverifikasi melalui `consumeAdminDashboardHandoff()` dan tidak dibaca dari `window.location.search`.
- Navigasi menuju dashboard dilakukan satu kali.


## Pembaruan fitur (26 November 2026)

- `AdminDashboardChatbot.html` — modal chatbot yang dibuka melalui floating button Dashboard Admin. Modul ini memanggil `askChatbot()` yang sama dengan chatbot Mobile; jalur Desktop `askBot()` juga meneruskan ke mesin tersebut.
- `KnowledgeBase.js` — menyediakan status tahapan pelatihan melalui Script Cache (`getAdminTrainingProgress`) agar loading bar dapat menampilkan progres dari proses server.
- `AdminDashboardTraining.html`, `AdminDashboardMarkup.html`, dan `AdminDashboardStyles.html` — menampilkan indikator progress langsung setelah tombol Latih Model ditekan, lalu memperbarui persentase berdasarkan tahapan backend; pilihan “Tampilkan di Website” dihapus dari formulir pelatihan.
- `ViewChat.html`, `DeskViewEdubot.html`, dan `DeskChat.html` — kontrol lampiran file serta speech-to-text di chatbot pengguna dihilangkan; pertanyaan dikirim sebagai teks.
- `DeskData.html` dan `DeskApp.html` — daftar Pertanyaan Terpopuler Desktop disamakan dengan tujuh topik pada chatbot Mobile.
