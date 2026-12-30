// Kirim materi KB ke SatuVokasi lewat endpoint impor (KbImport.js).
//   node tools/kb-import.js list                 -> daftar pertanyaan KB saat ini (JSON)
//   node tools/kb-import.js import materi.json   -> impor materi, 5 per permintaan
// materi.json: [{ "category", "question", "answer", "keywords", "display", "links", "source" }]
// Token: variabel KB_IMPORT_TOKEN, atau file ~/.satuvokasi/kb_import_token (jangan disimpan di repo).
// URL: variabel SV_WEB_APP_URL, atau link Web App pertama di README.md.
const fs = require('fs'), os = require('os'), path = require('path');

const BATCH = 5;

function token() {
  if (process.env.KB_IMPORT_TOKEN) return process.env.KB_IMPORT_TOKEN.trim();
  const f = path.join(os.homedir(), '.satuvokasi', 'kb_import_token');
  if (!fs.existsSync(f)) throw new Error('Token impor tidak ditemukan: ' + f);
  return fs.readFileSync(f, 'utf8').trim();
}

function webAppUrl() {
  if (process.env.SV_WEB_APP_URL) return process.env.SV_WEB_APP_URL;
  const m = /https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec/.exec(fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8'));
  if (!m) throw new Error('Link Web App tidak ditemukan di README.md');
  return m[0];
}

async function call(body, tries = 4) {
  // Apps Script menjawab POST dengan redirect 302; fetch mengikutinya sebagai GET, seperti yang diharapkan.
  let res;
  try {
    res = await fetch(webAppUrl(), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: token(), ...body }) });
  } catch (e) {
    // Aman diulang: server melewati materi yang sudah masuk.
    if (tries <= 1) throw e;
    console.error('Koneksi terputus (' + e.message + '), mencoba lagi...');
    await new Promise(r => setTimeout(r, 5000));
    return call(body, tries - 1);
  }
  const text = await res.text();
  try { return JSON.parse(text); } catch (e) { throw new Error('Respons bukan JSON (HTTP ' + res.status + '): ' + text.slice(0, 200)); }
}

async function main() {
  const [cmd, file] = process.argv.slice(2);
  if (cmd === 'list') {
    const r = await call({ action: 'list' });
    if (!r.success) throw new Error(r.message);
    process.stdout.write(JSON.stringify(r.items, null, 1) + '\n');
    return;
  }
  if (cmd !== 'import' || !file) throw new Error('Pakai: node tools/kb-import.js list | import <materi.json>');
  const items = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!Array.isArray(items) || !items.length) throw new Error('File materi harus berisi array yang tidak kosong.');
  const count = {};
  for (let i = 0; i < items.length; i += BATCH) {
    const r = await call({ action: 'import', items: items.slice(i, i + BATCH) });
    if (!r.success) throw new Error('Batch ' + (i / BATCH + 1) + ': ' + r.message);
    for (const x of r.results) {
      count[x.status] = (count[x.status] || 0) + 1;
      console.log(x.status.padEnd(8) + ' ' + x.question + (x.status === 'Masuk' ? '' : '  -> ' + x.message));
    }
  }
  console.log('Ringkasan: ' + JSON.stringify(count));
}

main().catch(e => { console.error('Gagal: ' + e.message); process.exit(1); });
