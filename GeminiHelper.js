// ============================================================================
// PEMANGGIL GEMINI UMUM (dipakai pembuat variasi pertanyaan & jawaban grounded)
// ============================================================================
// Memakai model yang sama dengan Query Understanding (getQueryModel_), lengkap dengan
// pencarian model pengganti otomatis bila model utama ditolak.
let GEMINI_HELPER_LAST_ERROR_ = "";

// opts: { system, user, schema (opsional; bila ada hasilnya JSON), temperature, maxOutputTokens }
// Mengembalikan {text, model} atau null.
function callGeminiGenerate_(opts) {
  GEMINI_HELPER_LAST_ERROR_ = "";
  if (!isEmbeddingConfigured_()) {
    GEMINI_HELPER_LAST_ERROR_ = "GEMINI_API_KEY belum diisi";
    return null;
  }

  let model = getQueryModel_();
  let withThinking = true;
  let discovered = false;

  const buildPayload = function() {
    const generationConfig = {
      temperature: opts.temperature === undefined ? 0 : opts.temperature,
      maxOutputTokens: opts.maxOutputTokens || 1024
    };
    if (opts.schema) {
      generationConfig.responseMimeType = "application/json";
      generationConfig.responseSchema = opts.schema;
    }
    if (withThinking) generationConfig.thinkingConfig = { thinkingBudget: 0 };

    return {
      systemInstruction: { parts: [{ text: opts.system }] },
      contents: [{ role: "user", parts: [{ text: opts.user }] }],
      generationConfig: generationConfig
    };
  };

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`;
      const response = UrlFetchApp.fetch(url, {
        method: "post",
        contentType: "application/json",
        payload: JSON.stringify(buildPayload()),
        muteHttpExceptions: true
      });
      const code = response.getResponseCode();
      const body = response.getContentText();

      if (code === 200) {
        const json = JSON.parse(body);
        let text = "";
        try {
          text = json.candidates[0].content.parts.map(p => p.text || "").join("");
        } catch (e) {
          text = "";
        }
        if (!String(text).trim()) {
          GEMINI_HELPER_LAST_ERROR_ = "Respons kosong (kemungkinan diblokir atau terpotong)";
          return null;
        }
        return { text: String(text), model: model };
      }

      GEMINI_HELPER_LAST_ERROR_ = `HTTP ${code} (model ${model}): ${body.substring(0, 300)}`;
      Logger.log("GeminiHelper " + GEMINI_HELPER_LAST_ERROR_);

      if (code === 400 && withThinking && /thinking/i.test(body)) {
        withThinking = false;
        continue;
      }

      const modelGone = code === 404 || (/no longer available|is not found|not supported for generatecontent|deprecated/i.test(body));
      if (modelGone && !discovered) {
        discovered = true;
        const found = discoverFlashModel_();
        if (found && found !== model) {
          model = found;
          try { CacheService.getScriptCache().put("QU_MODEL_OVERRIDE", found, 21600); } catch (e) {}
          continue;
        }
        return null;
      }

      if (code === 429 || code >= 500) {
        Utilities.sleep(800);
        continue;
      }
      return null;
    } catch (err) {
      GEMINI_HELPER_LAST_ERROR_ = "Exception: " + err.message;
      Logger.log("GeminiHelper error: " + err.message);
    }
  }
  return null;
}