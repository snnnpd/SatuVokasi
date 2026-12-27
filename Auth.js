// ============================================================================
// UTILS & AUTENTIKASI ADMIN
// ============================================================================
const ADMIN_SESSION_PREFIX = "ADM_SESS_";
const ADMIN_SESSION_TTL = 21600;        // 6 jam (batas maksimum CacheService)
const ADMIN_LOGIN_MAX_FAIL = 5;         // gagal login berturut-turut sebelum dikunci
const ADMIN_LOGIN_LOCK_SECONDS = 900;   // 15 menit
// Batas bersama semua email (Apps Script tidak tahu IP pengunjung): menahan penyerang yang mencoba banyak email.
// Semua percobaan dihitung, berhasil maupun gagal. Saat penuh, login admin terkunci 15 menit untuk semua.
const ADMIN_LOGIN_MAX_ATTEMPTS_ALL = 30;
const ADMIN_LOGIN_ALL_KEY = "ADM_FAIL_ALL";

const ADMIN_HASH_ROUNDS = 1000;         // pengulangan hash agar tebakan password lebih lambat

// Fungsi tanpa akhiran "_" dapat dipanggil siapa saja dari browser lewat google.script.run.
// Penjaga ini membatasi fungsi alat bantu agar hanya jalan dari editor Apps Script:
// pengunjung web app (anonim) tidak punya email aktif yang sama dengan pemilik skrip.
function requireEditor_() {
  const active = Session.getActiveUser().getEmail();
  if (!active || active !== Session.getEffectiveUser().getEmail()) {
    throw new Error("Fungsi ini hanya dapat dijalankan dari editor Apps Script.");
  }
}

function sha256Hex_(text) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(text))
    .map(byte => ('0' + (byte & 0xFF).toString(16)).slice(-2)).join('');
}

// Format tersimpan: "s1$<salt>$<hash>". Salt acak per akun mencegah tabel hash siap pakai.
function hashAdminPassword_(password, salt) {
  let h = sha256Hex_(salt + ":" + password);
  for (let i = 1; i < ADMIN_HASH_ROUNDS; i++) h = sha256Hex_(salt + h);
  return "s1$" + salt + "$" + h;
}

// Mengembalikan { ok, upgrade }. upgrade = true bila format lama (SHA-256 polos atau plain text)
// sehingga perlu diganti format baru setelah login berhasil.
function verifyAdminPassword_(stored, password) {
  const s = String(stored || "").trim();
  if (!s || !password) return { ok: false, upgrade: false };
  const parts = s.split("$");
  if (parts.length === 3 && parts[0] === "s1") {
    return { ok: hashAdminPassword_(password, parts[1]) === s, upgrade: false };
  }
  // Hash lama hanya boleh dicocokkan sebagai hash (hash tidak bisa dipakai sebagai password).
  if (/^[a-f0-9]{64}$/i.test(s)) return { ok: s.toLowerCase() === sha256Hex_(password), upgrade: true };
  return { ok: s === password, upgrade: true };
}

// Uji mandiri: jalankan dari editor Apps Script, lalu lihat log.
function selfTestAdminAuth() {
  requireEditor_();
  const salt = "abc123";
  const fresh = hashAdminPassword_("rahasia", salt);
  const checks = [
    ["format baru cocok", verifyAdminPassword_(fresh, "rahasia").ok === true],
    ["format baru salah", verifyAdminPassword_(fresh, "salah").ok === false],
    ["salt berbeda = hash berbeda", hashAdminPassword_("rahasia", "xyz") !== fresh],
    ["hash lama cocok + perlu upgrade", JSON.stringify(verifyAdminPassword_(sha256Hex_("rahasia"), "rahasia")) === '{"ok":true,"upgrade":true}'],
    ["hash lama tidak bisa jadi password", verifyAdminPassword_(sha256Hex_("rahasia"), sha256Hex_("rahasia")).ok === false],
    ["plain text cocok + perlu upgrade", JSON.stringify(verifyAdminPassword_("rahasia", "rahasia")) === '{"ok":true,"upgrade":true}'],
    ["password kosong ditolak", verifyAdminPassword_("", "").ok === false]
  ];
  checks.forEach(c => Logger.log((c[1] ? "✅ " : "❌ ") + c[0]));
  if (checks.some(c => !c[1])) throw new Error("Uji autentikasi admin GAGAL.");
  return "✅ Semua uji autentikasi admin lulus.";
}

