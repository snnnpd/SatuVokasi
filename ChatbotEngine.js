// ============================================================================
// ENGINE MATCHING CHATBOT HYBRID (SEMANTIC + LEXICAL BERBOBOT IDF + QUERY UNDERSTANDING)
// ============================================================================

// Parameter yang bisa disetel. Jalankan debugChatbot("pertanyaan") untuk melihat skor
// cosine/lexical/final setiap kandidat, lalu sesuaikan nilai di bawah berdasarkan data Anda.
const MATCH_CONFIG = {
  SEM_FLOOR: 0.55,            // cosine di bawah ini dianggap tidak mirip sama sekali
  SEM_CEIL: 0.85,             // cosine di atas ini dianggap sangat mirip
  SEM_ALONE: 0.80,            // cosine minimal bila TIDAK ada satu pun kata yang cocok
  W_SEMANTIC: 0.6,            // bobot skor semantik pada skor akhir
  W_LEXICAL: 0.4,             // bobot skor lexical pada skor akhir
  MIN_FINAL_HYBRID: 0.45,     // skor akhir minimal (mode hybrid)
  MIN_LEX_ONLY: 0.5,          // skor lexical minimal bila vektor tidak tersedia
  MIN_COVERAGE_LEX_ONLY: 0.4, // cakupan kata minimal bila vektor tidak tersedia
  CONFIDENT_FINAL: 0.60,      // di bawah ini + selisih tipis = dianggap ambigu
  AMBIGUOUS_MARGIN: 0.03,     // selisih skor peringkat 1 & 2 yang dianggap "mirip"
  SECOND_ANSWER_MARGIN: 0.08, // jawaban ke-2 ikut ditampilkan jika selisih skor <= ini
  SECOND_ANSWER_NEEDS_NEW_TOKEN: true, // jawaban ke-2 hanya tampil jika membawa kata pembeda yang belum dicakup jawaban ke-1
  MAX_ANSWERS: 2,
  // Kata bermakna pada pertanyaan yang TIDAK ada di KB mana pun menurunkan cakupan
  // (pertanyaan tentang topik yang tidak dikenal KB, mis. "remedial"). 0 = fitur dimatikan.
  UNKNOWN_TOKEN_WEIGHT: 0.4,  // bobot per kata tak dikenal, relatif terhadap bobot kata terlangka
  UNKNOWN_TOKEN_CAP: 2,       // maksimum jumlah kata tak dikenal yang dihitung
  // Syarat bukti topik: kandidat hanya diterima bila minimal satu kata cocok BUKAN kata umum/prosedural/institusi,
  // kecuali kemiripan semantik (cosine) sudah >= nilai di bawah. Mencegah pertanyaan tentang topik yang
  // tidak ada di KB (mis. "alur remedial di SV IPB") lolos hanya karena cocok di kata "alur" atau "ipb".
  TOPIC_EVIDENCE_MIN_COS: 0.75,
  // Kata terlalu umum: tidak dianggap sebagai pembeda antar dua kandidat (pertanyaan majemuk)
  // dan tidak dianggap sebagai bukti topik.
  GENERIC_TOKENS: ["semester", "jadwal", "kuliah", "mahasiswa"],
  // Kata prosedural: menandakan "jenis pertanyaan", bukan topiknya. Tidak dianggap bukti topik.
  PROCEDURAL_TOKENS: ["alur", "prosedur", "tahapan", "tahap", "tata", "cara", "pengajuan", "mengajukan",
                      "ajukan", "syarat", "persyaratan", "ketentuan", "aturan", "langkah", "lengkap", "mekanisme"],
  // Kata institusi: muncul di hampir semua pertanyaan/jawaban KB ("SV IPB", "Sekolah Vokasi IPB"),
  // sehingga tidak membedakan topik. Tidak dianggap bukti topik.
  INSTITUTION_TOKENS: ["ipb", "sv", "vokasi", "sekolah", "university", "universitas", "kampus", "akademik", "diva"]
};

