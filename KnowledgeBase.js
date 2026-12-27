// ============================================================================
// FUNGSI OTORISASI GOOGLE APPS SCRIPT (DRIVE & SPREADSHEET)
// ============================================================================
/**
 * PENTING: Jalankan fungsi ini SATU KALI di editor Google Apps Script (script.google.com)
 * untuk memicu dialog izin OAuth ("Review Permissions" -> Izinkan / Allow).
 * Diberi awalan 'a_' agar langsung muncul paling atas pada dropdown fungsi Apps Script.
 */
function a_OTORISASI_GOOGLE_DRIVE() {
  requireEditor_();
  const testFile = DriveApp.createFile("satuvokasi_auth_test.txt", "Auth Check OK");
  testFile.setTrashed(true);
  SpreadsheetApp.openById(SPREADSHEET_ID);
  Logger.log("✅ Izin Google Drive dan Spreadsheet BERHASIL diotorisasi!");
  return "✅ Otorisasi Berhasil!";
}

function authorizeProjectServices() {
  return a_OTORISASI_GOOGLE_DRIVE();
}

// ============================================================================
// DATA BASE & CACHING HELPERS
// ============================================================================
const KB_CACHE_PREFIX = "KB_DATA_V14_SUPABASE_PACKED";
const KB_CACHE_CHUNK_SIZE = 30000; // karakter per potongan (batas CacheService 100 KB per key)
const KB_CACHE_TTL = 600;

let KB_CACHE_LAST_ERROR_ = "";
let _kbMemo_ = null; // memo dalam satu eksekusi

// ----------------------------------------------------------------------------
// KOMPRESI VEKTOR UNTUK CACHE: 768 angka desimal (~7 KB teks) -> int16 base64 (~2 KB)
// Presisi 1/32767 sudah jauh di bawah yang memengaruhi skor cosine.
// ----------------------------------------------------------------------------
function packVector_(values) {
  if (!values || !values.length) return null;
  const bytes = new Array(values.length * 2);
  for (let i = 0; i < values.length; i++) {
    let q = Math.round(values[i] * 32767);
    if (q > 32767) q = 32767;
    if (q < -32768) q = -32768;
    const u = q & 0xFFFF;
    const hi = (u >> 8) & 0xFF;
    const lo = u & 0xFF;
    bytes[2 * i] = hi > 127 ? hi - 256 : hi;
    bytes[2 * i + 1] = lo > 127 ? lo - 256 : lo;
  }
  return Utilities.base64Encode(bytes);
}

function unpackVector_(b64) {
  if (!b64) return null;
  const bytes = Utilities.base64Decode(b64);
  const n = Math.floor(bytes.length / 2);
  const out = new Array(n);
  for (let i = 0; i < n; i++) {
    const hi = bytes[2 * i] & 0xFF;
    const lo = bytes[2 * i + 1] & 0xFF;
    let q = (hi << 8) | lo;
    if (q > 32767) q -= 65536;
    out[i] = q / 32767;
  }
  return out;
}

function slimKbForCache_(data) {
  return data.map(item => {
    const copy = {};
    Object.keys(item).forEach(k => { if (k !== "vector") copy[k] = item[k]; });
    copy.vec64 = item.vector ? packVector_(item.vector) : null;
    return copy;
  });
}

// Menyimpan KB ke cache dan MEMVERIFIKASI hasilnya. Mengembalikan true/false.
function storeKbInCache_(data) {
  const cache = CacheService.getScriptCache();
  try {
    const json = JSON.stringify(slimKbForCache_(data));
    const chunks = {};
    let n = 0;
    for (let i = 0; i < json.length; i += KB_CACHE_CHUNK_SIZE) {
      chunks[KB_CACHE_PREFIX + "_" + n] = json.substring(i, i + KB_CACHE_CHUNK_SIZE);
      n++;
    }
    chunks[KB_CACHE_PREFIX + "_N"] = String(n);
    cache.putAll(chunks, KB_CACHE_TTL);

    if (cache.get(KB_CACHE_PREFIX + "_N") !== String(n)) {
      throw new Error("verifikasi cache gagal (penanda jumlah potongan tidak tersimpan)");
    }
    KB_CACHE_LAST_ERROR_ = "";
    return true;
  } catch (e) {
    KB_CACHE_LAST_ERROR_ = e.message;
    console.warn("KB cache GAGAL tersimpan, setiap permintaan akan membaca ulang Sheet (lambat): " + e.message);
    try { cache.remove(KB_CACHE_PREFIX + "_N"); } catch (e2) {}
    return false;
  }
}

