// ============================================================================
// FORMATTER JAWABAN & HELPER LAINNYA
// ============================================================================
function formatBotAnswer(text) {
  if (!text) return "";
  let formatted = text.trim();

  formatted = formatted.replace(/;\s*/g, ". ");
  formatted = formatted.replace(/\s+(\d+[\)\.])\s+/g, "<br>&nbsp;&nbsp;$1 ");
  formatted = formatted.replace(/\n+/g, "<br>");
  formatted = formatted.replace(/(<br>\s*)+/g, "<br>");
  formatted = formatted.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" class="chat-link">$1</a>');

  return `Berikut ini adalah informasi yang relevan dengan pertanyaan anda:<br><br>` + formatted.trim();
}

function formatMultiBotAnswers(items) {
  if (!items || items.length === 0) return "";

  if (items.length === 1) {
    return formatBotAnswer(items[0].answer);
  }

  let combinedText = items.map(item => {
    let text = item.answer.trim();
    text = text.replace(/;\s*/g, ". ");
    text = text.replace(/\s+(\d+[\)\.])\s+/g, "<br>&nbsp;&nbsp;$1 ");
    text = text.replace(/\n+/g, "<br>");
    text = text.replace(/(<br>\s*)+/g, "<br>");
    return `- ${text}`;
  }).join("<br>");

  combinedText = combinedText.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" class="chat-link">$1</a>');

  return `Berikut ini adalah informasi yang relevan dengan pertanyaan anda:<br><br>` + combinedText;
}

// ----------------------------------------------------------------------------
// KAMUS SINONIM (aliases -> target baku). Tambahkan grup baru di sini bila perlu.
// Catatan: pilih target berupa 1 kata/singkatan baku, dan jangan masukkan target
// itu sendiri sebagai alias agar tidak terjadi penggandaan kata.
// ----------------------------------------------------------------------------
const SYNONYM_MAP = [
  { target: "mata kuliah", aliases: ["matkul", "makul", "mata kuliah", "matakuliah", "courses"] },
  { target: "program studi", aliases: ["prodi", "program studi", "jurusan", "dept"] },
  { target: "proyek akhir", aliases: ["ta", "tugas akhir", "skripsi", "proyek akhir", "pa"] },
  { target: "praktik kerja lapangan", aliases: ["pkl", "magang", "internship", "kerja lapangan"] },
  { target: "kartu rencana studi", aliases: ["krs", "krs online", "pengisian krs"] },
  { target: "indeks prestasi akumulatif", aliases: ["ipk", "ip", "nilai ipk"] },
  { target: "ijazah", aliases: ["skl", "surat keterangan lulus", "ijazah"] },
  // --- Tambahan untuk memahami variasi bentuk pertanyaan ---
  { target: "uts", aliases: ["ujian tengah semester", "ujian tengah"] },
  { target: "uas", aliases: ["ujian akhir semester", "ujian akhir"] },
  { target: "jadwal", aliases: ["kapan", "tanggal", "schedule", "timeline"] },
  { target: "presensi", aliases: ["absensi", "kehadiran", "absen", "daftar hadir"] },
  { target: "cuti", aliases: ["cuti akademik", "cuti kuliah", "cuti studi", "berhenti sementara"] },
  { target: "remedial", aliases: ["remidi", "ujian perbaikan", "perbaikan nilai"] },
  { target: "dispensasi", aliases: ["dispen", "keringanan"] },
  { target: "ukt", aliases: ["uang kuliah tunggal", "spp", "biaya kuliah"] },
  { target: "mbkm", aliases: ["merdeka belajar", "kampus merdeka"] },
  { target: "sks", aliases: ["satuan kredit semester"] }
];

// Regex dikompilasi sekali per eksekusi (normalizeText dipanggil ratusan kali per pertanyaan)
let _synonymRegexList = null;
function getSynonymRegexList_() {
  if (!_synonymRegexList) {
    _synonymRegexList = [];
    SYNONYM_MAP.forEach(item => {
      item.aliases.forEach(alias => {
        _synonymRegexList.push({ regex: new RegExp("\\b" + alias + "\\b", "g"), target: item.target });
      });
    });
  }
  return _synonymRegexList;
}