// Himpunan kata non-topik (umum + prosedural + institusi), termasuk bentuk setelah stemming.
let _nonTopicalSet = null;
function getNonTopicalSet_() {
  if (!_nonTopicalSet) {
    const set = new Set();
    MATCH_CONFIG.GENERIC_TOKENS
      .concat(MATCH_CONFIG.PROCEDURAL_TOKENS)
      .concat(MATCH_CONFIG.INSTITUTION_TOKENS)
      .forEach(w => {
        const lw = String(w).toLowerCase();
        set.add(lw);
        set.add(stemIndo(lw));
      });
    _nonTopicalSet = set;
  }
  return _nonTopicalSet;
}

function askChatbot(userQuery, attachmentData) {
  const UNIVERSAL_FALLBACK = "Mohon maaf, belum ada jawaban yang sesuai dengan pertanyaan anda saat ini. Mohon untuk meneruskan pertanyaan anda beserta lampiran ke helpcenter.ipb.ac.id.";
  const rawQuery = (userQuery || "").trim();
  const logText = rawQuery || (attachmentData ? `[Sisipan: ${attachmentData.name}]` : "");

  // Menyisipkan interactionId (dipakai tombol 👍/👎 di UI) bila log berhasil ditulis
  const withId = function(result, id) {
    if (id) result.interactionId = id;
    return result;
  };

  try {
    // Poin 5: Pemrosesan jika pengguna menyisipkan file dari penyimpanan internal
    if (attachmentData && attachmentData.base64) {
      const attachResult = analyzeAttachmentWithGemini(rawQuery, attachmentData);
      const attachId = logChatInteraction(logText, { kind: "lampiran", mode: "gemini_lampiran" });
      return attachResult && attachResult.success ? withId(attachResult, attachId) : attachResult;
    }

    if (!rawQuery) {
      return { 
        success: true, 
        answer: "Halo! Saya DIVA (Digital Interactive Vocational Assistant), asisten virtual akademik resmi Sekolah Vokasi IPB. Ada yang bisa saya bantu?" 
      };
    }

    const kb = getCachedKnowledgeBase();
    const resolved = resolveQuery_(rawQuery, kb);

    const topMatch = resolved.ranked && resolved.ranked.length ? resolved.ranked[0] : null;
    const topScore = topMatch ? Math.round(topMatch.finalScore * 1000) / 1000 : "";
    const kbQuestion = (resolved.items || []).map(it => it.question).join(" || ").substring(0, 300);

    if (resolved.kind === "prodi") {
      const prodiId = logChatInteraction(logText, { kind: "prodi", score: "", kbQuestion: kbQuestion, mode: "shortcut_prodi" });
      return withId({ success: true, answer: resolved.html }, prodiId);
    }

    if (resolved.kind === "fallback") {
      logChatInteraction(logText, { kind: "fallback", score: topScore, kbQuestion: "", mode: "fallback" });
      logUnmatchedQuery(rawQuery);
      return { success: true, answer: UNIVERSAL_FALLBACK };
    }

    if (resolved.kind === "clarify") {
      const clarifyId = logChatInteraction(logText, { kind: "klarifikasi", score: topScore, kbQuestion: kbQuestion, mode: "klarifikasi" });
      return withId({ success: true, answer: buildClarificationAnswer_(resolved.items) }, clarifyId);
    }

    // Jawaban dari KB. Tahap Generation (grounded) merangkai jawaban hanya dari baris KB terpilih.
    const gen = generateGroundedAnswer_(rawQuery, resolved);

    if (gen && gen.status === "no_answer" && GEN_CONFIG.FALLBACK_ON_NO_ANSWER) {
      logChatInteraction(logText, { kind: "fallback", score: topScore, kbQuestion: kbQuestion, mode: "generation_no_answer" });
      logUnmatchedQuery(rawQuery);
      return { success: true, answer: UNIVERSAL_FALLBACK };
    }

    let answerHtml = null;
    let mode = "verbatim";
    if (gen && gen.status === "generated") {
      answerHtml = gen.html;
      mode = "generated";
    }
    if (!answerHtml) answerHtml = formatMultiBotAnswers(resolved.items);

    const answerId = logChatInteraction(logText, { kind: "jawaban", score: topScore, kbQuestion: kbQuestion, mode: mode });
    return withId({ success: true, answer: answerHtml }, answerId);
  } catch (err) {
    logChatInteraction(logText, { kind: "error", mode: String(err.message).substring(0, 100) });
    return {
      success: false,
      answer: "Terjadi kesalahan sistem internal: " + err.message
    };
  }
}