// Data KB + vektor disimpan dalam beberapa potongan (batas CacheService 100 KB per key).
function getCachedKnowledgeBase() {
  if (_kbMemo_) return _kbMemo_;

  const cache = CacheService.getScriptCache();

  const countStr = cache.get(KB_CACHE_PREFIX + "_N");
  if (countStr) {
    const n = parseInt(countStr, 10);
    const keys = [];
    for (let i = 0; i < n; i++) keys.push(KB_CACHE_PREFIX + "_" + i);
    const parts = cache.getAll(keys);

    let complete = true;
    let json = "";
    for (let i = 0; i < keys.length; i++) {
      if (parts[keys[i]] == null) { complete = false; break; }
      json += parts[keys[i]];
    }
    if (complete && json) {
      try {
        const list = JSON.parse(json);
        list.forEach(item => {
          item.vector = item.vec64 ? unpackVector_(item.vec64) : null;
          delete item.vec64;
        });
        _kbMemo_ = list;
        return list;
      } catch (e) {
        console.warn("Cache KB rusak, membaca ulang dari Sheet: " + e.message);
      }
    }
  }

  const data = getKnowledgeBaseData_();
  storeKbInCache_(data);
  _kbMemo_ = data;
  return data;
}

// Jalankan manual dari editor bila cache KB perlu dikosongkan.
function clearKBCache() {
  requireEditor_();
  clearKBCache_();
}

function clearKBCache_() {
  _kbMemo_ = null;
  const cache = CacheService.getScriptCache();
  const keys = [KB_CACHE_PREFIX + "_N", "KB_DATA_V11_SEMANTIC", "KB_DATA_V12_HYBRID_N", "KB_DATA_V13_PACKED_N"];
  const countStr = cache.get(KB_CACHE_PREFIX + "_N");
  if (countStr) {
    const n = parseInt(countStr, 10);
    for (let i = 0; i < n; i++) keys.push(KB_CACHE_PREFIX + "_" + i);
  }
  const legacyCount = cache.get("KB_DATA_V13_PACKED_N");
  if (legacyCount) {
    const legacyN = parseInt(legacyCount, 10);
    keys.push("KB_DATA_V13_PACKED_N");
    for (let j = 0; j < legacyN; j++) keys.push("KB_DATA_V13_PACKED_" + j);
  }
  cache.removeAll(keys);
}

// Diagnosis cache: jalankan manual dari editor Apps Script lalu lihat log
function diagnoseKbCache() {
  requireEditor_();
  const data = getKnowledgeBaseData_();
  const withVector = data.filter(i => i.vector).length;
  const jsonSize = JSON.stringify(slimKbForCache_(data)).length;
  const chunkCount = Math.ceil(jsonSize / KB_CACHE_CHUNK_SIZE);

  Logger.log(`Baris KB: ${data.length} (punya vektor: ${withVector})`);
  Logger.log(`Ukuran data cache setelah kompresi: ${jsonSize} karakter dalam ${chunkCount} potongan`);

  clearKBCache_();
  const ok = storeKbInCache_(data);
  if (!ok) {
    Logger.log("❌ Cache GAGAL: " + KB_CACHE_LAST_ERROR_);
    Logger.log("   Akibatnya setiap permintaan chatbot membaca ulang seluruh Sheet.");
    return;
  }

  _kbMemo_ = null;
  const back = getCachedKnowledgeBase();
  Logger.log(`✅ Cache OK. Terbaca balik dari cache: ${back.length} baris, vektor terbaca: ${back.filter(i => i.vector).length}`);
}

