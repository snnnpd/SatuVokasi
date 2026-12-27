// ============================================================================
// VARIASI PERTANYAAN OTOMATIS (kolom "variasi_pertanyaan")
// ============================================================================
// Saat admin menyimpan materi KB, Gemini membuat beberapa cara lain mahasiswa menanyakan hal yang sama.
// Variasi ikut di-embed dan ikut dicocokkan secara lexical, sehingga recall naik tanpa kerja manual.
const VAR_CONFIG = {
  ENABLED: true,
  COUNT: 4,        // jumlah variasi yang diminta
  MAX_LEN: 160     // panjang maksimum satu variasi
};

const VAR_SYSTEM_PROMPT =
  "Anda adalah modul pembuat variasi pertanyaan untuk chatbot layanan akademik Sekolah Vokasi IPB University. " +
  "Diberikan satu pertanyaan baku dari Knowledge Base, buat variasi cara mahasiswa menanyakan HAL YANG SAMA. JANGAN menjawab pertanyaan.\n" +
  "Aturan:\n" +
  "1. Maknanya harus identik dengan pertanyaan asli. Jangan menambah informasi, asumsi, atau topik baru.\n" +
  "2. Beragamkan gaya: formal, santai, singkat, dan satu yang memakai singkatan/bahasa gaul umum mahasiswa.\n" +
  "3. Pertahankan istilah akademik dan angka apa adanya (UTS, UAS, KRS, UKT, SKS, IPK, MBKM, nama prodi, 80%, dst).\n" +
  "4. Tulis dalam bahasa Indonesia. Setiap variasi berupa satu kalimat tanya/perintah pendek.\n" +
  "5. Jangan mengulang pertanyaan asli dan jangan menyertakan karakter '|'.";

function matchVariationHeader_(h) {
  return h.includes("variasi") || h.includes("paraphrase") || h.includes("parafrase");
}

// Mengembalikan string "variasi 1 | variasi 2 | ..." atau "" bila gagal/dimatikan.
function generateQuestionVariations_(question, keywords, category) {
  try {
    if (!VAR_CONFIG.ENABLED) return "";
    const q = String(question || "").trim();
    if (!q) return "";

    const userText =
      "Kategori: " + String(category || "-") + "\n" +
      "Kata kunci: " + String(keywords || "-") + "\n" +
      "Pertanyaan baku: " + q + "\n" +
      "Buat " + VAR_CONFIG.COUNT + " variasi.";

    const result = callGeminiGenerate_({
      system: VAR_SYSTEM_PROMPT,
      user: userText,
      schema: {
        type: "OBJECT",
        properties: { variations: { type: "ARRAY", items: { type: "STRING" } } },
        required: ["variations"]
      },
      temperature: 0.4,
      maxOutputTokens: 512
    });
    if (!result) return "";

    let list = [];
    try {
      const obj = JSON.parse(String(result.text).replace(/```json|```/g, "").trim());
      list = Array.isArray(obj.variations) ? obj.variations : [];
    } catch (e) {
      return "";
    }

    const seen = new Set([q.toLowerCase()]);
    const clean = [];
    list.forEach(v => {
      const s = String(v || "").replace(/[|\r\n]+/g, " ").replace(/\s+/g, " ").trim();
      const key = s.toLowerCase();
      if (s.length >= 5 && s.length <= VAR_CONFIG.MAX_LEN && !seen.has(key)) {
        seen.add(key);
        clean.push(s);
      }
    });
    return clean.slice(0, Math.max(VAR_CONFIG.COUNT, 5)).join(" | ");
  } catch (e) {
    Logger.log("generateQuestionVariations_ error: " + e.message);
    return "";
  }
}

// ----------------------------------------------------------------------------
// ISI ULANG BARIS LAMA (jalankan manual dari editor Apps Script)
// ----------------------------------------------------------------------------
// Hanya mengisi baris yang kolom variasinya KOSONG; variasi yang ditulis manual tidak ditimpa.
// Setelah selesai, jalankan generateVectorsForKnowledgeBase() agar vektor ikut diperbarui.
function generateVariationsForExistingKB() {
  requireEditor_();
  const deadline = Date.now() + 4.5 * 60 * 1000;
  let filled = 0, failed = 0, remaining = 0;
  const items = getSupabaseKnowledgeBaseData_();

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (String(item.variations || "").trim()) continue;
    if (Date.now() > deadline) { remaining++; continue; }

    const variations = generateQuestionVariations_(item.question, item.keywords, item.category);
    if (!variations) {
      failed++;
      continue;
    }

    const updated = {
      id: item.id,
      source_sheet: item.source_sheet || "Supabase",
      category: item.category,
      intent: item.intent || "",
      keywords: item.keywords || "",
      question: item.question,
      answer: item.answer,
      variations: variations,
      display: item.display || "",
      file_url: item.file_url || "",
      file_name: item.file_name || "",
      links: item.links || ""
    };
    const embeddingFields = buildSupabaseEmbeddingFields_(updated);
    Object.assign(updated, embeddingFields);
    upsertSupabaseKnowledgeBaseRecord_(updated);
    filled++;
    Utilities.sleep(300);
  }

  clearKBCache_();
  Logger.log(`Variasi pertanyaan terisi: ${filled} record, gagal: ${failed}, tersisa (batas waktu): ${remaining}.`);
  if (remaining > 0) Logger.log("Masih ada record tersisa, jalankan fungsi ini sekali lagi.");
  Logger.log("Variasi dan embedding disimpan pada tabel Supabase knowledge_base.");
  return { success: failed === 0, filled: filled, failed: failed, remaining: remaining, total: items.length };
}
