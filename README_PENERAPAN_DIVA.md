# Pembaruan Identitas DIVA — SatuVokasi

Paket ini berisi 18 file lengkap yang mengalami perubahan identitas dari EduBot/Chatbot SatuVokasi menjadi DIVA.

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
1. Cadangkan proyek Apps Script yang sedang aktif.
2. Ganti isi file yang namanya sama dengan file dalam paket ini.
3. Jangan menghapus atau mengganti nama file lain.
4. Simpan seluruh perubahan, lalu deploy versi baru Web App.
5. Uji tampilan mobile, desktop, login admin, dashboard admin, dan pengiriman pertanyaan ke DIVA.

Paket `SatuVokasi-DIVA-FullProject.zip` juga disediakan sebagai proyek lengkap dengan 18 file tersebut sudah diterapkan.