// ----------------------------------------------------------------------------
// INTI PENCARIAN (TANPA EFEK SAMPING: tidak menulis log apa pun)
// Dipakai oleh askChatbot() dan oleh alat uji akurasi (Evaluation.gs).
// Mengembalikan {kind: "prodi" | "answer" | "clarify" | "fallback", items, ranked, html?}
// ----------------------------------------------------------------------------
function resolveQuery_(rawQuery, kb) {
  const normalizedQuery = normalizeText(rawQuery);

  const prodiCode = detectProdiCode(normalizedQuery);
  const semesterMatch = normalizedQuery.match(/(?:semester|sem)\s*([1-8])/i);
  const detectedSemester = semesterMatch ? parseInt(semesterMatch[1]) : null;

  if (prodiCode) {
    const prodiItem = kb.find(item => item.intent === `ask_prodi_${prodiCode}`);
    if (prodiItem) {
      if (detectedSemester) {
        return {
          kind: "prodi",
          items: [prodiItem],
          ranked: [],
          html: formatSpecificSemesterResponse(prodiItem, prodiCode.toUpperCase(), detectedSemester)
        };
      } else if (normalizedQuery.includes("mata kuliah") || normalizedQuery.includes("matkul") || normalizedQuery.includes("kurikulum") || normalizedQuery.includes("profil") || normalizedQuery.includes("prospek")) {
        // Catatan: normalizeText() mengubah "matkul" -> "mata kuliah", jadi pengecekan
        // "matkul" saja (kode lama) tidak pernah terpenuhi.
        return {
          kind: "prodi",
          items: [prodiItem],
          ranked: [],
          html: formatBotAnswer(prodiItem.answer)
        };
      }
    }
  }

  // TAHAP 1: pencarian semantic melalui Supabase pgvector + lexical lokal.
  const queryVector = getEmbedding(rawQuery, "RETRIEVAL_QUERY");
  const querySemanticScores = queryVector
    ? getSemanticScoresFromSupabase_(queryVector, kb)
    : null;
  let ranked = rankKnowledgeBase_(rawQuery, kb, queryVector, null, querySemanticScores, null);

  // TAHAP 2 (Opsi 3): jika belum yakin, tulis ulang pertanyaan dengan Gemini lalu cari ulang
  let usedUnderstanding = false;
  const firstPassConfident = ranked.length > 0 && ranked[0].accepted &&
                             ranked[0].finalScore >= QU_CONFIG.SKIP_IF_FINAL_AT_LEAST;
  if (!firstPassConfident) {
    const understanding = understandQuery(rawQuery);
    if (understanding) {
      const understandingSemanticScores = understanding.vector
        ? getSemanticScoresFromSupabase_(understanding.vector, kb)
        : null;
      ranked = rankKnowledgeBase_(
        rawQuery, kb, queryVector, understanding,
        querySemanticScores, understandingSemanticScores
      );
      usedUnderstanding = true;
    }
  }

  const accepted = ranked.filter(m => m.accepted);

  if (accepted.length === 0) {
    return { kind: "fallback", items: [], ranked: ranked, usedUnderstanding: usedUnderstanding };
  }

  const decision = decideAnswer_(accepted);
  return {
    kind: decision.type === "clarify" ? "clarify" : "answer",
    items: decision.items,
    ranked: ranked,
    usedUnderstanding: usedUnderstanding
  };
}

// ----------------------------------------------------------------------------
// PROFIL TOKEN SETIAP BARIS KB
// ----------------------------------------------------------------------------
function buildItemProfile_(item) {
  const qTokens = tokenizeForMatch(item.question);
  const kTokens = tokenizeForMatch(item.keywords);
  const cTokens = tokenizeForMatch(item.category);

  const variationTokenLists = String(item.variations || "")
    .split(/[|\n]+/)
    .map(v => v.trim())
    .filter(Boolean)
    .map(v => tokenizeForMatch(v));

  const vSet = new Set();
  variationTokenLists.forEach(list => list.forEach(t => vSet.add(t)));

  // Setiap frasa pada kolom keywords (dipisah koma/titik koma) dijadikan satu unit
  const keywordPhrases = String(item.keywords || "")
    .split(/[,;\n]+/)
    .map(p => tokenizeForMatch(p))
    .filter(tokens => tokens.length >= 1);

  const all = new Set();
  qTokens.forEach(t => all.add(t));
  kTokens.forEach(t => all.add(t));
  cTokens.forEach(t => all.add(t));
  vSet.forEach(t => all.add(t));

  return {
    item: item,
    qTokens: qTokens,
    qSet: new Set(qTokens),
    kSet: new Set(kTokens),
    cSet: new Set(cTokens),
    vSet: vSet,
    variationTokenLists: variationTokenLists,
    keywordPhrases: keywordPhrases,
    allTokens: Array.from(all),
    normQuestion: normalizeText(item.question)
  };
}

