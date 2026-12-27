// ============================================================================
// PEMAHAMAN PERTANYAAN DENGAN GEMINI (QUERY REWRITING)
// ============================================================================
// Gemini hanya MENULIS ULANG pertanyaan menjadi bentuk baku + keywords.
// Gemini TIDAK menjawab: jawaban tetap diambil dari Knowledge Base.
// Jika panggilan gagal, fungsi mengembalikan null dan chatbot memakai pencarian Opsi 2.

const QU_CONFIG = {
  ENABLED: true,                    // false = matikan Opsi 3 (kembali ke perilaku Opsi 2)
  MODEL: "gemini-4-hydrogen",       // jika ditolak, model pengganti dicari otomatis (lihat discoverFlashModel_)
  SKIP_IF_FINAL_AT_LEAST: 0.60,     // jika pencarian cepat sudah seyakin ini, Gemini tidak dipanggil
  CACHE_SECONDS: 21600,             // hasil penulisan ulang dicache 6 jam
  MAX_QUERY_CHARS: 500,
  MAX_KEYWORDS: 8,
  MAX_OUTPUT_TOKENS: 1024
};

const QU_SYSTEM_PROMPT =
  "Anda adalah modul pemahaman pertanyaan untuk chatbot layanan akademik Sekolah Vokasi IPB University. " +
  "Tugas Anda HANYA menulis ulang pertanyaan mahasiswa menjadi satu kalimat pertanyaan baku, jelas, dan formal " +
  "dalam bahasa Indonesia. JANGAN menjawab pertanyaan.\n" +
  "Aturan:\n" +
  "1. Pertahankan singkatan dan istilah akademik apa adanya (UTS, UAS, KRS, UKT, SKS, IPK, MBKM, TA, PKL, KPS, SIMAK, nama prodi) beserta angka.\n" +
  "2. Ubah bahasa gaul, typo, dan singkatan informal menjadi baku (contoh: kpn=kapan, gmn=bagaimana, sm=dan, sem=semester, bs=bisa, ga=tidak).\n" +
  "3. Jika pertanyaan memuat beberapa hal, gabungkan dalam satu kalimat tanpa menghilangkan hal apa pun.\n" +
  "4. Jangan menambahkan informasi, asumsi, atau nama yang tidak ada di pertanyaan asli.\n" +
  "5. keywords: 3 sampai 8 kata kunci inti dalam huruf kecil, boleh menyertakan sinonim umum istilah akademik tersebut.\n" +
  "6. intent: label singkat snake_case yang menggambarkan maksud pertanyaan (contoh: jadwal_ujian, syarat_presensi, prosedur_cuti).\n" +
  "7. is_academic: false jika pertanyaan bukan seputar akademik/kampus (sapaan, obrolan umum, permintaan di luar layanan kampus).";

// Alasan terakhir understandQuery_() mengembalikan null (dibaca oleh testQueryUnderstanding)
let QU_LAST_ERROR_ = "";

function getQueryModel_() {
  const override = CacheService.getScriptCache().get("QU_MODEL_OVERRIDE");
  return override || QU_CONFIG.MODEL;
}

