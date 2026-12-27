// ============================================================================
// FITUR SEMANTIC SEARCH & VECTOR EMBEDDING (GEMINI API + COSINE SIMILARITY)
// ============================================================================

// text-embedding-004 sudah dimatikan Google (14 Jan 2026). Jika model di bawah
// suatu saat dipensiunkan, cukup ubah konstanta ini lalu jalankan
// generateVectorsForKnowledgeBase() untuk membuat ulang semua vektor.
const EMBEDDING_MODEL = "gemini-embedding-001";
const EMBEDDING_DIM = 768; // 768 dimensi agar muat di 1 sel Google Sheets (maks 50.000 karakter)
const EMBEDDING_BATCH_SIZE = 20;
const VECTOR_SKIPPED_SHEETS = ["Admin_Users", "Admin_Knowledge_Files", "Unmatched_Queries", "Chat_Logs"];

function isEmbeddingConfigured_() {
  return !!GEMINI_API_KEY && !GEMINI_API_KEY.includes("YOUR_");
}

function textHash_(text) {
  const raw = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, String(text), Utilities.Charset.UTF_8);
  return raw.map(byte => ('0' + (byte & 0xFF).toString(16)).slice(-2)).join('');
}

// Normalisasi L2 + pembulatan agar ukuran vektor kecil dan skor cosine konsisten
function finalizeVector_(values) {
  if (!values || !values.length) return null;
  let norm = 0;
  for (let i = 0; i < values.length; i++) norm += values[i] * values[i];
  norm = Math.sqrt(norm) || 1;
  return values.map(v => Math.round((v / norm) * 1e6) / 1e6);
}

