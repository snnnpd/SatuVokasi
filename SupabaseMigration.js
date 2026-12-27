// ============================================================================
// SATUVOKASI - MIGRASI KNOWLEDGE BASE GOOGLE SPREADSHEET -> SUPABASE
// ============================================================================
// Modul ini menyediakan utilitas preview, migrasi awal, dan verifikasi historis.
// Knowledge Base aktif kini dibaca/ditulis melalui SupabaseKnowledgeBase.js.
// Google Spreadsheet tetap dipakai untuk riwayat pelatihan dan data non-KB.
//
// CARA PAKAI:
// 1. Jalankan previewKnowledgeBaseMigrationToSupabase().
// 2. Periksa jumlah record, record tidak lengkap, dan ID duplikat pada log.
// 3. Jika tidak ada ID duplikat, jalankan migrateKnowledgeBaseToSupabase().
// 4. Jika eksekusi terputus, jalankan kembali; proses memakai upsert berdasarkan id.
// ============================================================================

const SUPABASE_KB_TABLE_ = "knowledge_base";
const SUPABASE_KB_MIGRATION_BATCH_SIZE_ = 40;
const SUPABASE_KB_EXCLUDED_SHEETS_ = [
  "Admin_Users",
  "Admin_Knowledge_Files",
  "Unmatched_Queries",
  "Chat_Logs"
];

/** Mengambil indeks kolom secara aman dari header spreadsheet. */
function getMigrationColumnIndex_(headers, candidates) {
  for (var i = 0; i < candidates.length; i++) {
    var exact = headers.indexOf(candidates[i]);
    if (exact !== -1) return exact;
  }
  for (var j = 0; j < candidates.length; j++) {
    var found = headers.findIndex(function (h) {
      return h.indexOf(candidates[j]) !== -1 &&
        !(candidates[j] === "pertanyaan" && h.indexOf("variasi") !== -1);
    });
    if (found !== -1) return found;
  }
  return -1;
}

/** Membaca metadata file dan tautan dari sheet riwayat pelatihan. */
function getTrainingMetadataForKbMigration_(ss) {
  var result = {};
  var sheet = ss.getSheetByName("Admin_Knowledge_Files");
  if (!sheet || sheet.getLastRow() <= 1) return result;

  var values = sheet.getDataRange().getValues();
  var headers = values[0].map(function (v) { return String(v || "").trim().toLowerCase(); });
  var kbIdIdx = getMigrationColumnIndex_(headers, ["kb_id"]);
  var fileUrlIdx = getMigrationColumnIndex_(headers, ["file_url"]);
  var fileNameIdx = getMigrationColumnIndex_(headers, ["file_name"]);
  var linksIdx = getMigrationColumnIndex_(headers, ["link_url"]);
  var timestampIdx = getMigrationColumnIndex_(headers, ["timestamp"]);
  if (kbIdIdx === -1) return result;

  // Iterasi dari atas ke bawah: record paling akhir untuk KB_ID yang sama
  // menjadi metadata terbaru, sesuai perilaku edit pada riwayat pelatihan.
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var kbId = String(row[kbIdIdx] || "").trim();
    if (!kbId) continue;
    result[kbId] = {
      file_url: fileUrlIdx !== -1 ? String(row[fileUrlIdx] || "").trim() : "",
      file_name: fileNameIdx !== -1 ? String(row[fileNameIdx] || "").trim() : "",
      links: linksIdx !== -1 ? String(row[linksIdx] || "").trim() : "",
      timestamp: timestampIdx !== -1 ? row[timestampIdx] : ""
    };
  }
  return result;
}

/** Mengubah vector_embedding lama berbentuk JSON {m,h,v} menjadi literal pgvector. */
function parseLegacyVectorForSupabase_(raw) {
  if (raw === null || raw === undefined || raw === "") return null;
  var parsed = raw;
  if (typeof raw === "string") {
    try { parsed = JSON.parse(raw); } catch (e) { return null; }
  }

  var values = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.v) ? parsed.v : null);
  if (!values || !values.length) return null;

  // Tabel proyek dibuat untuk embedding gemini-embedding-001 768 dimensi.
  // Vektor dengan dimensi berbeda tidak dikirim ke kolom vector(768).
  if (typeof EMBEDDING_DIM !== "undefined" && values.length !== EMBEDDING_DIM) return null;
  for (var i = 0; i < values.length; i++) {
    if (typeof values[i] !== "number" || !isFinite(values[i])) return null;
  }

  return {
    literal: "[" + values.join(",") + "]",
    model: parsed && parsed.m ? String(parsed.m) : (typeof EMBEDDING_MODEL !== "undefined" ? EMBEDDING_MODEL : ""),
    hash: parsed && parsed.h ? String(parsed.h) : ""
  };
}

