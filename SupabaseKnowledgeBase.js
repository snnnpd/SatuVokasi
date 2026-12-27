// ============================================================================
// SATUVOKASI - KNOWLEDGE BASE REPOSITORY (SUPABASE)
// ============================================================================
// Sumber aktif materi KB. Riwayat pelatihan, data admin, chat log, dan feedback
// tetap disimpan pada Google Spreadsheet.
// ============================================================================

const SUPABASE_KB_TABLE_ACTIVE_ = "knowledge_base";
const SUPABASE_KB_PAGE_SIZE_ = 500;

// Konfigurasi Semantic Search Supabase
const SUPABASE_KB_SEMANTIC_RPC_ = "match_knowledge_base";
const SUPABASE_KB_SEMANTIC_DEFAULT_LIMIT_ = 20;
const SUPABASE_KB_SEMANTIC_MAX_LIMIT_ = 100;


// ============================================================================
// PARSING DAN MAPPING DATA
// ============================================================================

function parseSupabaseEmbedding_(value) {
  if (value === null || value === undefined || value === "") return null;
  if (Array.isArray(value)) return value.map(Number);

  var raw = String(value).trim();
  if (!raw) return null;

  try {
    var parsed = JSON.parse(raw);

    if (Array.isArray(parsed)) return parsed.map(Number);
    if (parsed && Array.isArray(parsed.v)) return parsed.v.map(Number);

  } catch (e) {}

  if (raw.charAt(0) === "[" && raw.charAt(raw.length - 1) === "]") {
    var body = raw.substring(1, raw.length - 1).trim();

    if (!body) return [];

    return body.split(",").map(function (part) {
      return Number(part.trim());
    });
  }

  return null;
}


function mapSupabaseKnowledgeBaseRow_(row) {
  var vector = parseSupabaseEmbedding_(row.embedding);

  if (vector && (
    vector.length !== EMBEDDING_DIM ||
    vector.some(function (n) { return !isFinite(n); })
  )) {
    vector = null;
  }

  return {
    id: String(row.id || ""),
    source_sheet: String(row.source_sheet || "Supabase"),
    category: String(row.category || "Umum"),
    intent: String(row.intent || ""),
    keywords: String(row.keywords || ""),
    question: String(row.question || ""),
    answer: String(row.answer || ""),
    variations: String(row.variations || ""),
    display: String(row.display || ""),
    file_url: String(row.file_url || ""),
    file_name: String(row.file_name || ""),
    links: String(row.links || ""),
    vector: vector,
    embedding_model: String(row.embedding_model || ""),
    embedding_hash: String(row.embedding_hash || ""),
    created_at: row.created_at || null,
    updated_at: row.updated_at || null
  };
}


// ============================================================================
// READ KNOWLEDGE BASE
// ============================================================================

function getSupabaseKnowledgeBaseData_() {
  var all = [];
  var offset = 0;

  while (true) {
    var path = "/" + SUPABASE_KB_TABLE_ACTIVE_ +
      "?select=id,source_sheet,category,intent,keywords,question,answer,variations,display,file_url,file_name,links,embedding,embedding_model,embedding_hash,created_at,updated_at" +
      "&order=created_at.asc&limit=" + SUPABASE_KB_PAGE_SIZE_ +
      "&offset=" + offset;

    var rows = supabaseRequest_(path, { method: "get" });

    if (!Array.isArray(rows)) {
      throw new Error("Respons Supabase untuk Knowledge Base tidak berbentuk daftar record.");
    }

    rows.forEach(function (row) {
      all.push(mapSupabaseKnowledgeBaseRow_(row));
    });

    if (rows.length < SUPABASE_KB_PAGE_SIZE_) break;

    offset += rows.length;
  }

  return all;
}


function getSupabaseKnowledgeBaseById_(id) {
  var cleanId = String(id || "").trim();

  if (!cleanId) return null;

  var rows = supabaseRequest_(
    "/" + SUPABASE_KB_TABLE_ACTIVE_ +
    "?select=id,source_sheet,category,intent,keywords,question,answer,variations,display,file_url,file_name,links,embedding,embedding_model,embedding_hash,created_at,updated_at" +
    "&id=eq." + encodeURIComponent(cleanId) +
    "&limit=1",
    { method: "get" }
  );

  if (!Array.isArray(rows) || !rows.length) return null;

  return mapSupabaseKnowledgeBaseRow_(rows[0]);
}


function findSupabaseKnowledgeBaseRecord_(id, question, category) {
  var cleanId = String(id || "").trim();

  if (cleanId) return getSupabaseKnowledgeBaseById_(cleanId);

  var q = String(question || "").trim().toLowerCase();
  var c = String(category || "").trim().toLowerCase();

  if (!q) return null;

  var rows = getSupabaseKnowledgeBaseData_();

  for (var i = rows.length - 1; i >= 0; i--) {
    if (String(rows[i].question || "").trim().toLowerCase() !== q) continue;

    if (!c || String(rows[i].category || "").trim().toLowerCase() === c) {
      return rows[i];
    }
  }

  return null;
}