function diceCoefficient_(aTokens, bTokens) {
  if (!aTokens.length || !bTokens.length) return 0;
  const bSet = new Set(bTokens);
  let overlap = 0;
  aTokens.forEach(t => { if (bSet.has(t)) overlap++; });
  return (2 * overlap) / (aTokens.length + bTokens.length);
}

function clamp01_(x) {
  return Math.max(0, Math.min(1, x));
}

// ----------------------------------------------------------------------------
// SKOR SATU KANDIDAT UNTUK SATU VERSI PERTANYAAN
// ----------------------------------------------------------------------------
function scoreProfileForVariant_(p, v, idf, C, nonTopical) {
  // ---- Skor lexical ----
  let matchedWeight = 0;
  const matched = [];   // kata pertanyaan yang cocok kuat dengan baris KB ini (dipakai deteksi pertanyaan majemuk)
  v.knownTokens.forEach(t => {
    let factor = 0;
    if (p.kSet.has(t) || p.vSet.has(t)) factor = 1;
    else if (p.qSet.has(t)) factor = 0.9;
    else if (p.cSet.has(t)) factor = 0.35;
    if (factor >= 0.9) matched.push(t);
    matchedWeight += idf(t) * factor;
  });

  // Keywords dari Gemini: hanya MENAMBAH skor cocok (bobot 0.5), tidak menambah penyebut cakupan,
  // sehingga kata tambahan yang tidak ada di KB tidak menurunkan skor.
  let extraWeight = 0;
  v.extraTokens.forEach(t => {
    if (p.kSet.has(t) || p.vSet.has(t) || p.qSet.has(t)) {
      extraWeight += idf(t) * 0.5;
      if (!matched.includes(t)) matched.push(t);
    }
  });

  const coverage = v.totalWeight > 0 ? Math.min(1, (matchedWeight + extraWeight) / v.totalWeight) : 0;

  let dice = diceCoefficient_(v.tokens, p.qTokens);
  p.variationTokenLists.forEach(list => { dice = Math.max(dice, diceCoefficient_(v.tokens, list)); });
  p.keywordPhrases.forEach(list => { dice = Math.max(dice, diceCoefficient_(v.tokens, list)); });

  const phraseBonus = p.keywordPhrases.some(ph => ph.length >= 2 && ph.every(t => v.tokenSet.has(t))) ? 0.15 : 0;

  let lex = Math.min(1, 0.65 * coverage + 0.25 * dice + phraseBonus);
  if (p.normQuestion && v.exactNorm && p.normQuestion === v.exactNorm) lex = 1;

  // Kata cocok yang benar-benar menunjukkan TOPIK (bukan kata umum / prosedural / institusi)
  const topical = matched.filter(t => !nonTopical.has(t));

  // ---- Skor semantik ----
  // Bila semanticScores tersedia, skor berasal dari Supabase pgvector.
  // Kandidat yang tidak ditemukan diberi skor 0 selama record memiliki embedding.
  // Bila RPC tidak dipanggil (misalnya embedding query tidak tersedia), mekanisme
  // lexical-only lama tetap digunakan; tidak ada cosine lokal sebagai sumber aktif.
  let cos = null;
  if (v.semanticScores) {
    const itemId = String(p.item.id || "");
    if (Object.prototype.hasOwnProperty.call(v.semanticScores, itemId)) {
      cos = v.semanticScores[itemId];
    } else if (p.item.vector) {
      cos = 0;
    }
  }

  // ---- Gabungan + aturan penerimaan ----
  let finalScore = 0;
  let accepted = false;

  if (cos !== null) {
    const semNorm = clamp01_((cos - C.SEM_FLOOR) / (C.SEM_CEIL - C.SEM_FLOOR));
    finalScore = C.W_SEMANTIC * semNorm + C.W_LEXICAL * lex;
    accepted = finalScore >= C.MIN_FINAL_HYBRID;
    if (lex === 0 && cos < C.SEM_ALONE) accepted = false;   // tanpa kata cocok: semantik harus sangat tinggi
    if (cos < C.SEM_FLOOR && lex < 0.7) accepted = false;   // semantik rendah: lexical harus sangat kuat
    if (topical.length === 0 && cos < C.TOPIC_EVIDENCE_MIN_COS) accepted = false; // tanpa bukti topik: semantik harus tinggi
  } else {
    // Vektor tidak tersedia (API gagal / baris belum di-embed): hanya lexical, dengan ambang lebih ketat
    finalScore = (v.vector ? 0.8 : 1) * lex;
    accepted = lex >= C.MIN_LEX_ONLY && coverage >= C.MIN_COVERAGE_LEX_ONLY && topical.length > 0;
  }

  return {
    item: p.item,
    cos: cos,
    lex: lex,
    coverage: coverage,
    finalScore: finalScore,
    accepted: accepted,
    matched: matched,
    topical: topical,
    unknown: v.unknownTokens,
    via: v.label
  };
}