function getKnowledgeBaseData_() {
  // Supabase menjadi sumber aktif Knowledge Base. Google Spreadsheet tetap
  // dipakai untuk riwayat pelatihan, admin, chat log, dan data pendukung lain.
  if (typeof getSupabaseKnowledgeBaseData_ !== "function") {
    throw new Error("Modul SupabaseKnowledgeBase.js belum dimuat.");
  }
  return getSupabaseKnowledgeBaseData_();
}

function extractKnowledge(headers, row, sheetName, rowIndex) {
  function getValueByCandidates(candidates) {
    for (let name of candidates) {
      // Utamakan header yang sama persis, baru header yang mengandung kata tersebut.
      // Header "variasi_pertanyaan" tidak boleh terbaca sebagai kolom pertanyaan utama.
      let idx = headers.indexOf(name);
      if (idx === -1) {
        idx = headers.findIndex(h => h.includes(name) && (name === "variasi" || !h.includes("variasi")));
      }
      if (idx !== -1 && row[idx] !== undefined && row[idx] !== null && String(row[idx]).trim() !== "") {
        return String(row[idx]).trim();
      }
    }
    return "";
  }

  return {
    id: getValueByCandidates(["id", "no", "admin_id"]) || `${sheetName.replace(/\s+/g, "_")}_${rowIndex}`,
    source_sheet: sheetName,
    category: getValueByCandidates(["kategori", "category"]) || sheetName,
    intent: getValueByCandidates(["intent", "sub_intent"]) || "",
    keywords: getValueByCandidates(["kata kunci", "tag", "keywords"]) || "",
    question: getValueByCandidates(["question", "questions", "pertanyaan", "topik", "judul bab"]),
    answer: getValueByCandidates(["answer", "jawaban", "penjelasan", "bot_response"]),
    // Kolom opsional: variasi cara bertanya, dipisah tanda "|" atau baris baru
    variations: getValueByCandidates(["variasi", "paraphrase", "parafrase"]) || "",
    // Kolom opsional: penanda tampil di web ("faq" dan/atau "info_penting")
    display: getValueByCandidates(["tampil_di"]) || ""
  };
}

// Menjamin sebuah kolom ada pada sheet KB (header ditambahkan di kolom paling kanan bila belum ada).
function ensureKbColumn_(sheet, headers, headerName, matcher) {
  let idx = headers.findIndex(matcher);
  if (idx === -1) {
    sheet.getRange(1, headers.length + 1).setValue(headerName);
    headers.push(headerName.toLowerCase());
    idx = headers.length - 1;
  }
  return idx;
}

// Statistik Dasar (wajib token sesi admin)
function getAdminDashboardStats(token) {
  try {
    if (!requireAdminSession_(token)) {
      return { success: false, totalKB: 0, totalChats: 0, totalUnmatched: 0 };
    }

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const kb = getCachedKnowledgeBase();
    const unmatchedSheet = ss.getSheetByName("Unmatched_Queries");
    const logSheet = ss.getSheetByName("Chat_Logs");

    const totalKB = kb.length;
    const totalUnmatched = unmatchedSheet ? Math.max(0, unmatchedSheet.getLastRow() - 1) : 0;
    const totalChats = logSheet ? Math.max(0, logSheet.getLastRow() - 1) : 0;

    return {
      success: true,
      totalKB: totalKB,
      totalChats: totalChats,
      totalUnmatched: totalUnmatched
    };
  } catch (e) {
    return { success: false, totalKB: 0, totalChats: 0, totalUnmatched: 0 };
  }
}