// ============================================================================
// SEMANTIC SEARCH - SUPABASE PGVECTOR RPC
// ============================================================================

/**
 * Melakukan semantic search menggunakan PostgreSQL pgvector.
 *
 * Fungsi ini hanya mengambil ID dan similarity dari Supabase.
 * Materi KB tetap dapat dipetakan menggunakan cache Knowledge Base
 * yang sudah tersedia di Google Apps Script.
 *
 * @param {Array<number>} queryEmbedding Embedding pertanyaan pengguna.
 * @param {number=} matchCount Jumlah kandidat yang diminta.
 * @return {Array<Object>} Daftar kandidat {id, similarity}.
 */
function searchSupabaseKnowledgeBaseSemantic_(queryEmbedding, matchCount) {

  if (!Array.isArray(queryEmbedding)) {
    throw new Error("Query embedding harus berupa array.");
  }

  if (queryEmbedding.length !== EMBEDDING_DIM) {
    throw new Error(
      "Dimensi query embedding tidak sesuai. Diharapkan " +
      EMBEDDING_DIM + ", diterima " + queryEmbedding.length + "."
    );
  }

  for (var i = 0; i < queryEmbedding.length; i++) {
    if (
      typeof queryEmbedding[i] !== "number" ||
      !isFinite(queryEmbedding[i])
    ) {
      throw new Error("Query embedding mengandung nilai yang tidak valid.");
    }
  }

  var vectorLiteral = toSupabaseVectorLiteral_(queryEmbedding);

  if (!vectorLiteral) {
    throw new Error("Gagal mengonversi query embedding menjadi vector literal.");
  }

  var requestedLimit = Number(matchCount);

  if (!isFinite(requestedLimit) || requestedLimit <= 0) {
    requestedLimit = SUPABASE_KB_SEMANTIC_DEFAULT_LIMIT_;
  }

  requestedLimit = Math.floor(requestedLimit);

  requestedLimit = Math.max(
    1,
    Math.min(requestedLimit, SUPABASE_KB_SEMANTIC_MAX_LIMIT_)
  );

  var payload = {
    query_embedding: vectorLiteral,
    match_count: requestedLimit
  };

  var result = supabaseRequest_(
    "/rpc/" + SUPABASE_KB_SEMANTIC_RPC_,
    {
      method: "post",
      payload: payload
    }
  );

  if (!Array.isArray(result)) {
    throw new Error("Respons Semantic Search Supabase tidak valid.");
  }

  return result.map(function (row) {

    var similarity = Number(row.similarity);

    return {
      id: String(row.id || ""),
      similarity: isFinite(similarity) ? similarity : 0
    };

  }).filter(function (item) {
    return !!item.id;
  });
}


/**
 * Pengujian integrasi RPC Semantic Search.
 *
 * Jalankan secara manual melalui Apps Script Editor.
 * Tidak mengubah data Knowledge Base.
 */
function testSupabaseSemanticSearch() {
  requireEditor_();

  try {

    var testQuery = "Bagaimana cara melihat jadwal perkuliahan mahasiswa?";

    Logger.log("========================================");
    Logger.log("SATUVOKASI - SUPABASE SEMANTIC SEARCH TEST");
    Logger.log("========================================");

    Logger.log("Pertanyaan pengujian: " + testQuery);

    // Membuat embedding pertanyaan menggunakan Gemini.
    var queryEmbedding = getEmbedding_(
      testQuery,
      "RETRIEVAL_QUERY"
    );

    if (!queryEmbedding) {
      throw new Error(
        "Gagal membuat query embedding. Periksa konfigurasi Gemini API."
      );
    }

    Logger.log("Query embedding berhasil dibuat.");
    Logger.log("Dimensi embedding: " + queryEmbedding.length);

    // Memanggil RPC Supabase.
    var results = searchSupabaseKnowledgeBaseSemantic_(
      queryEmbedding,
      SUPABASE_KB_SEMANTIC_DEFAULT_LIMIT_
    );

    var output = {
      success: true,
      source: "Supabase pgvector",
      rpc: SUPABASE_KB_SEMANTIC_RPC_,
      query: testQuery,
      embeddingDimension: queryEmbedding.length,
      requestedCandidates: SUPABASE_KB_SEMANTIC_DEFAULT_LIMIT_,
      returnedCandidates: results.length,
      results: results
    };

    Logger.log(JSON.stringify(output, null, 2));

    return output;

  } catch (error) {

    var failure = {
      success: false,
      source: "Supabase pgvector",
      message: error && error.message
        ? error.message
        : String(error)
    };

    Logger.log(JSON.stringify(failure, null, 2));

    return failure;
  }
}


// ============================================================================
// VECTOR CONVERSION
// ============================================================================

