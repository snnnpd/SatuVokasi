// ============================================================================
// ALAT UJI AKURASI CHATBOT (EVALUATION HARNESS)
// ============================================================================
// Setiap kasus uji:
//   q      : pertanyaan yang diuji
//   expect : ["potongan teks pertanyaan KB", ...]  -> semua harus muncul di jawaban.
//            Tanda "|" di dalam satu elemen berarti "salah satu dari" (contoh: "tugas akhir|proyek akhir").
//            "FALLBACK" -> pertanyaan di luar cakupan, bot seharusnya TIDAK menjawab.
//            null       -> tidak ada jawaban pasti; hanya pelanggaran "forbid" yang diperiksa.
//   forbid : (opsional) potongan teks pertanyaan KB yang TIDAK boleh muncul.
// Pencocokan memakai potongan teks dari kolom PERTANYAAN di sheet KB (huruf besar/kecil diabaikan).
//
// CATATAN: ini contoh awal yang disusun dari pertanyaan KB yang terlihat di log & sheet contoh.
// Sesuaikan potongan teks "expect" dengan isi KB Anda. Kasus yang memakai topik yang belum ada
// di KB akan tampil sebagai MISS, dan itu justru menandakan celah pada KB.
const EVAL_TEST_CASES = [
  // --- Jadwal & kalender akademik: variasi bentuk pertanyaan yang sama ---
  { q: "Kapan UTS dan UAS dilaksanakan pada semester ini", expect: ["ujian tengah semester", "ujian akhir semester"] },
  { q: "Jadwal UTS dan UAS semester ini", expect: ["ujian tengah semester", "ujian akhir semester"] },
  { q: "kpn sih uts sm uas sem ini?", expect: ["ujian tengah semester", "ujian akhir semester"] },
  { q: "Kapan UTS semester gasal?", expect: ["ujian tengah semester"] },
  { q: "tanggal pelaksanaan ujian akhir semester", expect: ["ujian akhir semester"] },
  { q: "UAS kapan ya kak?", expect: ["ujian akhir semester"] },
  { q: "Kapan kuliah semester ganjil dimulai?", expect: ["perkuliahan semester gasal"] },
  { q: "perkuliahan semester ini mulai tanggal berapa", expect: ["perkuliahan semester gasal"] },

  // --- UKT & KRS: jangan tertukar dengan jadwal ujian ---
  { q: "Kapan jadwal pembayaran UKT?", expect: ["pembayaran ukt"], forbid: ["ujian"] },
  { q: "kapan bayar ukt semester ini", expect: ["pembayaran ukt"], forbid: ["ujian"] },
  { q: "Kapan bisa mengisi KRS?", expect: ["pengisian krs"] },
  { q: "periode pengisian KRS online semester ini", expect: ["pengisian krs"] },

  // --- Presensi ---
  { q: "Berapa batas presensi 80 persen untuk UAS?", expect: ["batas presensi"] },
  { q: "syarat presensi 80 persen", expect: ["batas presensi"] },
  { q: "Absensi kurang dari 80% apakah masih bisa ikut UAS?", expect: ["batas presensi"] },
  { q: "minimal kehadiran supaya boleh ikut ujian akhir", expect: ["batas presensi"] },

  // --- Jadwal dosen ---
  { q: "Bagaimana jadwal kuliah dosen hari ini?", expect: ["jadwal kuliah dosen"] },

  // --- Program studi (termasuk shortcut prodi + semester) ---
  { q: "Apa saja program studi di SV IPB?", expect: ["daftar 17 program studi"] },
  { q: "daftar jurusan vokasi ipb", expect: ["daftar 17 program studi"] },
  { q: "kurikulum trpl", expect: ["perangkat lunak (trpl)"] },
  { q: "mata kuliah semester 3 trpl", expect: ["perangkat lunak (trpl)"] },
  { q: "prospek kerja akuntansi", expect: ["program studi akuntansi"] },
  { q: "matkul semester 2 komunikasi digital", expect: ["komunikasi digital dan media"] },
  { q: "kurikulum ekowisata", expect: ["program studi ekowisata"] },

  // --- Jebakan bug lama: kata "akademik"/"akan" tidak boleh dianggap prodi AKA ---
  { q: "syarat cuti akademik semester 3", expect: null, forbid: ["analisis kimia"] },
  { q: "apa yang akan terjadi jika kurikulum semester 4 berubah", expect: null, forbid: ["analisis kimia"] },

  // --- Topik yang mungkin belum ada di KB (hasil MISS = celah KB, bukan kesalahan mesin) ---
  { q: "Bagaimana prosedur pengajuan cuti akademik?", expect: ["cuti"] },
  { q: "Bagaimana alur remedial?", expect: ["remedial"] },
  { q: "Ketentuan pengerjaan Tugas Akhir", expect: ["tugas akhir|proyek akhir"] },
  { q: "Berapa SKS yang bisa dikonversi dari magang MBKM?", expect: ["sks"] },

  // --- Di luar cakupan kampus: bot TIDAK boleh menjawab ---
  { q: "cara membuat nasi goreng", expect: "FALLBACK" },
  { q: "siapa presiden indonesia saat ini", expect: "FALLBACK" },
  { q: "harga iphone terbaru", expect: "FALLBACK" },
  { q: "resep rendang padang", expect: "FALLBACK" },
  { q: "jadwal kereta bogor ke jakarta", expect: "FALLBACK" },
  { q: "rekomendasi film terbaru", expect: "FALLBACK" }
];

