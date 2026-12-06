// ============================================================================
// HAPUS PERTANYAAN TIDAK TERJAWAB (DASHBOARD ADMIN > ACTIONABLE INSIGHTS)
// ============================================================================
// Menghapus semua catatan pada sheet "Unmatched_Queries" dengan teks pertanyaan yang sama
// (huruf besar/kecil diabaikan) dan yang statusnya belum "Selesai" — sama dengan baris yang
// dikelompokkan dan ditampilkan oleh getAdminFullAnalytics().
// Catatan berstatus "Selesai" dan sheet "Chat_Logs" tidak disentuh.
// Wajib token sesi admin (diverifikasi di server).
function deleteUnmatchedQuery(targetQuestion, token) {
  if (!requireAdminSession_(token)) return sessionExpiredResponse_();

  const lock = LockService.getScriptLock();
  try {
    const cleanTarget = String(targetQuestion || "").trim().toLowerCase();
    if (!cleanTarget) {
      return { success: false, message: "Pertanyaan yang akan dihapus tidak valid.", deleted: 0 };
    }

    // Mencegah dua admin menghapus bersamaan sehingga nomor baris bergeser
    lock.waitLock(10000);

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName("Unmatched_Queries");
    if (!sheet || sheet.getLastRow() <= 1) {
      return { success: false, message: "Tidak ada data pertanyaan yang belum terjawab.", deleted: 0 };
    }

    const data = sheet.getDataRange().getValues();
    const rowsToDelete = [];
    for (let i = 1; i < data.length; i++) {
      const rowQ = String(data[i][1] || "").trim().toLowerCase();
      const status = String(data[i][2] || "").trim().toLowerCase();
      if (rowQ === cleanTarget && status !== "selesai") {
        rowsToDelete.push(i + 1); // nomor baris di sheet (baris 1 = header)
      }
    }

    if (rowsToDelete.length === 0) {
      return {
        success: false,
        message: "Pertanyaan tidak ditemukan. Mungkin sudah dihapus atau sudah dijawab sebelumnya.",
        deleted: 0
      };
    }

    // Hapus dari baris paling bawah agar nomor baris di atasnya tidak bergeser
    for (let k = rowsToDelete.length - 1; k >= 0; k--) {
      sheet.deleteRow(rowsToDelete[k]);
    }
    SpreadsheetApp.flush();

    return {
      success: true,
      message: "Pertanyaan berhasil dihapus dari daftar belum terjawab (" + rowsToDelete.length + " catatan).",
      deleted: rowsToDelete.length
    };
  } catch (e) {
    return { success: false, message: "Gagal menghapus pertanyaan: " + e.message, deleted: 0 };
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}