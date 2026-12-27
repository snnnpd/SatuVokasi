// ============================================================================
// RIWAYAT PELATIHAN MODEL AI (DASHBOARD ADMIN > RIWAYAT PELATIHAN)
// ============================================================================
// Riwayat disimpan pada sheet "Admin_Knowledge_Files" (sheet yang sama dengan log grafik mingguan).
// Enam kolom pertama TIDAK diubah agar grafik dashboard tetap bekerja:
//   A Timestamp | B Admin_Name | C Role | D Kategori | E Topik (pertanyaan) | F File_URL
// Kolom tambahan untuk fitur Riwayat Pelatihan:
//   G Record_ID | H Keywords | I Answer | J KB_ID | K File_Name | L Link_URL (tautan pendukung, satu per baris)
const TRAIN_LOG_SHEET_NAME = "Admin_Knowledge_Files";
const TRAIN_LOG_HEADERS = ["Timestamp", "Admin_Name", "Role", "Kategori", "Topik", "File_URL",
                           "Record_ID", "Keywords", "Answer", "KB_ID", "File_Name", "Link_URL"];

// Memastikan header kolom tambahan tersedia (tidak menyentuh enam kolom pertama).
function ensureTrainLogSchema_(sheet) {
  if (!sheet) throw new Error("Sheet riwayat pelatihan tidak tersedia.");

  // Pastikan grid memiliki 12 kolom. Beberapa Spreadsheet lama dibuat hanya
  // dengan enam kolom sehingga penulisan Record_ID sampai Link_URL dapat gagal.
  const requiredColumns = TRAIN_LOG_HEADERS.length;
  const maxColumns = sheet.getMaxColumns();
  if (maxColumns < requiredColumns) {
    sheet.insertColumnsAfter(maxColumns, requiredColumns - maxColumns);
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, requiredColumns).setValues([TRAIN_LOG_HEADERS]);
    SpreadsheetApp.flush();
    return;
  }

  const header = sheet.getRange(1, 1, 1, requiredColumns).getValues()[0];
  // Enam kolom pertama merupakan struktur lama yang dipakai grafik dashboard.
  // Jangan menimpa header yang sudah ada; lengkapi hanya kolom yang kosong.
  for (let c = 6; c < requiredColumns; c++) {
    if (String(header[c] || "").trim() === "") {
      sheet.getRange(1, c + 1).setValue(TRAIN_LOG_HEADERS[c]);
    }
  }
  SpreadsheetApp.flush();
}

function newTrainingRecordId_() {
  return "TRN_" + new Date().getTime() + "_" + Math.floor(Math.random() * 1000);
}

function toMillis_(v) {
  if (v instanceof Date) return v.getTime();
  const d = new Date(v);
  return isNaN(d.getTime()) ? 0 : d.getTime();
}


// ----------------------------------------------------------------------------
// TAUTAN PENDUKUNG (opsional; disimpan pada kolom L "Link_URL", satu tautan per baris)
// ----------------------------------------------------------------------------
const MAX_SUPPORT_LINKS = 5;
const MAX_SUPPORT_LINK_LENGTH = 500;