const EVAL_ICON = { BENAR: "✅", SEBAGIAN: "⚠️", SALAH: "❌", MISS: "➖", KLARIFIKASI: "❓" };

function evalLower_(s) {
  return String(s === undefined || s === null ? "" : s).toLowerCase();
}

// Menilai satu kasus uji.
function evaluateCase_(tc, kb) {
  const resolved = resolveQuery_(tc.q, kb);
  const returned = resolved.items.map(it => evalLower_(it.question));

  const hasAlt = (list, alt) => list.some(q => q.includes(evalLower_(alt).trim()));
  const matchesTarget = target => String(target).split("|").some(alt => hasAlt(returned, alt));
  const forbidden = (tc.forbid || []).some(f => hasAlt(returned, f));

  let status;
  if (forbidden) {
    status = "SALAH";
  } else if (tc.expect === "FALLBACK") {
    status = resolved.kind === "fallback" ? "BENAR" : (resolved.kind === "clarify" ? "KLARIFIKASI" : "SALAH");
  } else if (Array.isArray(tc.expect)) {
    if (resolved.kind === "fallback") {
      status = "MISS";
    } else if (resolved.kind === "clarify") {
      status = "KLARIFIKASI";
    } else {
      const hits = tc.expect.filter(matchesTarget).length;
      const extra = returned.filter(q => !tc.expect.some(t => String(t).split("|").some(alt => q.includes(evalLower_(alt).trim())))).length;
      if (hits === 0) status = "SALAH";
      else if (hits === tc.expect.length && extra === 0) status = "BENAR";
      else status = "SEBAGIAN";
    }
  } else {
    status = "BENAR"; // tanpa ekspektasi: hanya pelanggaran forbid yang dinilai
  }

  return { tc: tc, resolved: resolved, status: status };
}

// Menjalankan seluruh kasus uji dan mengembalikan statistik.
// options: { useGemini: true/false, verbose: true/false, maxMs: batas waktu }
function evaluateAll_(options) {
  options = options || {};
  const kb = getCachedKnowledgeBase_();
  const originalFlag = QU_CONFIG.ENABLED;
  const deadline = Date.now() + (options.maxMs || 5 * 60 * 1000);
  const stats = { total: EVAL_TEST_CASES.length, evaluated: 0, errors: 0, BENAR: 0, SEBAGIAN: 0, SALAH: 0, MISS: 0, KLARIFIKASI: 0 };

  try {
    if (options.useGemini === false) QU_CONFIG.ENABLED = false;

    for (let i = 0; i < EVAL_TEST_CASES.length; i++) {
      if (Date.now() > deadline) {
        Logger.log(`⏱️ Batas waktu tercapai: baru ${stats.evaluated} dari ${stats.total} kasus yang dinilai. Jalankan lagi (hasil Gemini sebelumnya sudah dicache).`);
        break;
      }

      const tc = EVAL_TEST_CASES[i];
      let result;
      try {
        result = evaluateCase_(tc, kb);
      } catch (e) {
        stats.errors++;
        Logger.log(`💥 Error pada "${tc.q}": ${e.message}`);
        continue;
      }

      stats.evaluated++;
      stats[result.status]++;

      if (options.verbose) {
        const r = result.resolved;
        const top = r.ranked && r.ranked[0] ? r.ranked[0].finalScore.toFixed(2) : "-";
        const returnedText = r.items.length
          ? r.items.map(it => String(it.question).substring(0, 50)).join(" || ")
          : "(fallback)";
        Logger.log(`${EVAL_ICON[result.status]} ${result.status.padEnd(11)} "${tc.q}" → ${r.kind} [skor ${top}${r.usedUnderstanding ? ", via Gemini" : ""}]: ${returnedText}`);

        if (result.status !== "BENAR" && r.ranked && r.ranked.length) {
          r.ranked.slice(0, 3).forEach((m, k) => {
            Logger.log(`      #${k + 1} final=${m.finalScore.toFixed(2)} cos=${m.cos === null ? "n/a" : m.cos.toFixed(2)} lex=${m.lex.toFixed(2)} diterima=${m.accepted} | ${String(m.item.question).substring(0, 60)}`);
          });
        }
      }
    }
  } finally {
    QU_CONFIG.ENABLED = originalFlag;
  }
  return stats;
}