// ----------------------------------------------------------------------------
// SEMANTIC SEARCH MELALUI SUPABASE PGVECTOR
// ----------------------------------------------------------------------------
// Mengembalikan peta { [knowledge_base.id]: cosine_similarity }.
// Seluruh KB diminta sebagai kandidat (maksimum 100) agar lexical ranking tetap
// dapat menilai semua record dan tidak kehilangan kandidat di luar top-K kecil.
function getSemanticScoresFromSupabase_(queryVector, kb) {
  if (!queryVector) return null;
  if (typeof searchSupabaseKnowledgeBaseSemantic_ !== "function") {
    throw new Error("Fungsi searchSupabaseKnowledgeBaseSemantic_ tidak ditemukan. Periksa SupabaseKnowledgeBase.js.");
  }

  const candidateCount = Math.max(1, Math.min((kb || []).length || 1, 100));
  const matches = searchSupabaseKnowledgeBaseSemantic_(queryVector, candidateCount);
  if (!Array.isArray(matches)) {
    throw new Error("Respons Semantic Search Supabase tidak valid.");
  }

  const scoreMap = Object.create(null);
  matches.forEach(match => {
    const id = String(match && match.id || "");
    const similarity = Number(match && match.similarity);
    if (id && Number.isFinite(similarity)) {
      scoreMap[id] = Math.max(-1, Math.min(1, similarity));
    }
  });
  return scoreMap;
}