function callEmbeddingApi_(endpoint, payload) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${EMBEDDING_MODEL}:${endpoint}?key=${GEMINI_API_KEY}`;
  const options = {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = UrlFetchApp.fetch(url, options);
      const code = response.getResponseCode();
      const body = response.getContentText();
      if (code === 200) return JSON.parse(body);

      Logger.log("Embedding API HTTP " + code + ": " + body.substring(0, 300));
      if (code === 429 || code >= 500) {
        Utilities.sleep(1000 * (attempt + 1));
        continue;
      }
      return null;
    } catch (err) {
      Logger.log("Error memanggil Embedding API: " + err.message);
      Utilities.sleep(500);
    }
  }
  return null;
}

// taskType: "RETRIEVAL_QUERY" untuk pertanyaan pengguna, "RETRIEVAL_DOCUMENT" untuk data KB
function getEmbedding_(text, taskType) {
  if (!text || !isEmbeddingConfigured_()) return null;

  const type = taskType || "RETRIEVAL_DOCUMENT";
  const clean = String(text).trim().substring(0, 6000);
  if (!clean) return null;

  // Embedding pertanyaan yang sama tidak perlu dihitung ulang
  const cache = CacheService.getScriptCache();
  const cacheKey = (type === "RETRIEVAL_QUERY")
    ? "QE_" + EMBEDDING_DIM + "_" + textHash_(EMBEDDING_MODEL + "|" + clean)
    : null;
  if (cacheKey) {
    const hit = cache.get(cacheKey);
    if (hit) {
      try { return JSON.parse(hit); } catch (e) {}
    }
  }

  const json = callEmbeddingApi_("embedContent", {
    model: "models/" + EMBEDDING_MODEL,
    content: { parts: [{ text: clean }] },
    taskType: type,
    outputDimensionality: EMBEDDING_DIM
  });

  if (json && json.embedding && json.embedding.values) {
    const vec = finalizeVector_(json.embedding.values);
    if (vec && cacheKey) {
      try { cache.put(cacheKey, JSON.stringify(vec), 21600); } catch (e) {}
    }
    return vec;
  }
  return null;
}

function getEmbeddingsBatch_(texts, taskType) {
  const type = taskType || "RETRIEVAL_DOCUMENT";
  const results = new Array(texts.length).fill(null);
  if (!isEmbeddingConfigured_()) return results;

  for (let start = 0; start < texts.length; start += EMBEDDING_BATCH_SIZE) {
    const slice = texts.slice(start, start + EMBEDDING_BATCH_SIZE);
    const payload = {
      requests: slice.map(t => ({
        model: "models/" + EMBEDDING_MODEL,
        content: { parts: [{ text: String(t).trim().substring(0, 6000) }] },
        taskType: type,
        outputDimensionality: EMBEDDING_DIM
      }))
    };
    const json = callEmbeddingApi_("batchEmbedContents", payload);
    if (json && json.embeddings) {
      json.embeddings.forEach((emb, i) => {
        if (emb && emb.values) results[start + i] = finalizeVector_(emb.values);
      });
    }
  }
  return results;
}

// ----------------------------------------------------------------------------
// TEKS DOKUMEN & PENYIMPANAN VEKTOR
// ----------------------------------------------------------------------------
// Teks yang di-embed untuk setiap baris KB: kategori + pertanyaan + variasi + kata kunci.
// (Jawaban sengaja tidak ikut agar vektor fokus pada "topik", bukan isi panjang.)
function buildEmbeddingText(item) {
  const parts = [];
  if (item.category) parts.push("Kategori: " + item.category);
  if (item.question) parts.push("Pertanyaan: " + item.question);
  if (item.variations) {
    parts.push("Variasi pertanyaan: " + String(item.variations).split(/[|\n]+/).map(v => v.trim()).filter(Boolean).join("; "));
  }
  if (item.keywords) parts.push("Kata kunci: " + item.keywords);
  return parts.join("\n");
}

// Format sel: {"m":model,"h":hash teks,"v":[...]}
function serializeVector(values, embeddingText) {
  return JSON.stringify({ m: EMBEDDING_MODEL, h: textHash_(embeddingText), v: values });
}

// Mengembalikan {values, hash} atau null (termasuk untuk format lama / model lama)
function parseStoredVector(cell) {
  if (cell === undefined || cell === null) return null;
  const s = String(cell).trim();
  if (!s || s.charAt(0) !== "{") return null;
  try {
    const obj = JSON.parse(s);
    if (obj && obj.m === EMBEDDING_MODEL && Array.isArray(obj.v) && obj.v.length === EMBEDDING_DIM) {
      return { values: obj.v, hash: obj.h || "" };
    }
  } catch (e) {}
  return null;
}

function isVectorCurrent(cell, embeddingText) {
  const parsed = parseStoredVector(cell);
  return !!parsed && parsed.hash === textHash_(embeddingText);
}

function calculateCosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// ----------------------------------------------------------------------------
// SINKRONISASI VEKTOR (dipakai trigger & fungsi manual)
// ----------------------------------------------------------------------------
// Membuat/memperbarui vektor hanya untuk baris yang vektornya belum ada, berformat
// lama, berasal dari model lain, atau teksnya sudah berubah (hash berbeda).
function syncVectorsForSheet_(sheet, options) {
  options = options || {};
  const result = { updated: 0, failed: 0, remaining: 0 };

  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return result;

  const headers = data[0].map(h => String(h).trim().toLowerCase());
  let vectorColIdx = headers.indexOf("vector_embedding");
  if (vectorColIdx === -1) {
    sheet.getRange(1, headers.length + 1).setValue("vector_embedding");
    vectorColIdx = headers.length;
  }

  const sheetName = sheet.getName();
  const columnValues = data.slice(1).map(r => [vectorColIdx < r.length ? r[vectorColIdx] : ""]);
  const todo = [];

  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row || row.every(cell => String(cell).trim() === "")) continue;

    const item = extractKnowledge(headers, row, sheetName, i);
    if (!item.question) continue;

    const text = buildEmbeddingText(item);
    if (options.force || !isVectorCurrent(columnValues[i - 1][0], text)) {
      todo.push({ idx: i - 1, text: text });
    }
  }

  for (let start = 0; start < todo.length; start += EMBEDDING_BATCH_SIZE) {
    if (options.deadline && Date.now() > options.deadline) {
      result.remaining = todo.length - start;
      break;
    }
    const slice = todo.slice(start, start + EMBEDDING_BATCH_SIZE);
    const vectors = getEmbeddingsBatch_(slice.map(t => t.text), "RETRIEVAL_DOCUMENT");
    slice.forEach((t, k) => {
      if (vectors[k]) {
        columnValues[t.idx][0] = serializeVector(vectors[k], t.text);
        result.updated++;
      } else {
        result.failed++;
      }
    });
    Utilities.sleep(300);
  }

  if (result.updated > 0) {
    sheet.getRange(2, vectorColIdx + 1, columnValues.length, 1).setValues(columnValues);
  }
  return result;
}

function runVectorSync_(force) {
  try {
    if (typeof syncVectorsForSupabaseKnowledgeBase_ !== "function") {
      throw new Error("Modul SupabaseKnowledgeBase.js belum dimuat.");
    }
    const result = syncVectorsForSupabaseKnowledgeBase_(!!force);
    let message = `Berhasil memperbarui ${result.updated} embedding Knowledge Base di Supabase.`;
    if (result.failed > 0) message += ` ${result.failed} data gagal dibuatkan embedding.`;
    if (result.remaining > 0) message += ` Masih ada ${result.remaining} data tersisa; jalankan fungsi ini sekali lagi.`;
    if (result.updated === 0 && result.failed === 0 && result.remaining === 0) {
      message = "Seluruh embedding Knowledge Base di Supabase sudah sesuai dengan model dan teks terbaru.";
    }
    Logger.log(message);
    return { success: result.failed === 0, message: message, updated: result.updated, failed: result.failed, remaining: result.remaining, total: result.total };
  } catch (error) {
    const message = "Sinkronisasi embedding Supabase gagal: " + (error && error.message ? error.message : error);
    Logger.log(message);
    return { success: false, message: message };
  }
}

// Jalankan manual setelah mengganti model: hanya memproses baris yang belum "terbaru"
function generateVectorsForKnowledgeBase() {
  requireEditor_();
  return runVectorSync_(false);
}

// Opsional: paksa semua vektor dibuat ulang walaupun sudah terbaru
function regenerateAllVectors() {
  requireEditor_();
  return runVectorSync_(true);
}

// Diagnosis cepat: jalankan dari editor Apps Script lalu lihat log
function testEmbedding() {
  requireEditor_();
  if (!isEmbeddingConfigured_()) {
    Logger.log("❌ GEMINI_API_KEY belum diisi di Config.gs");
    return;
  }
  const vec = getEmbedding_("Kapan jadwal UTS semester ini?", "RETRIEVAL_QUERY");
  if (vec) {
    Logger.log("✅ Embedding OK, model: " + EMBEDDING_MODEL + ", dimensi: " + vec.length);
  } else {
    Logger.log("❌ Embedding GAGAL. Cek log 'Embedding API HTTP ...' di atas untuk penyebabnya (key salah / model tidak tersedia / kuota).");
  }
}