// ============================================================================
// ANALYTICS LENGKAP DASHBOARD ADMIN (GRAFIK & ACTIONABLE INSIGHTS)
// ============================================================================
function getAdminFullAnalytics(token) {
  try {
    if (!requireAdminSession_(token)) return sessionExpiredResponse_();

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const kb = getCachedKnowledgeBase();
    const unmatchedSheet = ss.getSheetByName("Unmatched_Queries");
    const logSheet = ss.getSheetByName("Chat_Logs");
    let trainLogSheet = ss.getSheetByName("Admin_Knowledge_Files");

    if (!trainLogSheet) {
      trainLogSheet = ss.insertSheet("Admin_Knowledge_Files");
      trainLogSheet.appendRow(["Timestamp", "Admin_Name", "Role", "Kategori", "Topik", "File_URL"]);
    }

    // 1. Hitung Total KB & Distribusi Kategori
    const totalKB = kb.length;
    const categoryCounts = {};
    kb.forEach(item => {
      const cat = item.category || "Umum";
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    // 2. Hitung Unmatched Queries & Frekuensinya
    let pendingUnmatchedCount = 0;
    const unmatchedFreq = {};
    if (unmatchedSheet && unmatchedSheet.getLastRow() > 1) {
      const uData = unmatchedSheet.getDataRange().getValues();
      for (let i = 1; i < uData.length; i++) {
        const qText = String(uData[i][1] || "").trim();
        const status = String(uData[i][2] || "").trim().toLowerCase();
        if (qText && status !== "selesai") {
          pendingUnmatchedCount++;
          const key = qText.toLowerCase();
          if (!unmatchedFreq[key]) {
            unmatchedFreq[key] = { question: qText, count: 0 };
          }
          unmatchedFreq[key].count++;
        }
      }
    }

    const sortedUnmatched = Object.values(unmatchedFreq).sort((a, b) => b.count - a.count);

    // 3. Hitung Skor Akurasi Match AI (Skor berkurang seiring banyaknya pertanyaan tidak terjawab)
    const totalChats = logSheet ? Math.max(0, logSheet.getLastRow() - 1) : 0;
    const denominator = Math.max(totalChats, pendingUnmatchedCount);
    let accuracyScore = 100;
    if (denominator > 0) {
      const matchedCount = Math.max(0, denominator - pendingUnmatchedCount);
      accuracyScore = Math.round((matchedCount / denominator) * 100);
    }

    // 4. Kinerja Training Model & Kontribusi Role Admin (Tinjauan Per Minggu - 4 Minggu Terakhir)
    const weekLabels = ["Minggu -3", "Minggu -2", "Minggu Lalu", "Minggu Ini"];
    const roleSeries = {
      "Super Admin": [0, 0, 0, 0],
      "Admin Akademik": [0, 0, 0, 0]
    };

    const now = new Date();
    if (trainLogSheet.getLastRow() > 1) {
      const tData = trainLogSheet.getDataRange().getValues();
      for (let i = 1; i < tData.length; i++) {
        if (!tData[i] || tData[i].every(c => String(c || "").trim() === "")) continue;
        const ts = new Date(tData[i][0]);
        if (isNaN(ts.getTime())) continue;
        const role = String(tData[i][2] || "Admin Akademik").trim() || "Admin Akademik";
        if (!roleSeries[role]) roleSeries[role] = [0, 0, 0, 0];

        const diffDays = Math.floor((now - ts) / (1000 * 60 * 60 * 24));
        if (diffDays >= 0 && diffDays < 7) roleSeries[role][3]++;
        else if (diffDays >= 7 && diffDays < 14) roleSeries[role][2]++;
        else if (diffDays >= 14 && diffDays < 21) roleSeries[role][1]++;
        else if (diffDays >= 21 && diffDays < 28) roleSeries[role][0]++;
      }
    }

    // 5. Umpan balik pengguna (👍/👎) dari Chat_Logs
    const feedbackSummary = logSheet ? getFeedbackSummary_(logSheet) : { up: 0, down: 0, rate: null, lowRated: [] };

    return {
      success: true,
      totalKB: totalKB,
      totalUnmatched: pendingUnmatchedCount,
      accuracyScore: accuracyScore,
      categoryLabels: Object.keys(categoryCounts),
      categoryValues: Object.values(categoryCounts),
      unmatchedChartLabels: sortedUnmatched.slice(0, 6).map(u => u.question.length > 28 ? u.question.substring(0, 28) + "..." : u.question),
      unmatchedChartValues: sortedUnmatched.slice(0, 6).map(u => u.count),
      actionableInsights: sortedUnmatched.slice(0, 15),
      weeklyLabels: weekLabels,
      roleContributions: roleSeries,
      feedback: feedbackSummary
    };
  } catch (e) {
    return { success: false, message: e.message };
  }
}

// ============================================================================
// SIMPAN KB BARU (DARI JAWAB LANGSUNG MAUPUN HALAMAN LATIH MODEL AI + FILE)
// ============================================================================
// options (opsional): { display: "faq" | "info_penting" | "", links: "teks satu atau beberapa tautan pendukung" }
// adminInfo harus memuat token sesi; nama & role admin diambil dari sesi di server.
// Status progres pelatihan disimpan sementara di Script Cache agar frontend
// dapat membaca tahapan proses saat addNewKnowledgeItem masih berjalan.
const ADMIN_TRAIN_PROGRESS_PREFIX = "ADM_TRAIN_PROGRESS_";

function setAdminTrainingProgress_(progressId, percent, label, detail, status) {
  const id = String(progressId || "").trim();
  if (!/^[a-zA-Z0-9_-]{8,100}$/.test(id)) return;
  const payload = {
    percent: Math.max(0, Math.min(100, Number(percent) || 0)),
    label: String(label || "Memproses materi..."),
    detail: String(detail || ""),
    status: String(status || "running"),
    updatedAt: Date.now()
  };
  try {
    CacheService.getScriptCache().put(
      ADMIN_TRAIN_PROGRESS_PREFIX + id,
      JSON.stringify(payload),
      600
    );
  } catch (e) {
    Logger.log("Tidak dapat memperbarui progres pelatihan: " + e.message);
  }
}

// Dipanggil frontend secara berkala. Hanya admin dengan sesi valid yang dapat
// membaca progres; progressId bersifat acak dan hanya berlaku sementara.
function getAdminTrainingProgress(progressId, adminInfo) {
  const session = requireAdminSession_(adminInfo && adminInfo.token);
  if (!session) return sessionExpiredResponse_();

  const id = String(progressId || "").trim();
  if (!/^[a-zA-Z0-9_-]{8,100}$/.test(id)) {
    return { success: false, message: "ID progres pelatihan tidak valid." };
  }

  const raw = CacheService.getScriptCache().get(ADMIN_TRAIN_PROGRESS_PREFIX + id);
  if (!raw) {
    return {
      success: true,
      indeterminate: true,
      percent: 0,
      label: "Menghubungkan ke server...",
      detail: "Menunggu tahapan proses pelatihan dimulai.",
      status: "running"
    };
  }

  try {
    const progress = JSON.parse(raw);
    return Object.assign({ success: true }, progress);
  } catch (e) {
    return { success: false, message: "Status progres tidak dapat dibaca." };
  }
}

// Menyiapkan sheet riwayat dan menulis satu record secara eksplisit ke 12 kolom.
// Fungsi ini menjaga enam kolom pertama yang dipakai grafik dashboard tetap sama.
function appendAdminTrainingHistoryRecord_(ss, record) {
  const sheetName = "Admin_Knowledge_Files";
  const headers = ["Timestamp", "Admin_Name", "Role", "Kategori", "Topik", "File_URL",
                   "Record_ID", "Keywords", "Answer", "KB_ID", "File_Name", "Link_URL"];
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) sheet = ss.insertSheet(sheetName);

  if (sheet.getMaxColumns() < headers.length) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), headers.length - sheet.getMaxColumns());
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  } else {
    const existingHeaders = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
    for (let i = 6; i < headers.length; i++) {
      if (!String(existingHeaders[i] || "").trim()) {
        sheet.getRange(1, i + 1).setValue(headers[i]);
      }
    }
  }

  const rowNumber = sheet.getLastRow() + 1;
  const row = [
    record.timestamp || new Date(),
    String(record.adminName || "Administrator SV IPB"),
    String(record.adminRole || "Super Admin"),
    String(record.category || ""),
    String(record.question || ""),
    String(record.fileUrl || ""),
    String(record.recordId || ("TRN_" + Date.now() + "_" + Math.floor(Math.random() * 1000))),
    String(record.keywords || ""),
    String(record.answer || ""),
    String(record.kbId || ""),
    String(record.fileName || ""),
    String(record.links || "")
  ];

  sheet.getRange(rowNumber, 1, 1, headers.length).setValues([row]);
  SpreadsheetApp.flush();

  // Verifikasi bahwa Record_ID benar-benar tertulis sebelum backend menyatakan sukses.
  const savedId = String(sheet.getRange(rowNumber, 7).getValue() || "").trim();
  if (!savedId || savedId !== row[6]) {
    throw new Error("Record Knowledge Base tersimpan, tetapi verifikasi riwayat pelatihan gagal.");
  }
  return { sheet: sheet, rowNumber: rowNumber, recordId: savedId };
}

