// Memuat file Apps Script (.js) ke satu sandbox Node, seperti scope global Apps Script,
// dengan layanan Google tiruan. Setiap tes boleh mengganti ctx.<Layanan> sesudah dimuat.
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');

const ROOT = path.join(__dirname, '..');

function fakeCache() {
  const m = new Map();
  return { store: m, get: k => (m.has(k) ? m.get(k) : null), put: (k, v) => { m.set(k, String(v)); }, remove: k => { m.delete(k); } };
}

function loadGas(files) {
  const cache = fakeCache();
  const logs = [];
  const ctx = vm.createContext({
    console: { log() {}, warn() {}, error: m => logs.push(String(m)) },
    Logger: { log() {} },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256', MD5: 'md5' },
      Charset: { UTF_8: 'utf8' },
      // Apps Script mengembalikan byte bertanda (-128..127)
      computeDigest: (alg, t) => [...crypto.createHash(alg).update(String(t), 'utf8').digest()].map(b => (b > 127 ? b - 256 : b)),
      getUuid: () => crypto.randomUUID(),
      sleep() {}
    },
    CacheService: { getScriptCache: () => cache },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => '' }) }
  });
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
  return { ctx, cache, logs };
}

module.exports = { loadGas, ROOT };