/** Membaca seluruh sheet sumber KB dan membentuk payload sesuai tabel Supabase. */
function collectKnowledgeBaseForSupabaseMigration_() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  if (!ss) throw new Error("Spreadsheet sumber Knowledge Base tidak ditemukan.");

  var trainingMeta = getTrainingMetadataForKbMigration_(ss);
  var records = [];
  var invalidRows = [];
  var duplicateIds = [];
  var seenIds = {};
  var sourceSheetCounts = {};
  var vectorCount = 0;

  ss.getSheets().forEach(function (sheet) {
    var sheetName = sheet.getName();
    if (SUPABASE_KB_EXCLUDED_SHEETS_.indexOf(sheetName) !== -1) return;

    var data = sheet.getDataRange().getValues();
    if (data.length <= 1) return;

    var headers = data[0].map(function (h) { return String(h || "").trim().toLowerCase(); });
    var questionIdx = getMigrationColumnIndex_(headers, ["question", "questions", "pertanyaan", "topik", "judul bab"]);
    var answerIdx = getMigrationColumnIndex_(headers, ["answer", "jawaban", "penjelasan", "bot_response"]);
    if (questionIdx === -1 || answerIdx === -1) return;

    var idIdx = getMigrationColumnIndex_(headers, ["id", "no", "admin_id"]);
    var categoryIdx = getMigrationColumnIndex_(headers, ["kategori", "category"]);
    var intentIdx = getMigrationColumnIndex_(headers, ["intent", "sub_intent"]);
    var keywordsIdx = getMigrationColumnIndex_(headers, ["keywords", "kata kunci", "tag"]);
    var variationsIdx = getMigrationColumnIndex_(headers, ["variasi_pertanyaan", "variasi", "paraphrase", "parafrase"]);
    var displayIdx = getMigrationColumnIndex_(headers, ["tampil_di", "display"]);
    var vectorIdx = getMigrationColumnIndex_(headers, ["vector_embedding", "embedding"]);

    var sheetCount = 0;
    for (var r = 1; r < data.length; r++) {
      var row = data[r];
      if (!row || row.every(function (cell) { return String(cell === null || cell === undefined ? "" : cell).trim() === ""; })) continue;

      var question = String(row[questionIdx] === null || row[questionIdx] === undefined ? "" : row[questionIdx]).trim();
      var answer = String(row[answerIdx] === null || row[answerIdx] === undefined ? "" : row[answerIdx]).trim();
      if (!question || !answer) {
        invalidRows.push({ sheet: sheetName, row: r + 1, reason: !question ? "question kosong" : "answer kosong" });
        continue;
      }

      // Fallback sama dengan extractKnowledge(): nama sheet + indeks baris data (0-based).
      var id = idIdx !== -1 ? String(row[idIdx] || "").trim() : "";
      if (!id) id = sheetName.replace(/\s+/g, "_") + "_" + r;

      if (seenIds[id]) {
        duplicateIds.push({ id: id, first: seenIds[id], duplicate: { sheet: sheetName, row: r + 1 } });
        continue;
      }
      seenIds[id] = { sheet: sheetName, row: r + 1 };

      var meta = trainingMeta[id] || {};
      var vector = vectorIdx !== -1 ? parseLegacyVectorForSupabase_(row[vectorIdx]) : null;
      if (vector) vectorCount++;

      var links = String(meta.links || "").trim();
      if (!links) {
        // Cadangan: tautan yang pernah ditambahkan otomatis di dalam teks jawaban.
        var extractedLinks = answer.match(/https?:\/\/[^\s)]+/g) || [];
        links = extractedLinks.join("\n");
      }

      records.push({
        id: id,
        source_sheet: sheetName,
        category: categoryIdx !== -1 ? String(row[categoryIdx] || "").trim() : sheetName,
        intent: intentIdx !== -1 ? String(row[intentIdx] || "").trim() : "",
        keywords: keywordsIdx !== -1 ? String(row[keywordsIdx] || "").trim() : "",
        question: question,
        answer: answer,
        variations: variationsIdx !== -1 ? String(row[variationsIdx] || "").trim() : "",
        display: displayIdx !== -1 ? String(row[displayIdx] || "").trim() : "",
        file_url: String(meta.file_url || "").trim(),
        file_name: String(meta.file_name || "").trim(),
        links: links,
        embedding: vector ? vector.literal : null,
        embedding_model: vector ? vector.model : (typeof EMBEDDING_MODEL !== "undefined" ? EMBEDDING_MODEL : ""),
        embedding_hash: vector ? vector.hash : null
      });
      sheetCount++;
    }
    sourceSheetCounts[sheetName] = sheetCount;
  });

  return {
    records: records,
    invalidRows: invalidRows,
    duplicateIds: duplicateIds,
    sourceSheetCounts: sourceSheetCounts,
    vectorCount: vectorCount
  };
}

/**
 * PREVIEW: tidak menulis atau mengubah data apa pun.
 * Jalankan ini terlebih dahulu dan periksa log eksekusi.
 */
