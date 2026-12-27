// ============================================================================
// ALAT DIAGNOSIS VEKTOR EMBEDDING (SUPABASE)
// ============================================================================
function diagnoseVectors() {
  requireEditor_();
  try {
    const items = getSupabaseKnowledgeBaseData_();
    let current = 0;
    let missing = 0;
    let stale = 0;
    items.forEach(function (item) {
      const text = buildEmbeddingText(item);
      if (!item.vector) missing++;
      else if (item.embedding_model !== EMBEDDING_MODEL || item.embedding_hash !== textHash_(text)) stale++;
      else current++;
    });
    const result = {
      success: true,
      source: "Supabase",
      total: items.length,
      current: current,
      missing: missing,
      stale: stale
    };
    Logger.log(JSON.stringify(result, null, 2));
    return result;
  } catch (error) {
    const result = { success: false, message: error && error.message ? error.message : String(error) };
    Logger.log(JSON.stringify(result));
    return result;
  }
}
