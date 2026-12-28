# Pembaruan Identitas DIVA — SatuVokasi

Catatan ini merangkum perubahan identitas EduBot/Chatbot SatuVokasi menjadi DIVA pada 18 file. Perubahan tersebut sudah ada di repository ini.

DIVA = Digital Interactive Vocational Assistant.

## File yang diperbarui
- `ViewHome.html`
- `ViewChat.html`
- `ViewFAQ.html`
- `DeskData.html`
- `DeskHeader.html`
- `DeskViewBeranda.html`
- `DeskViewEdubot.html`
- `AdminDashboardChatbot.html`
- `AdminDashboardMarkup.html`
- `AnswerGeneration.js`
- `ChatbotEngine.js`
- `DeskChat.html`
- `Formatters.js`
- `Config.js`
- `DeskViewFaq.html`
- `BottomNav.html`
- `Index.html`
- `DeskIndex.html`

## Catatan kompatibilitas
- Perubahan difokuskan pada identitas, teks antarmuka, dan persona AI.
- ID elemen, nama fungsi, nama file, rute `#edubot`, struktur integrasi, dan alur pemrosesan chatbot dipertahankan agar tidak memutus fungsi yang sudah berjalan.
- Nama internal seperti `view-edubot`, `edubot-welcome-container`, dan kelas CSS `edubot-*` sengaja tidak diubah karena menjadi pengait JavaScript/CSS dan rute desktop.
- Tidak ada perubahan pada konfigurasi API, kredensial, tabel Supabase, atau struktur Knowledge Base.

## Penerapan
Tidak ada file yang perlu disalin atau diganti secara manual. Kode di branch `main` sudah memuat perubahan ini.

Untuk memublikasikan perubahan, ikuti bagian [Deployment](README.md#deployment) pada README utama: jalankan tes otomatis, push kode ke Apps Script, lalu buat deployment baru. Setelah itu uji tampilan mobile, desktop, login admin, dashboard admin, dan pengiriman pertanyaan ke DIVA.
