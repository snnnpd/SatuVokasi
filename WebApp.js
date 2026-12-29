// ============================================================================
// ROUTING WEB APP SATUVOKASI
// Default / ?ui=desktop  -> UI Desktop (DeskIndex)
// ?ui=mobile             -> UI Mobile (Index)
// ?ui=admin atau ?login=1 -> UI Desktop dengan modal login admin terbuka
// ============================================================================
function doGet(e) {
  const p = (e && e.parameter) || {};
  const ui = String(p.ui || "desktop").toLowerCase();
  const openAdminLogin = ui === "admin" || String(p.login || "") === "1";

  try {
    // Dashboard Admin dirender pada dokumen HtmlService tersendiri agar CSS,
    // JavaScript, dan pustaka grafik tidak tercampur dengan halaman Desktop/Mobile.
    if (ui === "admin-dashboard") {
      const adminDashboardTemplate = HtmlService.createTemplateFromFile("AdminDashboardPage");

      // Baca parameter ketika masih berada di doGet(e). URL HtmlService dapat
      // dialihkan ke userCodeAppPanel dan query string tidak selalu tersedia
      // lagi melalui window.location.search pada browser.
      adminDashboardTemplate.HANDOFF_CODE = String(p.handoff || "");
      adminDashboardTemplate.RETURN_UI =
        String(p.return || "").toLowerCase() === "mobile" ? "mobile" : "desktop";
      adminDashboardTemplate.WEB_APP_URL = ScriptApp.getService().getUrl();

      return adminDashboardTemplate.evaluate()
        .setTitle("SatuVokasi Admin")
        .addMetaTag("viewport", "width=device-width, initial-scale=1, viewport-fit=cover")
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
    }

    if (ui === "mobile") {
      const mobileTemplate = HtmlService.createTemplateFromFile("Index");
      mobileTemplate.SV_RETURN_UI = "mobile";
      mobileTemplate.WEB_APP_URL = ScriptApp.getService().getUrl();

      return mobileTemplate.evaluate()
        .setTitle("SatuVokasi IPB University")
        .addMetaTag("viewport", "width=device-width, initial-scale=1")
        .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
    }

    const template = HtmlService.createTemplateFromFile("DeskIndex");
    template.AUTO_OPEN_ADMIN_LOGIN = openAdminLogin;
    template.SV_RETURN_UI = "desktop";
    template.WEB_APP_URL = ScriptApp.getService().getUrl();

    return template.evaluate()
      .setTitle("SatuVokasi IPB University")
      .addMetaTag("viewport", "width=device-width, initial-scale=1, viewport-fit=cover")
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);

  } catch (err) {
    // Detail galat hanya ke log Apps Script (Eksekusi), tidak ke pengunjung.
    console.error("doGet gagal: " + (err && err.stack ? err.stack : err));
    return HtmlService.createHtmlOutput(
      "<h3 style='font-family:sans-serif;color:#b6005a'>Gagal Memuat SatuVokasi</h3>" +
      "<p style='font-family:sans-serif'>Halaman sedang tidak dapat dimuat. Silakan muat ulang beberapa saat lagi.</p>"
    );
  }
}

// Dipakai UI lama (Index.html): file disisipkan apa adanya.
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

// Dipakai untuk partial yang memiliki include bertingkat, seperti AdminDashboard.
// Helper include() lama tetap dipertahankan agar perilaku file lain tidak berubah.
function includeTemplate(filename) {
  return HtmlService.createTemplateFromFile(filename).evaluate().getContent();
}

// Dipakai UI desktop: file Desk* dievaluasi sebagai template.
function includeDesk(name) {
  return HtmlService.createTemplateFromFile("Desk" + name).evaluate().getContent();
}


// Logout admin melalui POST agar navigasi kembali ke halaman utama dilakukan
// sebagai navigasi top-level dari aksi klik pengguna. Token tidak ditempatkan
// pada URL; token dikirim melalui body POST dan langsung dicabut di server.
function doPost(e) {
  // Impor materi KB dari alat tools/kb-import.js (JSON + token rahasia).
  if (e && e.postData && /json/i.test(String(e.postData.type || ""))) {
    return ContentService.createTextOutput(JSON.stringify(handleKbImportPost_(e.postData.contents)))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const p = (e && e.parameter) || {};
  const action = String(p.svAction || "").toLowerCase();

  if (action !== "adminlogout") {
    return doGet({ parameter: { ui: "desktop" } });
  }

  // adminLogout menangani validasi format token dan penghapusan sesi CacheService.
  adminLogout(String(p.token || ""));

  const returnUi = String(p.returnUi || "").toLowerCase() === "mobile"
    ? "mobile"
    : "desktop";

  // Gunakan routing doGet yang sudah ada agar halaman utama Desktop/Mobile
  // dirender dengan template dan konfigurasi yang sama seperti akses normal.
  return doGet({ parameter: { ui: returnUi } });
}
