// ============================================================================
// JEMBATAN UI DESKTOP  <->  MESIN CHATBOT SATUVOKASI
// Fungsi-fungsi ini dipanggil UI desktop lewat google.script.run
// (menggantikan stub askBot / getUser / logFeedback pada Code.gs versi desktop).
// ============================================================================

// payload: { question, history, sessionId, user }
// Mengembalikan { answer (teks polos), html (jawaban berformat), interactionId }.
// payload.history dipakai untuk memahami pertanyaan lanjutan (lihat contextualizeQuery_).
function askBot(payload) {
  const question = String((payload && payload.question) || "").trim();
  if (!question) return null;

  const res = askChatbot(question, payload.history);
  if (!res || res.success === false || !res.answer) {
    throw new Error("Chatbot gagal memproses pertanyaan.");
  }

  const html = String(res.answer);
  return {
    answer: htmlToPlain_(html),
    html: html,
    interactionId: res.interactionId || ""
  };
}

// Nama sapaan. null = pakai nama bawaan di DeskData.html.
function getUser() {
  return null;
}

// entry: { type:'faq'|'chat', vote:'ya'|'tidak', ref, interactionId, at }
// Umpan balik chat disimpan ke sheet Chat_Logs lewat submitChatFeedback (👍/👎).
function logFeedback(entry) {
  try {
    if (entry && entry.type === "chat" && entry.interactionId) {
      const r = submitChatFeedback(entry.interactionId, entry.vote === "ya" ? "up" : "down");
      return !!(r && r.success);
    }
  } catch (e) {}
  return true;
}

function htmlToPlain_(html) {
  return String(html || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