function addNewKnowledgeItem(category, keywords, question, answer, fileData, adminInfo, options) {
  const progressId = String((options && options.progressId) || "");
  try {
    const session = requireAdminSession_(adminInfo && adminInfo.token);
    if (!session) return sessionExpiredResponse_();
    setAdminTrainingProgress_(progressId, 5, "Memvalidasi materi...", "Memeriksa sesi admin, pertanyaan, jawaban, dan tautan pendukung.", "running");

    const cleanCategory = String(category || "Umum").trim() || "Umum";
    const cleanKeywords = String(keywords || "").trim();
    const cleanQuestion = String(question || "").trim();
    const cleanAnswer = String(answer || "").trim();
    if (!cleanQuestion || !cleanAnswer) {
      setAdminTrainingProgress_(progressId, 100, "Materi belum lengkap.", "Pertanyaan/topik dan jawaban wajib diisi.", "failed");
      return { success: false, message: "Pertanyaan/topik dan jawaban wajib diisi." };
    }

    const linksResult = resolveSupportLinks_(options && options.links);
    if (!linksResult.ok) {
      setAdminTrainingProgress_(progressId, 100, "Tautan tidak valid.", linksResult.message, "failed");
      return { success: false, message: linksResult.message };
    }
    const supportLinks = linksResult.links;
    setAdminTrainingProgress_(progressId, 12, "Menyiapkan Knowledge Base...", "Validasi selesai. Menyiapkan penyimpanan Supabase.", "running");

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let fileUrl = "";
    let fileName = "";
    let finalAnswer = cleanAnswer + buildLinksNote_(supportLinks);
    if (fileData && fileData.base64) {
      setAdminTrainingProgress_(progressId, 28, "Mengunggah dokumen pendukung...", "Mengirim file ke Google Drive dan menautkannya ke materi.", "running");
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
        finalAnswer += "\n\n📄 Dokumen Pedoman Terkait (" + fileName + "): " + fileUrl;
      } catch (driveErr) {
        Logger.log("DriveApp Error: " + driveErr.message);
        throw new Error("Izin Google Drive belum diotorisasi (" + driveErr.message + "). Jalankan fungsi a_OTORISASI_GOOGLE_DRIVE dari editor Apps Script dan setujui izin.");
      }
    }

    const displayRaw = String((options && options.display) || "").trim().toLowerCase();
    const displayValue = (displayRaw === "faq" || displayRaw === "info_penting") ? displayRaw : "";
    setAdminTrainingProgress_(progressId, 42, "Membuat variasi pertanyaan...", "AI sedang menyiapkan variasi pertanyaan untuk memperluas pencarian.", "running");
    const variationsText = generateQuestionVariations_(cleanQuestion, cleanKeywords, cleanCategory) || "";
    setAdminTrainingProgress_(progressId, 58, "Membentuk embedding...", "Membuat representasi vektor untuk materi baru.", "running");

    const kbId = "KB_" + Date.now() + "_" + Math.floor(Math.random() * 10000);
    const embeddingFields = buildSupabaseEmbeddingFields_({
      category: cleanCategory,
      question: cleanQuestion,
      keywords: cleanKeywords,
      variations: variationsText
    });
    const kbRecord = {
      id: kbId,
      source_sheet: "Admin_Added",
      category: cleanCategory,
      intent: "",
      keywords: cleanKeywords,
      question: cleanQuestion,
      answer: finalAnswer,
      variations: variationsText,
      display: displayValue,
      file_url: fileUrl,
      file_name: fileName,
      links: supportLinks.join("\n"),
      embedding: embeddingFields.embedding,
      embedding_model: embeddingFields.embedding_model,
      embedding_hash: embeddingFields.embedding_hash
    };

    setAdminTrainingProgress_(progressId, 78, "Menyimpan materi ke Knowledge Base...", "Mengirim materi ke Supabase.", "running");
    const writeLock = LockService.getScriptLock();
    let kbSaved = false;
    writeLock.waitLock(15000);
    try {
      upsertSupabaseKnowledgeBaseRecord_(kbRecord);
      kbSaved = true;
      setAdminTrainingProgress_(progressId, 88, "Menyimpan riwayat pelatihan...", "Materi KB tersimpan di Supabase. Sistem sedang mencatat kontribusi admin.", "running");
      appendAdminTrainingHistoryRecord_(ss, {
        timestamp: new Date(),
        adminName: session.adminName || "Administrator SV IPB",
        adminRole: session.role || "Super Admin",
        category: cleanCategory,
        question: cleanQuestion,
        fileUrl: fileUrl,
        recordId: (typeof newTrainingRecordId_ === "function") ? newTrainingRecordId_() : ("TRN_" + Date.now() + "_" + Math.floor(Math.random() * 1000)),
        keywords: cleanKeywords,
        answer: cleanAnswer,
        kbId: kbId,
        fileName: fileName,
        links: supportLinks.join("\n")
      });
    } catch (writeError) {
      if (kbSaved) {
        try { deleteSupabaseKnowledgeBaseRecord_(kbId); }
        catch (rollbackError) { Logger.log("Rollback Supabase KB gagal: " + rollbackError.message); }
      }
      throw new Error("Gagal menyimpan materi/riwayat pelatihan: " + writeError.message);
    } finally {
      try { writeLock.releaseLock(); } catch (releaseError) {}
    }

    const warnings = [];
    try { resolveUnmatchedQueryStatus_(cleanQuestion); }
    catch (statusError) { warnings.push("status pertanyaan unmatched belum diperbarui"); }
    try { clearKBCache_(); }
    catch (cacheError) { warnings.push("cache Knowledge Base perlu diperbarui"); }
    if (!embeddingFields.embedding) warnings.push("embedding belum berhasil dibuat; jalankan generateVectorsForKnowledgeBase() setelah konfigurasi embedding diperiksa");

    setAdminTrainingProgress_(progressId, 100, "Pelatihan selesai!", "Materi tersimpan di Supabase dan riwayat tercatat di Google Spreadsheet.", "completed");
    let message = "Materi berhasil ditambahkan ke Knowledge Base Supabase dan Riwayat Pelatihan!";
    if (warnings.length) message += " Catatan: " + warnings.join("; ") + ".";
    if (VAR_CONFIG.ENABLED && !variationsText) message += " Variasi pertanyaan otomatis belum berhasil dibuat; materi tetap tersimpan.";
    return { success: true, message: message };
  } catch (e) {
    setAdminTrainingProgress_(progressId, 100, "Pelatihan gagal.", e.message || "Terjadi kesalahan saat memproses materi.", "failed");
    return { success: false, message: "Gagal menambahkan KB: " + e.message };
  }
}