// ----------------------------------------------------------------------------
// PERINGKAT KANDIDAT: skor semantik (cosine) + skor lexical (IDF, frasa, dice)
// understanding (opsional) = hasil understandQuery(): kandidat dinilai dengan
// pertanyaan asli DAN versi baku, lalu diambil versi yang paling cocok.
// ----------------------------------------------------------------------------
function rankKnowledgeBase_(rawQuery, kb, queryVector, understanding, querySemanticScores, understandingSemanticScores) {
  const C = MATCH_CONFIG;
  const nonTopical = getNonTopicalSet_();

  const variantDefs = [{
    label: "asli",
    text: rawQuery,
    extraText: "",
    exactText: rawQuery,
    vector: queryVector,
    semanticScores: querySemanticScores || null
  }];
  if (understanding && understanding.canonical) {
    variantDefs.push({
      label: "baku",
      text: understanding.canonical,
      extraText: (understanding.keywords || []).join(" "),
      exactText: understanding.canonical,
      vector: understanding.vector || null,
      semanticScores: understandingSemanticScores || null
    });
  }

  const profiles = kb
    .filter(item => item && item.answer)
    .map(item => buildItemProfile_(item));

  // Document frequency -> IDF: kata umum ("semester") bernilai kecil,
  // kata khas ("uts", "cuti", "trpl") bernilai besar.
  const docFreq = Object.create(null);
  profiles.forEach(p => p.allTokens.forEach(t => { docFreq[t] = (docFreq[t] || 0) + 1; }));
  const N = profiles.length;
  const idf = t => Math.log((N + 1) / ((docFreq[t] || 0) + 1)) + 1;
  const maxIdf = Math.log(N + 1) + 1; // bobot kata yang tidak muncul di KB mana pun

  const variants = variantDefs.map(def => {
    const tokens = tokenizeForMatch(def.text);
    const tokenSet = new Set(tokens);
    const knownTokens = tokens.filter(t => docFreq[t]);
    const extraTokens = tokenizeForMatch(def.extraText).filter(t => !tokenSet.has(t) && docFreq[t]);

    // Kata bermakna yang tidak ada di KB mana pun (bukan angka, minimal 3 huruf) menandakan
    // pertanyaan mungkin tentang topik yang belum ada di KB. Ikut dihitung di penyebut cakupan
    // (dengan batas jumlah) agar kata umum seperti "alur" tidak membuat cakupan tampak tinggi.
    const unknownTokens = tokens.filter(t => !docFreq[t] && t.length >= 3 && !/\d/.test(t));
    const unknownWeight = Math.min(unknownTokens.length, C.UNKNOWN_TOKEN_CAP) * C.UNKNOWN_TOKEN_WEIGHT * maxIdf;

    return {
      label: def.label,
      vector: def.vector,
      semanticScores: def.semanticScores || null,
      tokens: tokens,
      tokenSet: tokenSet,
      knownTokens: knownTokens,
      extraTokens: extraTokens,
      unknownTokens: unknownTokens,
      totalWeight: knownTokens.reduce((sum, t) => sum + idf(t), 0) + unknownWeight,
      exactNorm: normalizeText(def.exactText)
    };
  });

  const results = profiles.map(p => {
    let best = null;
    variants.forEach(v => {
      const r = scoreProfileForVariant_(p, v, idf, C, nonTopical);
      if (!best ||
          (r.accepted && !best.accepted) ||
          (r.accepted === best.accepted && r.finalScore > best.finalScore)) {
        best = r;
      }
    });
    return best;
  });

  results.sort((a, b) => b.finalScore - a.finalScore);
  return results;
}

// ----------------------------------------------------------------------------
// KEPUTUSAN: jawab 1-2 entri, atau minta klarifikasi bila ambigu
// ----------------------------------------------------------------------------
function decideAnswer_(accepted) {
  const C = MATCH_CONFIG;
  const top = accepted[0];
  const generic = new Set(C.GENERIC_TOKENS);

  const distinctMatches = list => {
    const seen = [];
    const out = [];
    list.forEach(m => {
      const ans = m.item.answer.trim();
      if (!seen.includes(ans)) {
        seen.push(ans);
        out.push(m);
      }
    });
    return out;
  };

  // Pertanyaan majemuk ("UTS dan UAS"): dua kandidat saling melengkapi bila masing-masing
  // cocok pada kata pembeda yang BERBEDA (bukan kata umum seperti "semester"/"jadwal").
  const isComplementary = (a, b) => {
    const setA = new Set((a.matched || []).filter(t => !generic.has(t)));
    const setB = new Set((b.matched || []).filter(t => !generic.has(t)));
    const onlyA = Array.from(setA).filter(t => !setB.has(t));
    const onlyB = Array.from(setB).filter(t => !setA.has(t));
    return onlyA.length > 0 && onlyB.length > 0;
  };

  // Ambigu: skor rendah dan peringkat teratas berdekatan dengan jawaban yang berbeda
  if (top.finalScore < C.CONFIDENT_FINAL) {
    const nearTop = accepted.filter(m => top.finalScore - m.finalScore < C.AMBIGUOUS_MARGIN);
    const distinct = distinctMatches(nearTop);
    if (distinct.length >= 2) {
      if (isComplementary(distinct[0], distinct[1])) {
        return { type: "answer", items: distinct.slice(0, C.MAX_ANSWERS).map(m => m.item) };
      }
      return { type: "clarify", items: distinct.slice(0, 3).map(m => m.item) };
    }
  }

  // Jawaban utama + (opsional) jawaban ke-2. Jawaban ke-2 hanya ditampilkan bila membawa kata pembeda
  // yang belum dicakup jawaban yang sudah terpilih, sehingga topik "tetangga" (mis. Batal Tambah KRS
  // untuk pertanyaan pengisian KRS) tidak ikut tampil.
  const close = distinctMatches(accepted.filter(m => m.finalScore >= top.finalScore - C.SECOND_ANSWER_MARGIN));
  const selected = [];
  const covered = new Set();

  close.forEach(m => {
    if (selected.length >= C.MAX_ANSWERS) return;

    if (selected.length === 0) {
      selected.push(m);
    } else if (!C.SECOND_ANSWER_NEEDS_NEW_TOKEN) {
      selected.push(m);
    } else {
      const addsNewToken = (m.matched || []).some(t => !generic.has(t) && !covered.has(t));
      if (!addsNewToken) return;
      selected.push(m);
    }
    (m.matched || []).forEach(t => covered.add(t));
  });

  return { type: "answer", items: selected.map(m => m.item) };
}