function previewKnowledgeBaseMigrationToSupabase() {
  requireEditor_();
  try {
    var result = collectKnowledgeBaseForSupabaseMigration_();
    var summary = {
      success: result.duplicateIds.length === 0,
      destination: SUPABASE_KB_TABLE_,
      totalValidRecords: result.records.length,
      recordsWithEmbedding: result.vectorCount,
      recordsWithoutEmbedding: result.records.length - result.vectorCount,
      skippedIncompleteRecords: result.invalidRows.length,
      duplicateIds: result.duplicateIds.length,
      sourceSheetCounts: result.sourceSheetCounts,
      duplicateIdSamples: result.duplicateIds.slice(0, 10),
      incompleteRowSamples: result.invalidRows.slice(0, 10),
      message: result.duplicateIds.length
        ? "Ditemukan ID duplikat. Migrasi dihentikan demi menjaga relasi KB_ID pada riwayat pelatihan."
        : "Preview selesai. Belum ada data yang ditulis ke Supabase."
    };
    Logger.log(JSON.stringify(summary, null, 2));
    return summary;
  } catch (error) {
    var failure = { success: false, message: error && error.message ? error.message : String(error) };
    Logger.log(JSON.stringify(failure));
    return failure;
  }
}

/** Mengirim satu batch dengan upsert idempotent berdasarkan primary key id. */
function upsertKnowledgeBaseBatchToSupabase_(batch) {
  return supabaseRequest_("/" + SUPABASE_KB_TABLE_ + "?on_conflict=id", {
    method: "post",
    payload: batch,
    headers: {
      "Prefer": "resolution=merge-duplicates,return=minimal"
    }
  });
}

/**
 * MIGRASI: menyalin data KB dari seluruh sheet sumber ke Supabase.
 * Tidak menghapus atau mengubah satu pun data pada Google Spreadsheet.
 * Aman dijalankan ulang karena menggunakan upsert on_conflict=id.
 */
function migrateKnowledgeBaseToSupabase() {
  requireEditor_();
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    var collected = collectKnowledgeBaseForSupabaseMigration_();

    if (collected.duplicateIds.length) {
      throw new Error(
        "Migrasi dibatalkan karena ditemukan " + collected.duplicateIds.length +
        " ID duplikat. Jalankan previewKnowledgeBaseMigrationToSupabase() dan selesaikan duplikasi terlebih dahulu."
      );
    }
    if (!collected.records.length) {
      return { success: true, migrated: 0, message: "Tidak ada record KB valid yang perlu dimigrasikan." };
    }

    var migrated = 0;
    var batchCount = Math.ceil(collected.records.length / SUPABASE_KB_MIGRATION_BATCH_SIZE_);
    for (var start = 0; start < collected.records.length; start += SUPABASE_KB_MIGRATION_BATCH_SIZE_) {
      var batch = collected.records.slice(start, start + SUPABASE_KB_MIGRATION_BATCH_SIZE_);
      var batchNumber = Math.floor(start / SUPABASE_KB_MIGRATION_BATCH_SIZE_) + 1;
      upsertKnowledgeBaseBatchToSupabase_(batch);
      migrated += batch.length;
      Logger.log("Migrasi KB: batch " + batchNumber + "/" + batchCount + " berhasil (" + migrated + "/" + collected.records.length + " record).");
    }

    var summary = {
      success: true,
      migrated: migrated,
      recordsWithEmbedding: collected.vectorCount,
      recordsWithoutEmbedding: collected.records.length - collected.vectorCount,
      skippedIncompleteRecords: collected.invalidRows.length,
      batches: batchCount,
      table: SUPABASE_KB_TABLE_,
      message: "Migrasi Knowledge Base ke Supabase selesai. Data pada Google Spreadsheet tetap dipertahankan."
    };
    Logger.log(JSON.stringify(summary, null, 2));
    return summary;
  } catch (error) {
    var failure = {
      success: false,
      message: error && error.message ? error.message : String(error),
      note: "Jika sebagian batch sudah berhasil, jalankan ulang fungsi ini setelah masalah diperbaiki. Upsert berdasarkan id mencegah record duplikat."
    };
    Logger.log(JSON.stringify(failure, null, 2));
    return failure;
  } finally {
    try { lock.releaseLock(); } catch (releaseError) {}
  }
}

/** Verifikasi jumlah data dan sampel ID di tabel Supabase setelah migrasi. */
function verifyKnowledgeBaseMigrationInSupabase() {
  requireEditor_();
  try {
    var rows = supabaseRequest_("/" + SUPABASE_KB_TABLE_ + "?select=id,question&order=created_at.asc&limit=1000", {
      method: "get"
    });
    var result = {
      success: true,
      rowsReturned: Array.isArray(rows) ? rows.length : 0,
      sampleIds: Array.isArray(rows) ? rows.slice(0, 10).map(function (r) { return r.id; }) : [],
      note: "Jumlah rowsReturned dibatasi 1000 untuk pemeriksaan awal. Untuk total persis gunakan count dari Supabase Table Editor atau REST Content-Range."
    };
    Logger.log(JSON.stringify(result, null, 2));
    return result;
  } catch (error) {
    var failure = { success: false, message: error && error.message ? error.message : String(error) };
    Logger.log(JSON.stringify(failure));
    return failure;
  }
}