/** Memperbarui jawaban materi KB dari panel feedback mahasiswa sekaligus
 * mencatat penyempurnaan tersebut sebagai record Riwayat Pelatihan Model AI. */
function updateKnowledgeAnswerFromFeedback(question, answer, token, interactionId) {
  const session = requireAdminSession_(token);
  if (!session) return sessionExpiredResponse_();

  const cleanQuestion = String(question || "").trim();
  const cleanAnswer = String(answer || "").trim();
  const cleanInteractionId = String(interactionId || "").trim();
  if (!cleanQuestion || !cleanAnswer) return { success: false, message: "Pertanyaan dan jawaban wajib diisi." };

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const item = findSupabaseKnowledgeBaseRecord_("", cleanQuestion, "");
    if (!item) return { success: false, message: "Materi KB terkait tidak ditemukan di Supabase." };

    const preservedLinks = splitStoredLinks_(item.links || "");
    const finalAnswer = cleanAnswer + buildLinksNote_(preservedLinks) + (item.file_url
      ? "\n\n📄 Dokumen Pedoman Terkait (" + (item.file_name || "Dokumen") + "): " + item.file_url
      : "");

    // Perbarui jawaban materi KB terlebih dahulu, seperti perilaku sebelumnya.
    updateSupabaseKnowledgeBaseRecord_(item.id, { answer: finalAnswer });
    clearKBCache_();

    // Catat penyempurnaan jawaban sebagai pelatihan baru pada sheet riwayat.
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const logSheet = ss.getSheetByName(TRAIN_LOG_SHEET_NAME);
    if (!logSheet) throw new Error("Sheet riwayat pelatihan tidak ditemukan.");
    ensureTrainLogSchema_(logSheet);

    // ID interaksi membuat penyimpanan idempoten: penyimpanan ulang dari feedback
    // yang sama memperbarui record terkait, bukan membuat duplikat.
    const recordId = cleanInteractionId
      ? "TRN_FB_" + cleanInteractionId.replace(/[^A-Za-z0-9_-]/g, "")
      : newTrainingRecordId_();
    const existing = locateTrainingRecord_(logSheet, recordId);
    const record = [
      new Date(),
      session.adminName || "Administrator SV IPB",
      session.role || "Admin Akademik",
      String(item.category || "Umum"),
      String(item.question || cleanQuestion),
      String(item.file_url || ""),
      recordId,
      String(item.keywords || ""),
      cleanAnswer,
      String(item.id || ""),
      String(item.file_name || ""),
      preservedLinks.join("\\n")
    ];

    if (existing) {
      logSheet.getRange(existing.rowNumber, 1, 1, TRAIN_LOG_HEADERS.length).setValues([record]);
    } else {
      logSheet.appendRow(record);
    }
    // Hilangkan item dari daftar feedback yang perlu ditindaklanjuti.
    // Nilai 👍/👎 aslinya tetap dipertahankan untuk statistik kepuasan.
    if (cleanInteractionId) markChatFeedbackTrained_(cleanInteractionId);

    SpreadsheetApp.flush();

    return {
      success: true,
      message: "Jawaban Knowledge Base berhasil diperbarui, ditambahkan ke Riwayat Pelatihan Model AI, dan dipindahkan dari daftar feedback yang perlu ditindaklanjuti."
    };
  } catch (error) {
    return { success: false, message: "Gagal memperbarui jawaban KB: " + error.message };
  } finally {
    try { lock.releaseLock(); } catch (releaseError) {}
  }
}

function resolveUnmatchedQueryStatus_(targetQuestion) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const unmatchedSheet = ss.getSheetByName("Unmatched_Queries");
    if (!unmatchedSheet || unmatchedSheet.getLastRow() <= 1) return;

    const data = unmatchedSheet.getDataRange().getValues();
    const cleanTarget = String(targetQuestion).trim().toLowerCase();

    for (let i = 1; i < data.length; i++) {
      const rowQ = String(data[i][1] || "").trim().toLowerCase();
      if (rowQ === cleanTarget) {
        unmatchedSheet.getRange(i + 1, 3).setValue("Selesai");
      }
    }
  } catch (e) {}
}