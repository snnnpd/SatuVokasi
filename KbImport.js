// ============================================================================
// IMPOR MATERI KNOWLEDGE BASE OTOMATIS
// ============================================================================
// Dipanggil lewat doPost (WebApp.js) oleh alat tools/kb-import.js di komputer
// pengembang. Akses dilindungi token rahasia di Script Properties: KB_IMPORT_TOKEN
// (minimal 32 karakter). Tanpa token itu, impor selalu ditolak.
// Setiap materi masuk lewat jalur yang sama dengan tombol "Latih Model AI":
// variasi pertanyaan, embedding, dan Riwayat Pelatihan ikut dibuat. Setiap baris
// juga dicatat pada sheet Import_KB beserta statusnya.
// ============================================================================

const KB_IMPORT_SHEET_ = "Import_KB";
const KB_IMPORT_HEADERS_ = ["Timestamp", "Batch_ID", "Sumber", "Kategori", "Pertanyaan", "Jawaban",
  "Keywords", "Tampil_Di", "Links", "Status", "KB_ID", "Pesan"];
const KB_IMPORT_MAX_ITEMS_ = 10;   // per permintaan, agar tetap di bawah batas waktu 6 menit Apps Script
const KB_IMPORT_LIMITS_ = { category: 100, question: 500, answer: 10000, keywords: 1000, source: 300 };
const KB_IMPORT_ACTOR_ = { adminName: "Impor Otomatis (Claude Code)", role: "Impor Otomatis" };

function kbImportTokenOk_(token) {
  const expected = getSecret_("KB_IMPORT_TOKEN");
  const given = String(token || "");
  if (expected.length < 32 || !given) return false;
  return sha256Hex_(given) === sha256Hex_(expected);   // bandingkan hash, bukan teks, agar waktunya seragam
}

function normalizeImportQuestion_(q) {
  return String(q || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

// Sel yang diawali = + - @ dianggap rumus oleh Sheets: tulis sebagai teks.
function sheetSafeText_(v) {
  const s = String(v === undefined || v === null ? "" : v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function getKbImportSheet_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(KB_IMPORT_SHEET_);
  if (!sheet) {
    sheet = ss.insertSheet(KB_IMPORT_SHEET_);
    sheet.appendRow(KB_IMPORT_HEADERS_);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function validateImportItem_(it) {
  if (!it || typeof it !== "object") return "Format materi tidak valid.";
  const L = KB_IMPORT_LIMITS_;
  const q = String(it.question || "").trim(), a = String(it.answer || "").trim();
  if (!q || !a) return "Pertanyaan dan jawaban wajib diisi.";
  if (q.length > L.question) return "Pertanyaan lebih dari " + L.question + " karakter.";
  if (a.length > L.answer) return "Jawaban lebih dari " + L.answer + " karakter.";
  if (String(it.category || "").length > L.category) return "Kategori terlalu panjang.";
  if (String(it.keywords || "").length > L.keywords) return "Keywords terlalu panjang.";
  const d = String(it.display || "").trim().toLowerCase();
  if (d && d !== "faq" && d !== "info_penting") return "Tampil_di hanya boleh faq atau info_penting.";
  return "";
}

function handleKbImportPost_(body) {
  try {
    let req;
    try { req = JSON.parse(String(body || "")); } catch (e) { return { success: false, message: "Format permintaan tidak valid." }; }
    if (!req || !kbImportTokenOk_(req.token)) return { success: false, message: "Token impor tidak valid." };

    if (req.action === "list") {
      const items = getCachedKnowledgeBase_().map(k => ({ id: k.id, category: k.category, question: k.question }));
      return { success: true, items: items };
    }
    if (req.action !== "import") return { success: false, message: "Aksi tidak dikenal." };

    const items = Array.isArray(req.items) ? req.items : [];
    if (!items.length || items.length > KB_IMPORT_MAX_ITEMS_) {
      return { success: false, message: "Kirim 1 sampai " + KB_IMPORT_MAX_ITEMS_ + " materi per permintaan." };
    }

    const existing = new Set(getCachedKnowledgeBase_().map(k => normalizeImportQuestion_(k.question)));
    const sheet = getKbImportSheet_();
    const batchId = "IMP_" + Date.now();

    const results = items.map(it => {
      const invalid = validateImportItem_(it);
      const q = String((it && it.question) || "").trim().slice(0, KB_IMPORT_LIMITS_.question);
      let r;
      if (invalid) r = { status: "Gagal", message: invalid };
      else if (existing.has(normalizeImportQuestion_(q))) r = { status: "Dilewati", message: "Pertanyaan yang sama sudah ada di KB." };
      else {
        const res = addKnowledgeItemAs_(KB_IMPORT_ACTOR_, it.category, it.keywords, q, it.answer, null,
          { display: it.display, links: it.links });
        r = { status: res && res.success ? "Masuk" : "Gagal", message: String((res && res.message) || ""), kbId: (res && res.kbId) || "" };
        if (res && res.success) existing.add(normalizeImportQuestion_(q));
      }
      const links = Array.isArray(it && it.links) ? it.links.join("\n") : String((it && it.links) || "");
      sheet.appendRow([new Date(), batchId, it && it.source, it && it.category, q, it && it.answer, it && it.keywords,
        it && it.display, links, r.status, r.kbId || "", r.message].map(sheetSafeText_));
      return { question: q, status: r.status, kbId: r.kbId || "", message: r.message };
    });
    return { success: true, batchId: batchId, results: results };
  } catch (e) {
    console.error("Impor KB gagal: " + (e && e.stack ? e.stack : e));
    return { success: false, message: "Impor gagal diproses. Lihat log eksekusi Apps Script." };
  }
}
