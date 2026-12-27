// ============================================================================
// KONFIGURASI UTAMA DIVA — DIGITAL INTERACTIVE VOCATIONAL ASSISTANT
// ============================================================================
// Semester berjalan: ubah di sini saja, semua tampilan desktop & mobile ikut berubah.
const ACADEMIC_SEMESTER = "Ganjil 2026/2027";

const SPREADSHEET_ID = "1PdTKI0h5fMwpTFupVtYRq39i9aXaRByfSpSOGiAb6Ds";

// Kunci API TIDAK ditulis langsung di kode. Simpan di:
// Project Settings > Script properties, dengan nama:
//   GEMINI_API_KEY                 (Vector Embedding & Gemini)
//   GOOGLE_SEARCH_API_KEY          (opsional, Web Fallback)
//   GOOGLE_SEARCH_ENGINE_ID        (opsional, Web Fallback)
//   SUPABASE_URL                   (URL proyek Supabase)
//   SUPABASE_PUBLISHABLE_KEY       (kunci publik; disimpan untuk referensi)
//   SUPABASE_SECRET_KEY            (khusus backend Apps Script; JANGAN dibagikan)
//
// SUPABASE_SECRET_KEY memiliki hak akses tinggi dan tidak boleh ditanam di
// HTML, JavaScript sisi browser, atau dikirim ke pengguna.
function getSecret_(name) {
  try {
    return String(PropertiesService.getScriptProperties().getProperty(name) || "").trim();
  } catch (e) {
    return "";
  }
}

// Nama konstanta dipertahankan agar file lain tidak perlu diubah.
const GEMINI_API_KEY = getSecret_("GEMINI_API_KEY");
const GOOGLE_SEARCH_API_KEY = getSecret_("GOOGLE_SEARCH_API_KEY");
const GOOGLE_SEARCH_ENGINE_ID = getSecret_("GOOGLE_SEARCH_ENGINE_ID");

/**
 * Mengambil konfigurasi Supabase dari Script Properties.
 * Fungsi ini sengaja tidak mengembalikan secret key ke sisi browser.
 *
 * @return {{url:string, publishableKey:string, secretKey:string}}
 */
function getSupabaseConfig_() {
  const rawUrl = getSecret_("SUPABASE_URL");
  return {
    url: rawUrl.replace(/\/+$/, ""),
    publishableKey: getSecret_("SUPABASE_PUBLISHABLE_KEY"),
    secretKey: getSecret_("SUPABASE_SECRET_KEY")
  };
}

// Jalankan manual dari editor untuk memeriksa konfigurasi.
// Nilai maupun isi kunci tidak pernah dicetak ke log.
function checkSecretsConfigured() {
  requireEditor_();
  Logger.log("GEMINI_API_KEY               : " + (GEMINI_API_KEY ? "✅ terisi (" + GEMINI_API_KEY.length + " karakter)" : "❌ BELUM diisi"));
  Logger.log("GOOGLE_SEARCH_API_KEY        : " + (GOOGLE_SEARCH_API_KEY ? "✅ terisi" : "➖ kosong (opsional)"));
  Logger.log("GOOGLE_SEARCH_ENGINE_ID      : " + (GOOGLE_SEARCH_ENGINE_ID ? "✅ terisi" : "➖ kosong (opsional)"));

  const supabase = getSupabaseConfig_();
  Logger.log("SUPABASE_URL                 : " + (supabase.url ? "✅ terisi" : "❌ BELUM diisi"));
  Logger.log("SUPABASE_PUBLISHABLE_KEY     : " + (supabase.publishableKey ? "✅ terisi" : "➖ kosong (tidak dipakai untuk akses backend)"));
  Logger.log("SUPABASE_SECRET_KEY          : " + (supabase.secretKey ? "✅ terisi" : "❌ BELUM diisi"));
}
