// ============================================================================
// SATUVOKASI - SUPABASE CLIENT (SERVER-SIDE GOOGLE APPS SCRIPT)
// ============================================================================
// Modul ini menyediakan lapisan komunikasi backend ke Supabase.
// Knowledge Base aktif dikelola melalui SupabaseKnowledgeBase.js; data admin,
// riwayat pelatihan, chat log, dan feedback tetap menggunakan Spreadsheet.
// Secret key hanya digunakan di server Apps Script dan tidak dikirim ke browser.
// ============================================================================

const SUPABASE_REST_PATH_ = "/rest/v1";

/**
 * Memastikan konfigurasi backend Supabase tersedia.
 * Secret key hanya dibaca di lingkungan server Apps Script.
 */
function requireSupabaseConfig_() {
  if (typeof getSupabaseConfig_ !== "function") {
    throw new Error("Fungsi getSupabaseConfig_ tidak ditemukan. Periksa Config.js.");
  }

  const config = getSupabaseConfig_();
  if (!config.url) {
    throw new Error("SUPABASE_URL belum diatur pada Script Properties.");
  }
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(config.url)) {
    throw new Error("Format SUPABASE_URL tidak valid. Gunakan URL proyek Supabase HTTPS.");
  }
  if (!config.secretKey) {
    throw new Error("SUPABASE_SECRET_KEY belum diatur pada Script Properties. Tambahkan Secret Key pada backend Apps Script.");
  }

  return config;
}

/**
 * Membentuk header REST API. Secret key tidak pernah dikembalikan ke browser.
 */
function getSupabaseHeaders_() {
  const config = requireSupabaseConfig_();
  // Supabase API keys baru (sb_secret_*) bukan JWT.
  // Kirim hanya melalui apikey, jangan melalui Authorization: Bearer.
  return {
    "apikey": config.secretKey,
    "Content-Type": "application/json",
    "Accept": "application/json"
  };
}

/**
 * Mengirim permintaan ke Supabase REST API.
 *
 * @param {string} path Path relatif, misalnya /knowledge_base?select=id&limit=1
 * @param {Object=} options Opsi UrlFetchApp dan metadata request.
 * @return {*} Hasil JSON, atau teks bila respons bukan JSON.
 */
function supabaseRequest_(path, options) {
  const config = requireSupabaseConfig_();
  const requestPath = String(path || "").trim();

  // Batasi request pada REST API milik proyek yang sudah dikonfigurasi.
  if (!requestPath || requestPath.charAt(0) !== "/" || requestPath.indexOf("//") === 0 || /^https?:/i.test(requestPath)) {
    throw new Error("Path Supabase tidak valid. Gunakan path relatif REST API.");
  }

  const url = config.url + SUPABASE_REST_PATH_ + requestPath;
  const opts = options || {};
  const requestHeaders = Object.assign({}, getSupabaseHeaders_(), opts.headers || {});
  const fetchOptions = {
    method: String(opts.method || "get").toLowerCase(),
    headers: requestHeaders,
    muteHttpExceptions: true,
    followRedirects: true,
    validateHttpsCertificates: true,
    escaping: false
  };

  if (opts.payload !== undefined && opts.payload !== null) {
    fetchOptions.payload = typeof opts.payload === "string"
      ? opts.payload
      : JSON.stringify(opts.payload);
  }
  if (opts.contentType) {
    fetchOptions.contentType = opts.contentType;
  }

  let response;
  try {
    response = UrlFetchApp.fetch(url, fetchOptions);
  } catch (error) {
    throw new Error("Tidak dapat menghubungi Supabase: " + (error && error.message ? error.message : error));
  }

  const statusCode = response.getResponseCode();
  const responseText = response.getContentText();
  let responseBody = null;

  if (responseText) {
    try {
      responseBody = JSON.parse(responseText);
    } catch (parseError) {
      responseBody = responseText;
    }
  }

  if (statusCode < 200 || statusCode >= 300) {
    let detail = "";
    if (responseBody && typeof responseBody === "object") {
      detail = responseBody.message || responseBody.error_description || responseBody.error || responseBody.hint || JSON.stringify(responseBody);
    } else {
      detail = String(responseBody || "Respons kosong");
    }
    throw new Error("Supabase REST API gagal (HTTP " + statusCode + "): " + detail);
  }

  return responseBody;
}

/**
 * Pemeriksaan koneksi aman dan read-only ke tabel knowledge_base.
 * Jalankan fungsi publik ini secara manual dari Apps Script Editor.
 * Fungsi tidak mencetak URL lengkap, key, maupun isi materi KB.
 */
function testSupabaseConnection() {
  requireEditor_();
  try {
    const rows = supabaseRequest_("/knowledge_base?select=id&limit=1", {
      method: "get"
    });

    const rowCount = Array.isArray(rows) ? rows.length : 0;
    const result = {
      success: true,
      message: "Koneksi Supabase berhasil dan tabel knowledge_base dapat diakses.",
      table: "knowledge_base",
      sampleRowsReturned: rowCount
    };

    Logger.log(JSON.stringify(result));
    return result;
  } catch (error) {
    const result = {
      success: false,
      message: error && error.message ? error.message : String(error)
    };
    Logger.log(JSON.stringify(result));
    return result;
  }
}

/**
 * Helper diagnostik: memeriksa keberadaan properti konfigurasi tanpa
 * menampilkan nilai kredensial.
 */
function checkSupabaseConfiguration() {
  requireEditor_();
  try {
    const config = getSupabaseConfig_();
    const result = {
      urlConfigured: !!config.url,
      publishableKeyConfigured: !!config.publishableKey,
      secretKeyConfigured: !!config.secretKey
    };
    Logger.log(JSON.stringify(result));
    return result;
  } catch (error) {
    const result = {
      success: false,
      message: error && error.message ? error.message : String(error)
    };
    Logger.log(JSON.stringify(result));
    return result;
  }
}