function toSupabaseVectorLiteral_(values) {

  if (!Array.isArray(values) || values.length !== EMBEDDING_DIM) {
    return null;
  }

  for (var i = 0; i < values.length; i++) {
    if (typeof values[i] !== "number" || !isFinite(values[i])) {
      return null;
    }
  }

  return "[" + values.join(",") + "]";
}


// ============================================================================
// CREATE / UPDATE / DELETE KNOWLEDGE BASE
// ============================================================================

function upsertSupabaseKnowledgeBaseRecord_(record) {

  if (!record || !String(record.id || "").trim()) {
    throw new Error("ID materi KB wajib diisi.");
  }

  if (
    !String(record.question || "").trim() ||
    !String(record.answer || "").trim()
  ) {
    throw new Error("Kolom question dan answer wajib diisi.");
  }

  return supabaseRequest_(
    "/" + SUPABASE_KB_TABLE_ACTIVE_ + "?on_conflict=id",
    {
      method: "post",
      payload: record,
      headers: {
        "Prefer": "resolution=merge-duplicates,return=representation"
      }
    }
  );
}


function updateSupabaseKnowledgeBaseRecord_(id, patch) {

  var cleanId = String(id || "").trim();

  if (!cleanId) {
    throw new Error("ID materi KB tidak valid.");
  }

  var result = supabaseRequest_(
    "/" + SUPABASE_KB_TABLE_ACTIVE_ +
    "?id=eq." + encodeURIComponent(cleanId),
    {
      method: "patch",
      payload: patch,
      headers: {
        "Prefer": "return=representation"
      }
    }
  );

  if (!Array.isArray(result) || !result.length) {
    throw new Error(
      "Materi KB tidak ditemukan atau tidak berhasil diperbarui di Supabase."
    );
  }

  return result[0];
}


function deleteSupabaseKnowledgeBaseRecord_(id) {

  var cleanId = String(id || "").trim();

  if (!cleanId) {
    throw new Error("ID materi KB tidak valid.");
  }

  var result = supabaseRequest_(
    "/" + SUPABASE_KB_TABLE_ACTIVE_ +
    "?id=eq." + encodeURIComponent(cleanId),
    {
      method: "delete",
      headers: {
        "Prefer": "return=representation"
      }
    }
  );

  return Array.isArray(result) ? result.length : 0;
}


// ============================================================================
// EMBEDDING MANAGEMENT
// ============================================================================

function buildSupabaseEmbeddingFields_(item) {

  var text = buildEmbeddingText(item);

  var vector = getEmbedding_(
    text,
    "RETRIEVAL_DOCUMENT"
  );

  return {
    embedding: vector
      ? toSupabaseVectorLiteral_(vector)
      : null,

    embedding_model: vector
      ? EMBEDDING_MODEL
      : "",

    embedding_hash: vector
      ? textHash_(text)
      : null
  };
}


/** Sinkronisasi embedding KB aktif di Supabase; dipakai fungsi generateVectors lama. */
function syncVectorsForSupabaseKnowledgeBase_(force) {

  var records = getSupabaseKnowledgeBaseData_();

  var result = {
    updated: 0,
    failed: 0,
    remaining: 0,
    total: records.length
  };

  var deadline = Date.now() + 4.5 * 60 * 1000;

  var todo = records.filter(function (item) {

    var text = buildEmbeddingText(item);

    return force ||
      !item.vector ||
      item.embedding_model !== EMBEDDING_MODEL ||
      item.embedding_hash !== textHash_(text);

  });

  for (var i = 0; i < todo.length; i++) {

    if (Date.now() > deadline) {
      result.remaining = todo.length - i;
      break;
    }

    var item = todo[i];

    var fields = buildSupabaseEmbeddingFields_(item);

    if (fields.embedding) {

      updateSupabaseKnowledgeBaseRecord_(
        item.id,
        fields
      );

      result.updated++;

    } else {

      result.failed++;

    }

    if ((i + 1) % 10 === 0) {
      Utilities.sleep(250);
    }
  }

  clearKBCache_();

  return result;
}


// ============================================================================
// DIAGNOSTICS
// ============================================================================

/** Diagnostik read-only untuk memastikan sumber KB aktif telah beralih ke Supabase. */
function diagnoseSupabaseKnowledgeBaseRead() {
  requireEditor_();

  try {

    var rows = getSupabaseKnowledgeBaseData_();

    var withEmbedding = rows.filter(function (item) {
      return !!item.vector;
    }).length;

    var result = {
      success: true,
      source: "Supabase",
      table: SUPABASE_KB_TABLE_ACTIVE_,
      totalRecords: rows.length,
      recordsWithEmbedding: withEmbedding,
      recordsWithoutEmbedding: rows.length - withEmbedding,
      sampleIds: rows.slice(0, 10).map(function (item) {
        return item.id;
      })
    };

    Logger.log(JSON.stringify(result, null, 2));

    return result;

  } catch (error) {

    var failure = {
      success: false,
      source: "Supabase",
      message: error && error.message
        ? error.message
        : String(error)
    };

    Logger.log(JSON.stringify(failure, null, 2));

    return failure;
  }
}