const ADMIN_LOGIN_FAIL_MESSAGE = "Email atau password yang Anda masukkan salah.";

function adminLogin(email, password) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName("Admin_Users");
    // Sengaja tidak membuat akun bawaan: akun admin pertama ditambahkan manual oleh pemilik.
    if (!sheet) {
      return { success: false, message: "Data admin belum dikonfigurasi. Hubungi pengelola sistem." };
    }

    const data = sheet.getDataRange().getValues();
    const inputEmail = String(email).trim().toLowerCase();
    const inputPass = String(password).trim();

    // Pembatasan percobaan login per email
    const cache = CacheService.getScriptCache();
    const failKey = "ADM_FAIL_" + textHash_(inputEmail);
    // Jatah percobaan dipakai di dalam kunci SEBELUM password dicek, agar permintaan paralel
    // tidak bisa membaca hitungan yang sama lalu melewati batas. Login berhasil menghapusnya.
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(5000)) {
      return { success: false, message: "Server sedang sibuk. Silakan coba lagi beberapa saat lagi." };
    }
    let failCount, allCount;
    try {
      failCount = parseInt(cache.get(failKey) || "0", 10);
      allCount = parseInt(cache.get(ADMIN_LOGIN_ALL_KEY) || "0", 10);
      if (failCount < ADMIN_LOGIN_MAX_FAIL && allCount < ADMIN_LOGIN_MAX_ATTEMPTS_ALL) {
        try {
          cache.put(failKey, String(failCount + 1), ADMIN_LOGIN_LOCK_SECONDS);
          cache.put(ADMIN_LOGIN_ALL_KEY, String(allCount + 1), ADMIN_LOGIN_LOCK_SECONDS);
        } catch (e) { }
      }
    } finally {
      lock.releaseLock();
    }
    if (allCount >= ADMIN_LOGIN_MAX_ATTEMPTS_ALL) {
      return { success: false, message: "Login admin dikunci sementara karena terlalu banyak percobaan login. Silakan coba lagi dalam 15 menit." };
    }
    if (failCount >= ADMIN_LOGIN_MAX_FAIL) {
      return { success: false, message: "Terlalu banyak percobaan login yang gagal. Silakan coba lagi dalam 15 menit." };
    }

    for (let i = 1; i < data.length; i++) {
      const rowEmail = String(data[i][2]).trim().toLowerCase();
      const rowStoredPass = String(data[i][3]).trim();
      const rowStatus = String(data[i][5]).trim().toLowerCase();

      if (rowEmail === inputEmail) {
        // Format lama (SHA-256 polos / plain text) tetap diterima, lalu otomatis diganti format bersalt.
        const check = verifyAdminPassword_(rowStoredPass, inputPass);

        // Status Nonaktif baru disebut setelah password benar, agar tidak membocorkan email terdaftar.
        if (check.ok && rowStatus !== "aktif") {
          return { success: false, message: "Akses ditolak. Akun Anda sedang dalam status Nonaktif." };
        }

        if (check.ok) {
          if (check.upgrade) {
            const salt = Utilities.getUuid().replace(/-/g, "");
            sheet.getRange(i + 1, 4).setValue(hashAdminPassword_(inputPass, salt));
          }
          sheet.getRange(i + 1, 7).setValue(new Date());
          cache.remove(failKey);

          const adminData = {
            adminId: data[i][0],
            adminName: data[i][1] || "Admin Akademik",
            email: data[i][2],
            role: data[i][4] || "Admin Akademik"
          };
          return {
            success: true,
            adminId: adminData.adminId,
            adminName: adminData.adminName,
            email: adminData.email,
            role: adminData.role,
            token: createAdminSession_(adminData)
          };
        } else {
          return { success: false, message: ADMIN_LOGIN_FAIL_MESSAGE };
        }
      }
    }
    // Email tak terdaftar: tetap hitung hash dan pakai pesan yang sama, agar waktu & isi jawaban tidak membedakannya.
    verifyAdminPassword_("s1$dummy$x", inputPass);
    return { success: false, message: ADMIN_LOGIN_FAIL_MESSAGE };
  } catch (err) {
    console.error("adminLogin gagal: " + (err && err.stack ? err.stack : err));
    return { success: false, message: "Terjadi kendala saat login. Silakan coba lagi beberapa saat lagi." };
  }
}