function buildClarificationAnswer_(items) {
  const list = items.map((it, i) => `${i + 1}. ${escapeHtmlServer(it.question || it.intent || it.category)}`).join("<br>");
  return `Pertanyaan anda dapat berkaitan dengan beberapa topik. Maksud anda yang mana?<br><br>${list}<br><br>` +
         `Silakan tulis ulang pertanyaan dengan lebih spesifik, atau salin salah satu topik di atas.`;
}

// Alat bantu tuning: jalankan dari editor Apps Script lalu lihat log
function debugChatbot(query) {
  const q = query || "Kapan periode pengisian KRS?";
  const kb = getCachedKnowledgeBase();
  const queryVector = getEmbedding(q, "RETRIEVAL_QUERY");
  const querySemanticScores = queryVector
    ? getSemanticScoresFromSupabase_(queryVector, kb)
    : null;

  Logger.log("Pertanyaan: " + q);
  Logger.log("Normalisasi: " + normalizeText(q));
  Logger.log("Token: " + tokenizeForMatch(q).join(", "));
  Logger.log("Embedding query: " + (queryVector ? "OK" : "GAGAL (mode lexical saja)"));
  Logger.log("Semantic Search: " + (querySemanticScores ? "Supabase pgvector (" + Object.keys(querySemanticScores).length + " kandidat)" : "tidak tersedia"));

  let ranked = rankKnowledgeBase_(q, kb, queryVector, null, querySemanticScores, null);
  if (ranked.length) {
    Logger.log(`Tahap 1 (tanpa Gemini): skor teratas ${ranked[0].finalScore.toFixed(3)} (batas lewati Gemini: ${QU_CONFIG.SKIP_IF_FINAL_AT_LEAST})`);
  }

  const understanding = understandQuery(q);
  if (understanding) {
    Logger.log("Pemahaman: " + JSON.stringify({
      baku: understanding.canonical,
      keywords: understanding.keywords,
      intent: understanding.intent,
      embedding: understanding.vector ? "OK" : "GAGAL"
    }));
    const understandingSemanticScores = understanding.vector
      ? getSemanticScoresFromSupabase_(understanding.vector, kb)
      : null;
    ranked = rankKnowledgeBase_(
      q, kb, queryVector, understanding,
      querySemanticScores, understandingSemanticScores
    );
  } else {
    Logger.log("Pemahaman: tidak tersedia -> memakai pertanyaan asli saja. Alasan: " + (typeof QU_LAST_ERROR_ !== "undefined" && QU_LAST_ERROR_ ? QU_LAST_ERROR_ : "(tidak tercatat)"));
  }

  ranked.slice(0, 5).forEach((m, i) => {
    Logger.log(
      `#${i + 1} final=${m.finalScore.toFixed(3)} cos=${m.cos === null ? "n/a (vektor baris ini belum ada)" : m.cos.toFixed(3)} ` +
      `lex=${m.lex.toFixed(3)} cakupan=${m.coverage.toFixed(3)} via=${m.via} diterima=${m.accepted} ` +
      `cocok=[${(m.matched || []).join(",")}] topik=[${(m.topical || []).join(",")}] tak_dikenal=[${(m.unknown || []).join(",")}] | ${String(m.item.question).substring(0, 80)}`
    );
  });
  const accepted = ranked.filter(m => m.accepted);
  Logger.log(accepted.length === 0 ? "Hasil: FALLBACK (tidak ada kandidat yang lolos)" : "Hasil: " + decideAnswer_(accepted).type);
}