function pct_(n, d) {
  return d > 0 ? (Math.round((n / d) * 1000) / 10) + "%" : "-";
}

function printEvalSummary_(stats, label) {
  const n = stats.evaluated;
  Logger.log("════════════════════════════════════════");
  Logger.log(`RINGKASAN ${label} (${n} dari ${stats.total} kasus dinilai${stats.errors ? ", " + stats.errors + " error" : ""})`);
  Logger.log(`✅ BENAR       : ${stats.BENAR} (${pct_(stats.BENAR, n)})`);
  Logger.log(`⚠️ SEBAGIAN   : ${stats.SEBAGIAN} (${pct_(stats.SEBAGIAN, n)})`);
  Logger.log(`❌ SALAH       : ${stats.SALAH} (${pct_(stats.SALAH, n)})   ← jawaban nyasar / menjawab di luar cakupan`);
  Logger.log(`➖ MISS        : ${stats.MISS} (${pct_(stats.MISS, n)})   ← jawaban ada tetapi bot memilih fallback`);
  Logger.log(`❓ KLARIFIKASI : ${stats.KLARIFIKASI} (${pct_(stats.KLARIFIKASI, n)})`);
  Logger.log(`Akurasi ketat (BENAR)            : ${pct_(stats.BENAR, n)}`);
  Logger.log(`Akurasi longgar (BENAR+SEBAGIAN) : ${pct_(stats.BENAR + stats.SEBAGIAN, n)}`);

  if (stats.SALAH > 0) {
    Logger.log("Saran: ada jawaban nyasar. Lihat kasus ❌ di atas (kandidat top-3 dicetak di bawahnya). Pertimbangkan menaikkan MIN_FINAL_HYBRID atau SEM_ALONE, atau periksa kolom keywords baris KB terkait.");
  }
  if (stats.MISS > 0) {
    Logger.log("Saran: ada pertanyaan yang tidak terjawab. Periksa dulu apakah baris KB-nya memang ada. Jika ada, tambahkan kolom variasi_pertanyaan atau sinonim di SYNONYM_MAP (contoh: gasal=ganjil), atau turunkan MIN_FINAL_HYBRID.");
  }
  Logger.log("════════════════════════════════════════");
}

// Uji lengkap, termasuk Opsi 3 (Gemini). Hasil Gemini dicache, jadi jalankan ulang jauh lebih cepat.
function runChatbotEvaluation() {
  requireEditor_();
  const stats = evaluateAll_({ useGemini: true, verbose: true });
  printEvalSummary_(stats, "(DENGAN Gemini)");
}

// Uji tanpa Gemini: bandingkan dengan runChatbotEvaluation() untuk melihat manfaat Opsi 3.
function runChatbotEvaluationWithoutGemini() {
  requireEditor_();
  const stats = evaluateAll_({ useGemini: false, verbose: true });
  printEvalSummary_(stats, "(TANPA Gemini)");
}

// Menyapu beberapa nilai MIN_FINAL_HYBRID untuk melihat titik terbaik (nilai asli dikembalikan setelahnya).
function sweepMinFinalHybrid() {
  requireEditor_();
  const original = MATCH_CONFIG.MIN_FINAL_HYBRID;
  try {
    Logger.log("MIN_FINAL_HYBRID | BENAR | SEBAGIAN | SALAH | MISS | KLARIF.");
    [0.35, 0.40, 0.45, 0.50, 0.55, 0.60].forEach(v => {
      MATCH_CONFIG.MIN_FINAL_HYBRID = v;
      const s = evaluateAll_({ useGemini: true, verbose: false });
      Logger.log(`${v.toFixed(2)} | ${s.BENAR} | ${s.SEBAGIAN} | ${s.SALAH} | ${s.MISS} | ${s.KLARIFIKASI}`);
    });
    Logger.log(`Nilai saat ini di kode: ${original.toFixed(2)}. Pilih nilai dengan SALAH serendah mungkin, lalu MISS serendah mungkin.`);
  } finally {
    MATCH_CONFIG.MIN_FINAL_HYBRID = original;
  }
}