// Mengurai isian tautan (dipisah spasi, koma, titik koma, atau baris baru).
// Alamat berbentuk domain tanpa awalan (mis. "ipb.link/xyz") diberi awalan https://.
// Karakter yang dapat merusak HTML/atribut (tanda kutip, <, >, backtick, \) ditolak.
// Mengembalikan {links: [...], invalid: [...]}.
function parseSupportLinks_(raw) {
  const tokens = String(raw === undefined || raw === null ? "" : raw)
    .split(/[\s,;]+/)
    .map(t => t.trim())
    .filter(Boolean);

  const links = [];
  const invalid = [];
  tokens.forEach(t => {
    let u = t.replace(/[.:!?]+$/, "");
    if (!/^https?:\/\//i.test(u) && /^(www\.)?[a-z0-9-]+(\.[a-z0-9-]+)+([\/?#]\S*)?$/i.test(u)) {
      u = "https://" + u;
    }
    const ok = u.length <= MAX_SUPPORT_LINK_LENGTH &&
               /^https?:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?([\/?#][^\s"'<>`\\]*)?$/i.test(u);
    if (!ok) {
      invalid.push(t);
    } else if (links.indexOf(u) === -1) {
      links.push(u);
    }
  });
  return { links: links, invalid: invalid };
}

// Mengembalikan {ok: true, links} atau {ok: false, message}.
function resolveSupportLinks_(raw) {
  const parsed = parseSupportLinks_(raw);
  if (parsed.invalid.length > 0) {
    return {
      ok: false,
      message: "Tautan pendukung tidak valid: " + parsed.invalid.slice(0, 3).join(", ") +
               ". Gunakan alamat lengkap, misalnya https://contoh.com/halaman."
    };
  }
  if (parsed.links.length > MAX_SUPPORT_LINKS) {
    return { ok: false, message: "Tautan pendukung maksimal " + MAX_SUPPORT_LINKS + " buah." };
  }
  return { ok: true, links: parsed.links };
}

// Membaca isi sel Link_URL pada riwayat menjadi daftar tautan.
function splitStoredLinks_(value) {
  return String(value === undefined || value === null ? "" : value)
    .split(/[\s,;]+/)
    .filter(u => /^https?:\/\//i.test(u));
}

// Blok teks tautan yang ditambahkan pada jawaban KB (di atas keterangan dokumen).
function buildLinksNote_(links) {
  if (!links || !links.length) return "";
  return "\n\n" + links.map(u => "🔗 Tautan Pendukung: " + u).join("\n");
}

// ----------------------------------------------------------------------------
// PENAUTAN KE BARIS KNOWLEDGE BASE
// ----------------------------------------------------------------------------
// Deteksi kolom ID memakai aturan yang sama dengan addNewKnowledgeItem().
function kbIdColumnIndex_(headers) {
  return headers.findIndex(h => h.includes("id") || h.includes("no"));
}

function getKbColumnIndexes_(headers) {
  return {
    id: kbIdColumnIndex_(headers),
    cat: headers.findIndex(h => h.includes("kategori") || h.includes("category")),
    key: headers.findIndex(h => h.includes("kata kunci") || h.includes("keywords") || h.includes("tag")),
    q: headers.findIndex(h => h.includes("question") || ((h.includes("pertanyaan") || h.includes("topik")) && !h.includes("variasi"))),
    a: headers.findIndex(h => h.includes("answer") || h.includes("jawaban") || h.includes("penjelasan")),
    v: headers.indexOf("vector_embedding")
  };
}

// Membaca seluruh baris KB (semua sheet KB) satu kali, lengkap dengan nomor baris & indeks kolom.
function loadKbIndex_(ss) {
  const out = [];
  ss.getSheets().forEach(sheet => {
    if (VECTOR_SKIPPED_SHEETS.includes(sheet.getName())) return;
    const data = sheet.getDataRange().getValues();
    if (data.length <= 1) return;

    const headers = data[0].map(h => String(h).trim().toLowerCase());
    const cols = getKbColumnIndexes_(headers);
    if (cols.q === -1) return;

    for (let i = 1; i < data.length; i++) {
      out.push({
        sheet: sheet,
        sheetName: sheet.getName(),
        rowNumber: i + 1,
        headers: headers,
        cols: cols,
        row: data[i]
      });
    }
  });
  return out;
}

// Mencari baris KB milik sebuah record.
// - Jika record punya KB_ID: hanya dicocokkan lewat ID (tidak pernah menebak berdasarkan teks).
// - Jika tidak (record lama): dicocokkan lewat teks pertanyaan + kategori (diambil yang terakhir).
function findKbEntry_(index, kbId, question, category) {
  if (kbId) {
    for (let i = 0; i < index.length; i++) {
      const e = index[i];
      if (e.cols.id !== -1 && String(e.row[e.cols.id] || "").trim() === kbId) return e;
    }
    return null;
  }

  const wantQ = String(question || "").trim().toLowerCase();
  const wantC = String(category || "").trim().toLowerCase();
  if (!wantQ) return null;

  let found = null;
  index.forEach(e => {
    if (String(e.row[e.cols.q] || "").trim().toLowerCase() !== wantQ) return;
    const rowCat = e.cols.cat !== -1 ? String(e.row[e.cols.cat] || "").trim().toLowerCase() : "";
    if (!wantC || rowCat === wantC) found = e;
  });
  return found;
}

// Menghapus keterangan dokumen dan tautan pendukung yang ditambahkan otomatis di akhir jawaban KB.
function stripKbFileNote_(text) {
  return String(text || "")
    .replace(/\s*📄 Dokumen Pedoman Terkait \([\s\S]*?\):\s*https?:\/\/\S+\s*$/, "")
    .replace(/(?:\s*🔗 Tautan Pendukung:\s*https?:\/\/\S+)+\s*$/, "")
    .trim();
}

function locateTrainingRecord_(sheet, recordId) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return null;
  const values = sheet.getRange(2, 1, lastRow - 1, TRAIN_LOG_HEADERS.length).getValues();
  for (let i = 0; i < values.length; i++) {
    if (String(values[i][6] || "").trim() === recordId) {
      return { rowNumber: i + 2, values: values[i] };
    }
  }
  return null;
}

// ============================================================================
// DAFTAR RIWAYAT PELATIHAN
// ============================================================================
// Wajib token sesi admin (diverifikasi di server).
function getTrainingHistory(token) {
  if (!requireAdminSession_(token)) return sessionExpiredResponse_();

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(TRAIN_LOG_SHEET_NAME);
    if (!sheet || sheet.getLastRow() <= 1) {
      return { success: true, records: [] };
    }

    ensureTrainLogSchema_(sheet);

    const lastRow = sheet.getLastRow();
    const values = sheet.getRange(2, 1, lastRow - 1, TRAIN_LOG_HEADERS.length).getValues();

    let kbItems = null;
    let needsWriteBack = false;
    const records = [];

    values.forEach((row, i) => {
      if (row.every(c => String(c).trim() === "")) return;

      const category = String(row[3] || "").trim();
      const question = String(row[4] || "").trim();
      if (!question) return;

      // Record lama (dibuat sebelum fitur ini): beri ID tetap dan coba lengkapi dari baris KB-nya
      let recordId = String(row[6] || "").trim();
      if (!recordId) {
        recordId = "TRN_" + toMillis_(row[0]) + "_" + (i + 2);
        row[6] = recordId;
        needsWriteBack = true;
      }

      let fileUrl = String(row[5] || "").trim();
      let keywords = String(row[7] || "").trim();
      let answer = String(row[8] || "").trim();
      let kbId = String(row[9] || "").trim();
      let fileName = String(row[10] || "").trim();
      let linksRaw = String(row[11] || "").trim();

      if (!answer || !kbId) {
        if (!kbItems) kbItems = getSupabaseKnowledgeBaseData_();
        let item = kbId ? kbItems.find(function (candidate) { return candidate.id === kbId; }) : null;
        if (!item) {
          const wantedQuestion = question.toLowerCase();
          const wantedCategory = category.toLowerCase();
          for (let k = kbItems.length - 1; k >= 0; k--) {
            if (String(kbItems[k].question || "").trim().toLowerCase() === wantedQuestion &&
                (!wantedCategory || String(kbItems[k].category || "").trim().toLowerCase() === wantedCategory)) {
              item = kbItems[k];
              break;
            }
          }
        }
        if (item) {
          if (!keywords) keywords = String(item.keywords || "").trim();
          const kbAnswer = String(item.answer || "");
          const note = kbAnswer.match(/📄 Dokumen Pedoman Terkait \(([\s\S]*?)\):\s*(https?:\/\/\S+)/);
          if (note) {
            if (!fileName) fileName = note[1];
            if (!fileUrl) fileUrl = note[2];
          }
          if (!answer) answer = stripKbFileNote_(kbAnswer);
          if (!kbId) kbId = String(item.id || "");
          if (!fileUrl) fileUrl = String(item.file_url || "");
          if (!fileName) fileName = String(item.file_name || "");
          if (!linksRaw && item.links) linksRaw = String(item.links || "").trim();
          row[5] = fileUrl;
          row[7] = keywords;
          row[8] = answer;
          row[9] = kbId;
          row[10] = fileName;
          row[11] = linksRaw;
          needsWriteBack = true;
        }
      }

      records.push({
        recordId: recordId,
        timestampMs: toMillis_(row[0]),
        adminName: String(row[1] || "").trim(),
        role: String(row[2] || "").trim(),
        category: category,
        question: question,
        fileUrl: fileUrl,
        fileName: fileName,
        keywords: keywords,
        answer: answer,
        links: splitStoredLinks_(linksRaw)
      });
    });

    // Simpan ID & data hasil pelengkapan (hanya kolom F..L; kolom A..E tidak disentuh)
    if (needsWriteBack) {
      sheet.getRange(2, 6, values.length, 7).setValues(values.map(r => r.slice(5, 12)));
      SpreadsheetApp.flush();
    }

    records.sort((a, b) => b.timestampMs - a.timestampMs);
    return { success: true, records: records };
  } catch (e) {
    return { success: false, message: e.message, records: [] };
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}

// ============================================================================
// EDIT RECORD PELATIHAN (memperbarui riwayat + baris Knowledge Base + vektor AI)
// ============================================================================
// payload: {category, keywords, question, answer, removeFile, links}
// payload.links (teks tautan, opsional): bila tidak dikirim, tautan lama dipertahankan; bila dikirim (boleh kosong), menggantikan tautan lama.
// Wajib token sesi admin (parameter terakhir, diverifikasi di server).
// fileData (opsional): {name, mimeType, base64} untuk mengganti dokumen pendukung.
// Tanggal & waktu pelatihan, serta nama admin pelatih, tidak diubah.
function updateTrainingRecord(recordId, payload, fileData, token) {
  if (!requireAdminSession_(token)) return sessionExpiredResponse_();

  const lock = LockService.getScriptLock();
  try {
    const id = String(recordId || "").trim();
    payload = payload || {};
    const category = String(payload.category || "").trim();
    const keywords = String(payload.keywords || "").trim();
    const question = String(payload.question || "").trim();
    const answer = String(payload.answer || "").trim();
    const removeFile = payload.removeFile === true;
    if (!id) return { success: false, message: "Record pelatihan tidak valid." };
    if (!question || !answer) return { success: false, message: "Pertanyaan/topik dan jawaban resmi wajib diisi." };

    let newLinks = null;
    if (payload.links !== undefined) {
      const linksResult = resolveSupportLinks_(payload.links);
      if (!linksResult.ok) return { success: false, message: linksResult.message };
      newLinks = linksResult.links;
    }

    lock.waitLock(10000);
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const logSheet = ss.getSheetByName(TRAIN_LOG_SHEET_NAME);
    if (!logSheet) return { success: false, message: "Sheet riwayat pelatihan tidak ditemukan." };
    ensureTrainLogSchema_(logSheet);
    const located = locateTrainingRecord_(logSheet, id);
    if (!located) return { success: false, message: "Record pelatihan tidak ditemukan. Mungkin sudah dihapus." };

    const oldRow = located.values;
    const links = newLinks !== null ? newLinks : splitStoredLinks_(oldRow[11]);
    const oldCategory = String(oldRow[3] || "").trim();
    const oldQuestion = String(oldRow[4] || "").trim();
    const finalCategory = category || oldCategory || "Umum";
    let fileUrl = String(oldRow[5] || "").trim();
    let fileName = String(oldRow[10] || "").trim();
    let kbId = String(oldRow[9] || "").trim();

    if (fileData && fileData.base64) {
      try {
        const blob = Utilities.newBlob(
          Utilities.base64Decode(fileData.base64),
          fileData.mimeType || "application/octet-stream",
          fileData.name || "dokumen"
        );
        const uploadedFile = DriveApp.createFile(blob);
        try { uploadedFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); }
        catch (shareErr) { Logger.log("Notice: setSharing outside domain restricted: " + shareErr.message); }
        fileUrl = uploadedFile.getUrl();
        fileName = String(fileData.name || "");
      } catch (driveErr) {
        Logger.log("DriveApp Error: " + driveErr.message);
        return { success: false, message: "Izin Google Drive belum diotorisasi (" + driveErr.message + "). Jalankan a_OTORISASI_GOOGLE_DRIVE dari editor Apps Script dan setujui izin." };
      }
    } else if (removeFile) {
      fileUrl = "";
      fileName = "";
    }

    const finalAnswer = answer + buildLinksNote_(links) + (fileUrl
      ? "\n\n📄 Dokumen Pedoman Terkait (" + (fileName || "Dokumen") + "): " + fileUrl
      : "");

    let item = findSupabaseKnowledgeBaseRecord_(kbId, oldQuestion, oldCategory);
    let vectorFailed = false;
    let variationsFailed = false;
    if (item) {
      let variations = String(item.variations || "");
      const questionChanged = question.toLowerCase() !== oldQuestion.toLowerCase();
      if (VAR_CONFIG.ENABLED && (questionChanged || !variations)) {
        const generated = generateQuestionVariations_(question, keywords, category);
        if (generated) variations = generated;
        else {
          variationsFailed = true;
          if (questionChanged) variations = "";
        }
      }

      const updatedItem = {
        id: item.id,
        source_sheet: item.source_sheet || "Supabase",
        category: finalCategory,
        intent: item.intent || "",
        keywords: keywords,
        question: question,
        answer: finalAnswer,
        variations: variations,
        display: item.display || "",
        file_url: fileUrl,
        file_name: fileName,
        links: links.join("\n")
      };
      const embeddingFields = buildSupabaseEmbeddingFields_(updatedItem);
      if (!embeddingFields.embedding) vectorFailed = true;
      Object.assign(updatedItem, embeddingFields);
      upsertSupabaseKnowledgeBaseRecord_(updatedItem);
      kbId = item.id;
    }

    // Riwayat tetap berada di Google Spreadsheet; kolom A-C tidak diubah.
    const r = located.rowNumber;
    logSheet.getRange(r, 4, 1, 2).setValues([[finalCategory, question]]);
    logSheet.getRange(r, 6).setValue(fileUrl);
    logSheet.getRange(r, 8, 1, 4).setValues([[keywords, answer, kbId, fileName]]);
    logSheet.getRange(r, 12).setValue(links.join("\n"));
    SpreadsheetApp.flush();
    clearKBCache_();

    let message = item
      ? "Record pelatihan berhasil diperbarui dan materi Knowledge Base di Supabase ikut diperbarui."
      : "Record pelatihan diperbarui, tetapi materi KB terkait tidak ditemukan di Supabase sehingga chatbot tidak terpengaruh.";
    if (vectorFailed) message += " Embedding belum berhasil dibuat ulang; jalankan generateVectorsForKnowledgeBase() dari editor Apps Script.";
    if (variationsFailed) message += " Variasi pertanyaan otomatis belum berhasil dibuat; materi tetap tersimpan.";
    return { success: true, message: message };
  } catch (e) {
    return { success: false, message: "Gagal memperbarui record pelatihan: " + e.message };
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}

// ============================================================================
// HAPUS RECORD PELATIHAN (menghapus riwayat + materi terkait di Knowledge Base)
// ============================================================================
// File dokumen di Google Drive tidak dihapus.
// Wajib token sesi admin (diverifikasi di server).
function deleteTrainingRecord(recordId, token) {
  if (!requireAdminSession_(token)) return sessionExpiredResponse_();
  const lock = LockService.getScriptLock();
  try {
    const id = String(recordId || "").trim();
    if (!id) return { success: false, message: "Record pelatihan tidak valid." };
    lock.waitLock(10000);

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const logSheet = ss.getSheetByName(TRAIN_LOG_SHEET_NAME);
    if (!logSheet) return { success: false, message: "Sheet riwayat pelatihan tidak ditemukan." };
    ensureTrainLogSchema_(logSheet);
    const located = locateTrainingRecord_(logSheet, id);
    if (!located) return { success: false, message: "Record pelatihan tidak ditemukan. Mungkin sudah dihapus." };

    const row = located.values;
    const kbId = String(row[9] || "").trim();
    const question = String(row[4] || "").trim();
    const category = String(row[3] || "").trim();
    const item = findSupabaseKnowledgeBaseRecord_(kbId, question, category);

    // Hapus materi Supabase lebih dahulu. Jika penghapusan riwayat gagal,
    // materi dipulihkan menggunakan snapshot agar tidak kehilangan data.
    if (item) deleteSupabaseKnowledgeBaseRecord_(item.id);
    try {
      logSheet.deleteRow(located.rowNumber);
      SpreadsheetApp.flush();
    } catch (historyError) {
      if (item) {
        try {
          const restore = {
            id: item.id, source_sheet: item.source_sheet, category: item.category,
            intent: item.intent, keywords: item.keywords, question: item.question,
            answer: item.answer, variations: item.variations, display: item.display,
            file_url: item.file_url, file_name: item.file_name, links: item.links,
            embedding: item.vector ? toSupabaseVectorLiteral_(item.vector) : null,
            embedding_model: item.embedding_model || "", embedding_hash: item.embedding_hash || null
          };
          upsertSupabaseKnowledgeBaseRecord_(restore);
        } catch (restoreError) {
          Logger.log("Pemulihan materi KB setelah kegagalan penghapusan riwayat gagal: " + restoreError.message);
        }
      }
      throw historyError;
    }

    clearKBCache_();
    return {
      success: true,
      message: item
        ? "Record pelatihan berhasil dihapus beserta materinya di Supabase."
        : "Record pelatihan berhasil dihapus. Materi KB terkait tidak ditemukan di Supabase."
    };
  } catch (e) {
    return { success: false, message: "Gagal menghapus record pelatihan: " + e.message };
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}
