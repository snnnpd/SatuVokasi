// ============================================================================
// LOG INTERAKSI + UMPAN BALIK 👍/👎
// ============================================================================
// Dua kolom pertama (Timestamp, Query) TIDAK berubah, sehingga hitungan total chat di dashboard tetap bekerja.
const CHAT_LOG_SHEET_NAME = "Chat_Logs";
const CHAT_LOG_HEADERS = ["Timestamp", "Query", "Hasil", "Skor", "Pertanyaan_KB", "Mode",
  "Interaction_ID", "Feedback", "Waktu_Feedback", "Feedback_Resolved",
  "Pertanyaan_Lengkap"];   // versi lengkap pertanyaan lanjutan (kosong bila sama dengan Query)

// Memastikan header kolom tambahan (kolom C dst.) tersedia.
function ensureChatLogSchema_(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(CHAT_LOG_HEADERS);
    return;
  }
  const width = Math.max(sheet.getLastColumn(), CHAT_LOG_HEADERS.length);
  const header = sheet.getRange(1, 1, 1, width).getValues()[0];
  for (let c = 2; c < CHAT_LOG_HEADERS.length; c++) {
    if (String(header[c] || "").trim() === "") {
      sheet.getRange(1, c + 1).setValue(CHAT_LOG_HEADERS[c]);
    }
  }
}

function newChatInteractionId_() {
  return "CHT_" + new Date().getTime() + "_" + Math.floor(Math.random() * 100000);
}

// Dipanggil dari UI chat (👍/👎). value: "up" | "down"
function submitChatFeedback(interactionId, value) {
  try {
    const id = String(interactionId || "").trim();
    const val = String(value || "").trim().toLowerCase();
    if (!/^CHT_\d{10,}_\d{1,6}$/.test(id) || (val !== "up" && val !== "down")) {
      return { success: false, message: "Data umpan balik tidak valid." };
    }

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(CHAT_LOG_SHEET_NAME);
    if (!sheet || sheet.getLastRow() <= 1) return { success: false, message: "Log chat tidak ditemukan." };

    ensureChatLogSchema_(sheet);
    const rowNum = findChatLogRow_(sheet, id);
    if (!rowNum) return { success: false, message: "Interaksi tidak ditemukan." };

    const fbCol = CHAT_LOG_HEADERS.indexOf("Feedback") + 1;
    sheet.getRange(rowNum, fbCol, 1, 2).setValues([[val, new Date()]]);
    return { success: true };
  } catch (e) {
    console.error("submitChatFeedback gagal: " + (e && e.stack ? e.stack : e));
    return { success: false, message: "Gagal menyimpan umpan balik. Silakan coba lagi." };
  }
}

// Menandai feedback yang telah ditindaklanjuti menjadi materi pelatihan.
function markChatFeedbackTrained_(interactionId) {
  const id = String(interactionId || "").trim();
  if (!id) return false;
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getSheetByName(CHAT_LOG_SHEET_NAME);
  if (!sheet || sheet.getLastRow() <= 1) return false;
  ensureChatLogSchema_(sheet);
  const rowNum = findChatLogRow_(sheet, id);
  if (!rowNum) return false;
  const resolvedCol = CHAT_LOG_HEADERS.indexOf("Feedback_Resolved") + 1;
  sheet.getRange(rowNum, resolvedCol).setValue("Yes");
  return true;
}

// Nomor baris interaksi di Chat_Logs, 0 bila tidak ada. Interaksi baru ada di bawah,
// jadi 2.000 baris terakhir dicari dulu; baris yang lebih lama hanya bila belum ketemu.
function findChatLogRow_(sheet, id) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return 0;
  const idCol = CHAT_LOG_HEADERS.indexOf("Interaction_ID") + 1;
  const find = (from, to) => {
    if (to < from) return 0;
    const cell = sheet.getRange(from, idCol, to - from + 1, 1).createTextFinder(id).matchEntireCell(true).findNext();
    return cell ? cell.getRow() : 0;
  };
  const recentStart = Math.max(2, lastRow - 1999);
  return find(recentStart, lastRow) || find(2, recentStart - 1);
}

// Ringkasan umpan balik untuk dashboard (maksimal 2000 interaksi terakhir).
function getFeedbackSummary_(logSheet) {
  const empty = { up: 0, down: 0, rate: null, lowRated: [] };
  try {
    const lastRow = logSheet.getLastRow();
    const lastCol = logSheet.getLastColumn();
    if (lastRow <= 1 || lastCol < 8) return empty;

    const startRow = Math.max(2, lastRow - 1999);
    const numCols = Math.min(lastCol, CHAT_LOG_HEADERS.length);
    const rows = logSheet.getRange(startRow, 1, lastRow - startRow + 1, numCols).getValues();
    let kbItems = [];
    try { kbItems = getCachedKnowledgeBase_(); } catch (e) { }

    let up = 0, down = 0;
    const low = [];
    rows.forEach(r => {
      const fb = String(r[7] || "").trim().toLowerCase();
      if (fb === "up") {
        up++;
      } else if (fb === "down") {
        down++;
        const kbQuestionFull = String(r[4] || "");
        // Jika beberapa materi dipakai, tampilkan materi teratas yang pertama agar aksi Edit
        // mengarah ke satu baris KB yang dapat diperbarui secara spesifik.
        const kbQuestion = kbQuestionFull.split(/\s*\|\|\s*/)[0].trim();
        const kbMatch = kbItems.find(item => String(item.question || "").trim().toLowerCase() === kbQuestion.toLowerCase());
        // Feedback yang sudah ditindaklanjuti melalui edit jawaban tidak lagi
        // ditampilkan pada daftar pekerjaan, tetapi tetap dihitung dalam KPI 👎.
        const alreadyTrained = String(r[9] || "").trim().toLowerCase() === "yes";
        if (!alreadyTrained) low.push({
          timestampMs: toMillis_(r[0]),
          question: String(r[1] || ""),
          fullQuestion: String(r[10] || ""),   // versi lengkap pertanyaan lanjutan (kolom Pertanyaan_Lengkap)
          kbQuestion: kbQuestion,
          kbAnswer: kbMatch ? String(kbMatch.answer || "") : "",
          kbId: kbMatch ? String(kbMatch.id || "") : "",
          category: kbMatch ? String(kbMatch.category || "Umum") : "Umum",
          keywords: kbMatch ? String(kbMatch.keywords || "") : "",
          fileUrl: kbMatch ? String(kbMatch.file_url || "") : "",
          fileName: kbMatch ? String(kbMatch.file_name || "") : "",
          links: kbMatch ? String(kbMatch.links || "") : "",
          mode: String(r[5] || ""),
          score: r[3] === "" || r[3] === undefined ? "" : r[3],
          interactionId: String(r[6] || "")
        });
      }
    });

    low.sort((a, b) => b.timestampMs - a.timestampMs);
    return {
      up: up,
      down: down,
      rate: (up + down) > 0 ? Math.round((up / (up + down)) * 100) : null,
      lowRated: low.slice(0, 15)
    };
  } catch (e) {
    return empty;
  }
}