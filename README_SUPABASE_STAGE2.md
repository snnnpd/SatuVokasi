# SatuVokasi — Integrasi Knowledge Base Supabase (Tahap 2)

## Ringkasan

Tahap ini mengalihkan sumber aktif materi Knowledge Base dari Google Spreadsheet ke tabel Supabase `public.knowledge_base`.

Data berikut tetap berada di Google Spreadsheet:
- `Admin_Users` / data autentikasi admin
- `Admin_Knowledge_Files` / riwayat pelatihan
- `Chat_Logs`
- `Unmatched_Queries`
- data feedback dan log lain yang bukan materi KB

Google Spreadsheet tidak dihapus dan data KB lama tetap dipertahankan sebagai arsip/cadangan.

## File yang berubah

1. `SupabaseKnowledgeBase.js` — modul repository baru untuk membaca, mencari, menambah, memperbarui, menghapus, dan menyinkronkan embedding KB di Supabase.
2. `KnowledgeBase.js` — pembacaan KB/cache dan penambahan KB diarahkan ke Supabase. Statistik dan analitik yang memakai `getCachedKnowledgeBase()` otomatis membaca Supabase.
3. `TrainingHistory.js` — edit dan hapus record riwayat tetap menulis ke Spreadsheet, tetapi materi KB terkait diperbarui/dihapus di Supabase. Pengisian data lama pada riwayat juga mengambil materi dari Supabase.
4. `SemanticEngine.js` — fungsi `generateVectorsForKnowledgeBase()` dan `regenerateAllVectors()` kini menyinkronkan embedding pada Supabase.
5. `SupabaseClient.js` dan `SupabaseMigration.js` — komentar disesuaikan dengan arsitektur tahap 2; mekanisme request dan migrasi sebelumnya tetap dipertahankan.

## Prasyarat

- Script Properties `SUPABASE_URL` dan `SUPABASE_SECRET_KEY` sudah terisi benar.
- Tabel `knowledge_base` memiliki kolom: `id`, `source_sheet`, `category`, `intent`, `keywords`, `question`, `answer`, `variations`, `display`, `file_url`, `file_name`, `links`, `embedding` (vector 768), `embedding_model`, `embedding_hash`, `created_at`, `updated_at`.
- Kolom `id` merupakan primary key; `question` dan `answer` NOT NULL.
- API secret key hanya disimpan di Script Properties backend, tidak di HTML/browser.

## Penerapan

1. Buat file Script baru bernama `SupabaseKnowledgeBase` di Apps Script dan salin isinya dari ZIP.
2. Ganti isi file `KnowledgeBase.js`, `TrainingHistory.js`, `SemanticEngine.js`, dan `SupabaseClient.js` dengan versi dari ZIP.
3. Perbarui `SupabaseMigration.js` jika ingin menyamakan komentar dokumentasi.
4. Simpan proyek Apps Script.
5. Jalankan `testSupabaseConnection()`.
6. Jalankan fungsi diagnostik `diagnoseSupabaseKnowledgeBaseRead()` yang tersedia di `SupabaseKnowledgeBase.js` (hasil hanya jumlah record, jumlah embedding, dan sampel ID; tidak mencetak isi jawaban).
7. Deploy versi Web App terbaru setelah pengujian server berhasil.

## Pengujian fungsional yang disarankan

Lakukan dengan akun admin dan data uji yang aman:

1. Buka chatbot desktop dan mobile; ajukan pertanyaan yang diketahui ada di KB.
2. Ajukan pertanyaan yang belum ada untuk memastikan unmatched flow tetap berjalan.
3. Tambahkan satu materi KB dari halaman Latih Model AI; pastikan record baru muncul pada Supabase dan riwayat pelatihan muncul pada Spreadsheet.
4. Edit record pelatihan; pastikan `question`, `answer`, `category`, `keywords`, variasi, dan embedding pada Supabase ikut diperbarui.
5. Hapus record uji; pastikan record KB terhapus di Supabase dan riwayatnya terhapus di Spreadsheet.
6. Uji optimasi jawaban dari feedback mahasiswa.
7. Jalankan `generateVectorsForKnowledgeBase()` jika ada materi yang belum memiliki embedding.

## Catatan penting

- Tahap ini tidak menghapus atau memodifikasi sheet KB lama.
- Jika permintaan Supabase gagal, operasi akan mengembalikan pesan gagal dan tidak diam-diam beralih membaca Spreadsheet. Ini mencegah hasil chatbot bercampur dari dua sumber yang berbeda.
- Operasi yang melibatkan Supabase dan Spreadsheet tidak dapat menjadi satu transaksi database atomik. Kode penambahan KB melakukan rollback materi Supabase jika penulisan riwayat gagal; penghapusan record juga mencoba memulihkan materi jika penghapusan riwayat gagal.
- File pendukung tetap disimpan di Google Drive; metadata file dan tautannya disimpan pada Supabase serta riwayat Spreadsheet.