// Mengambil daftar model yang tersedia untuk API key ini.
function fetchAvailableModels_() {
  const res = UrlFetchApp.fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=${GEMINI_API_KEY}`,
    { method: "get", muteHttpExceptions: true }
  );
  if (res.getResponseCode() !== 200) {
    QU_LAST_ERROR_ = "Gagal mengambil daftar model: HTTP " + res.getResponseCode() + " " + res.getContentText().substring(0, 200);
    Logger.log(QU_LAST_ERROR_);
    return [];
  }
  const models = JSON.parse(res.getContentText()).models || [];
  return models
    .filter(m => (m.supportedGenerationMethods || []).includes("generateContent"))
    .map(m => String(m.name).replace(/^models\//, ""));
}

// Memilih model "flash" teks dengan versi tertinggi. Utamakan yang stabil
// (bukan preview/lite/exp); jika tidak ada, longgarkan filter.
function discoverFlashModel_() {
  try {
    const names = fetchAvailableModels_();
    const versionOf = n => {
      const m = n.match(/^gemini-(\d+(?:\.\d+)?)-flash/);
      return m ? parseFloat(m[1]) : -1;
    };
    const base = names.filter(n => /^gemini-\d+(\.\d+)?-flash/.test(n) &&
                                   !/image|tts|live|audio|native|embedding|robotics|computer/.test(n));
    let pool = base.filter(n => !/lite|preview|exp/.test(n));
    if (!pool.length) pool = base;
    pool.sort((a, b) => (versionOf(b) - versionOf(a)) || (a.length - b.length));
    return pool.length ? pool[0] : null;
  } catch (e) {
    QU_LAST_ERROR_ = "Gagal mencari model pengganti: " + e.message;
    Logger.log(QU_LAST_ERROR_);
    return null;
  }
}

// Mengembalikan {json, model} atau null
function callQueryUnderstandingApi_(userQuery) {
  let model = getQueryModel_();
  let withThinking = true;
  let discovered = false;

  const buildPayload = function() {
    const generationConfig = {
      temperature: 0,
      maxOutputTokens: QU_CONFIG.MAX_OUTPUT_TOKENS,
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          canonical_question: { type: "STRING" },
          keywords: { type: "ARRAY", items: { type: "STRING" } },
          intent: { type: "STRING" },
          is_academic: { type: "BOOLEAN" }
        },
        required: ["canonical_question", "keywords", "intent", "is_academic"]
      }
    };
    // Tugas ini sederhana: matikan "thinking" agar lebih cepat (dilepas otomatis jika model menolak)
    if (withThinking) generationConfig.thinkingConfig = { thinkingBudget: 0 };

    return {
      systemInstruction: { parts: [{ text: QU_SYSTEM_PROMPT }] },
      contents: [{ role: "user", parts: [{ text: "Pertanyaan mahasiswa: " + userQuery }] }],
      generationConfig: generationConfig
    };
  };

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
      const startedAt = Date.now();
      const response = UrlFetchApp.fetch(url, {
        method: "post",
        contentType: "application/json",
        payload: JSON.stringify(buildPayload()),
        muteHttpExceptions: true
      });
      const elapsedMs = Date.now() - startedAt;
      const code = response.getResponseCode();
      const body = response.getContentText();

      Logger.log(`QueryUnderstanding: panggilan Gemini (${model}) selesai dalam ${elapsedMs} ms, HTTP ${code}`);

      if (code === 200) return { json: JSON.parse(body), model: model };

      QU_LAST_ERROR_ = `HTTP ${code} (model ${model}): ${body.substring(0, 300)}`;
      Logger.log("QueryUnderstanding " + QU_LAST_ERROR_);

      // Model menolak thinkingConfig -> coba lagi tanpa itu
      if (code === 400 && withThinking && /thinking/i.test(body)) {
        withThinking = false;
        continue;
      }

      // Model tidak ditemukan / sudah tidak tersedia -> cari model pengganti sekali saja
      const modelGone = code === 404 || (/no longer available|is not found|not supported for generatecontent|deprecated/i.test(body));
      if (modelGone && !discovered) {
        discovered = true;
        const found = discoverFlashModel_();
        if (found && found !== model) {
          Logger.log("QueryUnderstanding: memakai model pengganti '" + found + "'");
          model = found;
          try { CacheService.getScriptCache().put("QU_MODEL_OVERRIDE", found, 21600); } catch (e) {}
          continue;
        }
        return null;
      }

      if (code === 429 || code >= 500) {
        Utilities.sleep(800);
        continue;
      }
      return null;
    } catch (err) {
      QU_LAST_ERROR_ = "Exception: " + err.message;
      Logger.log("QueryUnderstanding error: " + err.message);
    }
  }
  return null;
}

function extractResponseText_(apiJson) {
  return apiJson.candidates[0].content.parts.map(p => p.text || "").join("");
}

function parseQueryUnderstanding_(apiJson) {
  let text = "";
  try {
    text = extractResponseText_(apiJson);
    const clean = text.replace(/```json|```/g, "").trim();
    const obj = JSON.parse(clean);

    const canonical = String(obj.canonical_question || "").trim();
    if (canonical.length < 3 || canonical.length > 300) {
      QU_LAST_ERROR_ = "Versi baku kosong/terlalu panjang: " + canonical.substring(0, 100);
      return null;
    }

    const keywords = (Array.isArray(obj.keywords) ? obj.keywords : [])
      .map(k => String(k).trim().toLowerCase())
      .filter(k => k.length >= 2 && k.length <= 40)
      .slice(0, QU_CONFIG.MAX_KEYWORDS);

    return {
      canonical: canonical,
      keywords: keywords,
      intent: String(obj.intent || "").trim(),
      isAcademic: obj.is_academic !== false
    };
  } catch (e) {
    QU_LAST_ERROR_ = "Gagal membaca respons (kemungkinan terpotong): " + e.message + " | teks: " + String(text).substring(0, 200);
    Logger.log("QueryUnderstanding " + QU_LAST_ERROR_);
    return null;
  }
}

// Mengembalikan {canonical, keywords, intent, vector} atau null bila tidak tersedia/tidak relevan.
function understandQuery_(rawQuery) {
  QU_LAST_ERROR_ = "";
  if (!QU_CONFIG.ENABLED) { QU_LAST_ERROR_ = "QU_CONFIG.ENABLED = false"; return null; }
  if (!isEmbeddingConfigured_()) { QU_LAST_ERROR_ = "GEMINI_API_KEY belum diisi"; return null; }

  const query = String(rawQuery || "").trim().substring(0, QU_CONFIG.MAX_QUERY_CHARS);
  if (query.length < 2) { QU_LAST_ERROR_ = "Pertanyaan terlalu pendek"; return null; }

  const cache = CacheService.getScriptCache();
  const cacheKey = "QU_" + textHash_(QU_CONFIG.MODEL + "|" + query.toLowerCase());

  let parsed = null;
  const hit = cache.get(cacheKey);
  if (hit) {
    try { parsed = JSON.parse(hit); } catch (e) { parsed = null; }
  }

  if (!parsed) {
    const result = callQueryUnderstandingApi_(query);
    if (!result) return null;
    parsed = parseQueryUnderstanding_(result.json);
    if (!parsed) return null;
    try { cache.put(cacheKey, JSON.stringify(parsed), QU_CONFIG.CACHE_SECONDS); } catch (e) {}
  }

  // Pertanyaan di luar topik akademik tidak perlu versi baku: cukup pakai pertanyaan asli
  if (!parsed.isAcademic) {
    QU_LAST_ERROR_ = "Gemini menilai pertanyaan ini NON-AKADEMIK (is_academic=false)";
    return null;
  }

  // Embedding versi baku (di-cache oleh getEmbedding_)
  const embedStartedAt = Date.now();
  parsed.vector = getEmbedding_(parsed.canonical, "RETRIEVAL_QUERY");
  Logger.log(`QueryUnderstanding: embedding versi baku selesai dalam ${Date.now() - embedStartedAt} ms`);
  return parsed;
}

// ----------------------------------------------------------------------------
// ALAT DIAGNOSIS (jalankan manual dari editor Apps Script, lalu lihat log)
// ----------------------------------------------------------------------------
function testQueryUnderstanding() {
  requireEditor_();
  if (!isEmbeddingConfigured_()) {
    Logger.log("❌ GEMINI_API_KEY belum diisi di Config.gs");
    return;
  }
  const samples = [
    "kpn sih uts sm uas sem ini?",
    "gmn caranya ngurus cuti kuliah",
    "Kapan UTS dan UAS dilaksanakan pada semester ini"
  ];

  samples.forEach(q => {
    QU_LAST_ERROR_ = "";
    Logger.log("────────────────────────────────");
    Logger.log("Pertanyaan: " + q);
    const result = callQueryUnderstandingApi_(q);
    if (!result) {
      Logger.log("❌ GAGAL memanggil Gemini. Penyebab: " + (QU_LAST_ERROR_ || "(tidak diketahui, lihat baris 'QueryUnderstanding' di atas)"));
      return;
    }
    Logger.log("Model yang dipakai: " + result.model);
    try { Logger.log("Respons mentah: " + extractResponseText_(result.json).substring(0, 500)); } catch (e) {
      Logger.log("Respons tidak berisi teks: " + JSON.stringify(result.json).substring(0, 500));
    }
    const parsed = parseQueryUnderstanding_(result.json);
    if (!parsed) {
      Logger.log("❌ Respons diterima tetapi gagal dibaca: " + QU_LAST_ERROR_);
      return;
    }
    Logger.log("✅ BERHASIL: " + JSON.stringify(parsed));
  });
}

// Mencetak model teks yang tersedia untuk API key Anda
function listGeminiModels() {
  requireEditor_();
  const names = fetchAvailableModels_();
  Logger.log("Model yang mendukung generateContent (" + names.length + "):\n" + names.join("\n"));
  Logger.log("Model flash yang akan dipilih otomatis bila model utama ditolak: " + discoverFlashModel_());
}