// ----------------------------------------------------------------------------
// SESI ADMIN (diverifikasi di SERVER pada setiap fungsi admin)
// Fungsi berakhiran "_" tidak dapat dipanggil dari browser lewat google.script.run.
// ----------------------------------------------------------------------------
function createAdminSession_(adminData) {
  const token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "");
  const payload = {
    adminId: adminData.adminId,
    adminName: adminData.adminName,
    email: adminData.email,
    role: adminData.role,
    createdAt: Date.now()
  };
  CacheService.getScriptCache().put(ADMIN_SESSION_PREFIX + token, JSON.stringify(payload), ADMIN_SESSION_TTL);
  return token;
}

// Mengembalikan data sesi atau null bila token tidak valid/kedaluwarsa. Masa berlaku diperpanjang setiap dipakai.
function requireAdminSession_(token) {
  const t = String(token || "").trim();
  if (!/^[a-f0-9]{64}$/.test(t)) return null;

  const cache = CacheService.getScriptCache();
  const raw = cache.get(ADMIN_SESSION_PREFIX + t);
  if (!raw) return null;

  try {
    const session = JSON.parse(raw);
    cache.put(ADMIN_SESSION_PREFIX + t, raw, ADMIN_SESSION_TTL);
    return session;
  } catch (e) {
    return null;
  }
}

function sessionExpiredResponse_() {
  return { success: false, code: "SESSION_EXPIRED", message: "Sesi admin berakhir atau tidak valid. Silakan login ulang." };
}

function adminLogout(token) {
  try {
    const t = String(token || "").trim();
    if (/^[a-f0-9]{64}$/.test(t)) CacheService.getScriptCache().remove(ADMIN_SESSION_PREFIX + t);
  } catch (e) { }
  return { success: true };
}

// Memvalidasi token sesi yang dipulihkan browser setelah halaman dimuat ulang.
function validateAdminSession(token) {
  const session = requireAdminSession_(token);
  if (!session) return sessionExpiredResponse_();
  return { success: true, adminId: session.adminId, adminName: session.adminName, email: session.email, role: session.role, token: String(token) };
}


// ----------------------------------------------------------------------------
// HANDOFF SEKALI PAKAI UNTUK MEMINDAHKAN SESI KE HALAMAN DASHBOARD MANDIRI.
// Token admin tidak diletakkan pada URL karena fragment dapat hilang ketika
// Google Apps Script mengalihkan /exec ke userCodeAppPanel.
const ADMIN_HANDOFF_PREFIX = "ADM_HANDOFF_";
const ADMIN_HANDOFF_TTL = 120; // 2 menit

function createAdminDashboardHandoff(token, returnUi) {
  const session = requireAdminSession_(token);
  if (!session) return sessionExpiredResponse_();

  const code = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "");
  const payload = {
    token: String(token),
    returnUi: String(returnUi || "desktop") === "mobile" ? "mobile" : "desktop",
    createdAt: Date.now()
  };

  CacheService.getScriptCache().put(
    ADMIN_HANDOFF_PREFIX + code,
    JSON.stringify(payload),
    ADMIN_HANDOFF_TTL
  );

  return { success: true, handoff: code };
}

// Mengambil dan langsung menghapus kode handoff agar hanya dapat digunakan sekali.
function consumeAdminDashboardHandoff(handoffCode) {
  const code = String(handoffCode || "").trim();
  if (!/^[a-f0-9]{64}$/i.test(code)) {
    return { success: false, message: "Kode pemindahan sesi tidak valid. Silakan login kembali." };
  }

  const cache = CacheService.getScriptCache();
  const key = ADMIN_HANDOFF_PREFIX + code;
  const raw = cache.get(key);
  if (!raw) {
    return { success: false, message: "Kode pemindahan sesi sudah kedaluwarsa atau telah digunakan. Silakan login kembali." };
  }

  cache.remove(key);

  try {
    const handoff = JSON.parse(raw);
    const session = requireAdminSession_(handoff.token);
    if (!session) return sessionExpiredResponse_();

    return {
      success: true,
      adminId: session.adminId,
      adminName: session.adminName,
      email: session.email,
      role: session.role,
      token: handoff.token,
      returnUi: handoff.returnUi === "mobile" ? "mobile" : "desktop"
    };
  } catch (err) {
    return { success: false, message: "Data pemindahan sesi tidak dapat dibaca. Silakan login kembali." };
  }
}
