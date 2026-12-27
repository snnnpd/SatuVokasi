// ============================================================================
// INSTALLABLE TRIGGER AUTOMATION (VIA KODE)
// ============================================================================

function setupAutoVectorTrigger() {
  requireEditor_();
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    
    const allTriggers = ScriptApp.getProjectTriggers();
    allTriggers.forEach(trigger => {
      if (trigger.getHandlerFunction() === "autoGenerateVectorOnSheetChange") {
        ScriptApp.deleteTrigger(trigger);
      }
    });

    ScriptApp.newTrigger("autoGenerateVectorOnSheetChange")
      .forSpreadsheet(ss)
      .onChange()
      .create();

    Logger.log("✅ SUCCESS: Installable Trigger 'autoGenerateVectorOnSheetChange' berhasil terpasang!");
    return { success: true, message: "Trigger otomatisasi Vektor Embedding berhasil terpasang!" };
  } catch (err) {
    Logger.log("❌ ERROR: Gagal memasang trigger: " + err.message);
    return { success: false, message: "Gagal memasang trigger: " + err.message };
  }
}

function autoGenerateVectorOnSheetChange(e) {
  // Nama ini harus publik agar bisa dipakai trigger; panggilan dari browser ditolak
  // karena triggerUid palsu tidak cocok dengan trigger milik proyek.
  const fromTrigger = !!(e && e.triggerUid) &&
    ScriptApp.getProjectTriggers().some(t => t.getUniqueId() === String(e.triggerUid));
  if (!fromTrigger) requireEditor_();
  const changeType = e ? e.changeType : "MANUAL";
  if (changeType !== "INSERT_ROW" && changeType !== "EDIT" && changeType !== "MANUAL") {
    return;
  }

  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = ss.getActiveSheet();
  const sheetName = sheet.getName();

  if (sheetName === "Admin_Users" || sheetName === "Admin_Knowledge_Files" || sheetName === "Unmatched_Queries" || sheetName === "Chat_Logs") {
    return;
  }

  // Hanya baris baru / baris yang teks pertanyaan, variasi, kategori, atau keywords-nya berubah
  // yang diproses ulang (dideteksi lewat hash teks pada vektor).
  const result = syncVectorsForSheet_(sheet, { deadline: Date.now() + 4 * 60 * 1000 });

  if (result.updated > 0) {
    clearKBCache_();
    Logger.log("⚡ Vektor otomatis berhasil di-generate/diperbarui (" + result.updated + " baris) pada sheet: " + sheetName);
  }
}