function normalizeText(str) {
  if (!str) return "";
  let text = String(str).toLowerCase();

  getSynonymRegexList_().forEach(entry => {
    text = text.replace(entry.regex, entry.target);
  });

  return text.replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

// ----------------------------------------------------------------------------
// TOKENISASI UNTUK PENCOCOKAN (stopword + stemming ringan bahasa Indonesia)
// ----------------------------------------------------------------------------
const MATCH_STOP_WORDS = new Set([
  "bagaimana", "apakah", "berapa", "dimana", "kapan", "siapa", "mengapa", "kenapa",
  "dengan", "untuk", "pada", "adalah", "cara", "proses", "info", "informasi", "mengenai",
  "tentang", "tolong", "kak", "di", "bawah", "terdekat", "rekomendasi", "juta", "membuat",
  "apa", "saja", "ada", "yang", "saya", "mengajukan", "saat", "ini",
  "dan", "atau", "itu", "bisa", "dapat", "gimana", "gmn", "akan", "sudah", "sih", "dong", "nih",
  "ya", "kah", "dari", "ke", "oleh", "mohon", "minta", "ingin", "mau", "tahu", "tau", "agar",
  "supaya", "jika", "kalau", "bila", "harus", "perlu", "tersebut", "setelah", "sebelum", "sedang",
  "lagi", "masih", "belum", "min", "admin", "bot", "diva", "halo", "hai", "hi", "selamat",
  "pagi", "siang", "sore", "malam", "terima", "kasih", "makasih", "dilaksanakan", "diadakan",
  "berlangsung", "pelaksanaan", "mengenai", "seputar", "terkait", "sebuah", "para"
]);

// Stemmer konservatif: sengaja tidak menghapus awalan "se"/"ke"/"pe" agar kata seperti
// "semester" atau "dispensasi" tidak rusak. Dipakai di sisi pertanyaan DAN data KB.
function stemIndo(word) {
  if (!word || word.length <= 4 || /\d/.test(word)) return word;
  let w = word;

  if (w.length > 6 && /nya$/.test(w)) w = w.slice(0, -3);

  let prefixed = false;
  const m = w.match(/^(meng|meny|mem|men|peng|peny|pem|pen|ber|ter|per)(.{4,})$/);
  if (m) {
    w = m[2];
    prefixed = true;
  } else if (/^di.{4,}(kan|an)$/.test(w)) {
    w = w.slice(2);
    prefixed = true;
  }

  if (w.length > 4 && /kan$/.test(w)) w = w.slice(0, -3);
  else if (w.length > 4 && /an$/.test(w)) w = w.slice(0, -2);
  else if (prefixed && w.length > 4 && /i$/.test(w)) w = w.slice(0, -1);

  return w;
}

function tokenizeForMatch(text) {
  const tokens = normalizeText(text)
    .split(" ")
    .filter(w => w.length >= 2 && !MATCH_STOP_WORDS.has(w))
    .map(stemIndo);
  return Array.from(new Set(tokens));
}

// Tanda kutip ikut di-escape: teks ini juga dipakai di dalam href="..." pada link otomatis.
function escapeHtmlServer(str) {
  return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function detectProdiCode(query) {
  const prodiMap = {
    'trpl': ['trpl', 'perangkat lunak', 'rekayasa perangkat lunak', 'rpl'],
    'kmn': ['kmn', 'komunikasi digital', 'komunikasi digital dan media', 'penyiaran'],
    'eko': ['eko', 'ekowisata', 'pariwisata'],
    'trk': ['trk', 'rekayasa komputer', 'komputer'],
    'sjmp': ['sjmp', 'jaminan mutu pangan', 'mutu pangan', 'haccp'],
    'mijmg': ['mijmg', 'jasa makanan', 'gizi', 'kuliner'],
    'tmp': ['tmp', 'pembenihan ikan', 'akuakultur', 'perikanan'],
    'tmt': ['tmt', 'ternak', 'peternakan'],
    'mab': ['mab', 'agribisnis'],
    'mni': ['mni', 'manajemen industri', 'ppic', 'ppc'],
    'aka': ['aka', 'analisis kimia', 'kimia'],
    'tml': ['tml', 'teknik lingkungan', 'lingkungan', 'hse', 'amdal'],
    'akn': ['akn', 'akuntansi', 'pajak', 'audit'],
    'pvet': ['pvet', 'paramedik veteriner', 'perawat hewan', 'vet nurse'],
    'tmpp': ['tmpp', 'produksi perkebunan', 'perkebunan', 'sawit'],
    'ppp': ['ppp', 'masyarakat pertanian', 'penyuluhan pertanian']
  };

  // Pencocokan per KATA UTUH (\b). Sebelumnya memakai includes() sehingga kata
  // "akademik" atau "akan" dikira prodi "aka", dan "ekonomi" dikira prodi "eko".
  for (let code in prodiMap) {
    if (prodiMap[code].some(keyword => new RegExp("\\b" + keyword + "\\b").test(query))) {
      return code;
    }
  }
  return null;
}

function formatSpecificSemesterResponse(prodiItem, prodiName, semester) {
  const fullAnswer = prodiItem.answer;
  const semRegex = new RegExp(`•\\s*Sem\\s*${semester}:\\s*([^•\\n]+)`, 'i');
  const match = fullAnswer.match(semRegex);
  
  if (match && match[1]) {
    const matkulList = match[1].trim()
      .split(',')
      .map(item => `  • ${item.trim()}`)
      .join('<br>');
      
    return `Berikut ini adalah informasi yang relevan dengan pertanyaan anda:<br><br>` +
           `<b>📚 Daftar Mata Kuliah - Program Studi ${prodiName}</b><br>` +
           `<b>📌 Semester ${semester}:</b><br><br>` +
           `${matkulList}<br><br>` +
           `💡 <i>Ketik "kurikulum ${prodiName}" untuk melihat seluruh semester.</i>`;
  }
  
  return `Mohon maaf, informasi mata kuliah Semester ${semester} untuk Prodi ${prodiName} tidak ditemukan.`;
}

// Teks pengguna yang diawali = + - @ akan dibaca Google Sheets sebagai rumus.
// Tanda kutip satu di depan membuatnya tersimpan sebagai teks biasa (tidak ikut terbaca oleh getValues).
function sheetSafeText_(value) {
  return String(value == null ? "" : value).replace(/^([=+\-@])/, "'$1");
}

function logUnmatchedQuery_(query) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let logSheet = ss.getSheetByName("Unmatched_Queries");
    if (!logSheet) {
      logSheet = ss.insertSheet("Unmatched_Queries");
      logSheet.appendRow(["Timestamp", "Pertanyaan Pengguna", "Status"]);
    }
    logSheet.appendRow([new Date(), sheetSafeText_(query), "Perlu Ditambahkan ke KB"]);
  } catch (e) {}
}