function analyzeAttachmentWithGemini(userQuery, attachmentData) {
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    const prompt = `Anda adalah DIVA (Digital Interactive Vocational Assistant), asisten virtual resmi Layanan Akademik Sekolah Vokasi IPB University (SatuVokasi). Analisis berkas lampiran mahasiswa berikut dan jawab pertanyaannya secara jelas:\n\nPertanyaan: ${userQuery || "Tolong bantu jelaskan isi dokumen/gambar akademik ini."}`;

    const payload = {
      contents: [{
        parts: [
          { text: prompt },
          { inline_data: { mime_type: attachmentData.mimeType, data: attachmentData.base64 } }
        ]
      }]
    };

    const res = UrlFetchApp.fetch(url, {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });
    const json = JSON.parse(res.getContentText());
    if (json.candidates && json.candidates[0]) {
      const reply = json.candidates[0].content.parts[0].text;
      return { success: true, answer: formatBotAnswer(reply) };
    }
    return { success: false, answer: "Maaf, berkas tidak dapat dianalisis saat ini." };
  } catch (e) {
    return { success: false, answer: "Gagal memproses lampiran: " + e.message };
  }
}

// Mencatat interaksi ke Chat_Logs dan mengembalikan interactionId ("" bila tidak dicatat).
// meta (opsional): {kind, score, kbQuestion, mode}. Dua kolom pertama tetap Timestamp & Query.
function logChatInteraction(queryText, meta) {
  try {
    if (!queryText) return "";
    meta = meta || {};
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let logSheet = ss.getSheetByName(CHAT_LOG_SHEET_NAME);
    if (!logSheet) {
      logSheet = ss.insertSheet(CHAT_LOG_SHEET_NAME);
      logSheet.appendRow(CHAT_LOG_HEADERS);
    } else {
      const cache = CacheService.getScriptCache();
      if (!cache.get("CHATLOG_SCHEMA_OK")) {
        ensureChatLogSchema_(logSheet);
        try { cache.put("CHATLOG_SCHEMA_OK", "1", 21600); } catch (e) {}
      }
    }

    const interactionId = newChatInteractionId_();
    logSheet.appendRow([
      new Date(),
      queryText,
      meta.kind || "",
      meta.score === undefined ? "" : meta.score,
      meta.kbQuestion || "",
      meta.mode || "",
      interactionId,
      "",
      ""
    ]);
    return interactionId;
  } catch (e) {
    return "";
  }
}

// ----------------------------------------------------------------------------
// KONTEN WEB YANG DISINKRONKAN DENGAN KNOWLEDGE BASE (FAQ & INFO PENTING)
// ----------------------------------------------------------------------------
// Baris KB ditandai lewat kolom "tampil_di": "faq" dan/atau "info_penting".
function formatFaqAnswerHtml_(text) {
  let html = escapeHtmlServer(String(text || "").trim());
  html = html.replace(/\n+/g, "<br>");
  html = html.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" class="chat-link">$1</a>');
  return html;
}

function getFaqItems() {
  try {
    const kb = getCachedKnowledgeBase();
    return kb
      .filter(item => item && item.question && item.answer && /\bfaq\b/i.test(String(item.display || "")))
      .slice(0, 30)
      .map(item => ({
        question: item.question,
        answer: item.answer,
        answerHtml: formatFaqAnswerHtml_(item.answer),
        category: item.category,
        keywords: item.keywords || ""
      }));
  } catch (e) {
    return [];
  }
}

// Info Penting di Beranda = baris KB terbaru yang ditandai "info_penting"
// (pertanyaan = judul banner, jawaban = isi banner). Mengembalikan null bila belum ada.
function getInfoPenting() {
  try {
    const kb = getCachedKnowledgeBase();
    const list = kb.filter(item => item && item.question && item.answer && /info_penting/i.test(String(item.display || "")));
    if (!list.length) return null;
    const last = list[list.length - 1];
    return {
      title: last.question,
      bodyHtml: formatFaqAnswerHtml_(last.answer),
      category: last.category
    };
  } catch (e) {
    return null;
  }
}
