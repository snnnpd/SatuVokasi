// Tes halaman (desktop & mobile) di browser headless Edge/Chrome.
// Template Apps Script dirender di Node, lalu dibuka sebagai file lokal tanpa server.
// Jalankan: node --test tests/   (atur EDGE_PATH bila browser tidak ditemukan otomatis)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const { ROOT } = require('./gas');

const BROWSER = [
  process.env.EDGE_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/microsoft-edge', '/usr/bin/google-chrome', '/usr/bin/chromium'
].find(p => p && fs.existsSync(p));
const skip = BROWSER ? false : 'browser Edge/Chrome tidak ditemukan (atur EDGE_PATH)';

// Renderer mini untuk <?= ?> (di-escape) dan <?!= ?> (mentah), seperti HtmlService.
const read = f => fs.readFileSync(path.join(ROOT, f + '.html'), 'utf8');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const scope = {
  ACADEMIC_SEMESTER: 'Ganjil 2026/2027', WEB_APP_URL: '', SV_RETURN_UI: 'mobile', AUTO_OPEN_ADMIN_LOGIN: false,
  ScriptApp: { getService: () => ({ getUrl: () => 'https://example/exec' }) },
  include: f => read(f), includeTemplate: f => render(read(f)), includeDesk: n => render(read('Desk' + n))
};
function render(tpl) {
  return tpl.replace(/<\?(!?=)([\s\S]*?)\?>/g, (_, kind, expr) => {
    const v = Function(...Object.keys(scope), 'return (' + expr.trim().replace(/;$/, '') + ')')(...Object.values(scope));
    return kind === '=' ? esc(v) : String(v);
  });
}

// Membuka halaman dengan skrip uji; skrip menulis hasilnya (JSON) ke document.title.
function runPage(page, script) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sv-test-'));
  try {
    const file = path.join(dir, 'page.html');
    // page: nama template, atau potongan HTML untuk dibungkus menjadi halaman.
    const html = /^</.test(page) ? '<!DOCTYPE html><html><body>' + page + '</body></html>' : render(read(page));
    fs.writeFileSync(file, html.replace('</body>', '<script>' + script + '</script></body>'));
    const r = spawnSync(BROWSER, ['--headless=new', '--disable-gpu', '--no-first-run', '--virtual-time-budget=15000',
      '--user-data-dir=' + path.join(dir, 'profile'), '--dump-dom', 'file:///' + file.replace(/\\/g, '/')],
      { encoding: 'utf8', timeout: 90000 });
    const m = /<title>([\s\S]*?)<\/title>/.exec(r.stdout || '');
    assert.ok(m, 'halaman tidak menghasilkan judul: ' + (r.stderr || '').slice(0, 300));
    const txt = m[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    return JSON.parse(txt);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

// Fase dicatat di sessionStorage agar bertahan melewati location.reload().
const PHASES = `
  const ph = sessionStorage.getItem('phase') || '1', log = JSON.parse(sessionStorage.getItem('log') || '[]');
  const next = (p, entry) => { log.push(entry); sessionStorage.setItem('log', JSON.stringify(log)); sessionStorage.setItem('phase', p); location.reload(); };
  const done = entry => { log.push(entry); document.title = JSON.stringify(log); };`;

test('mobile: HTML jawaban bot disaring (payload XSS tidak berjalan, format dasar tetap)', { skip }, () => {
  const r = runPage('Index', `window.__pwned = 0;
  addEventListener('load', () => setTimeout(() => {${PHASES}
    if (ph === '1') {
      enterActiveChatState();
      ['<img src=x onerror="window.__pwned=1">', '<svg onload="window.__pwned=2"></svg>', '<a href="javascript:window.__pwned=3">klik</a>',
       '<b onclick="window.__pwned=4">tebal</b>', '<iframe src="javascript:parent.__pwned=5"></iframe>']
        .forEach(h => appendBotMessage(h, 'IID1', '09.00 WIB'));
      appendBotMessage('<b>Syarat</b> <i>cuti</i><br>isi <a href="https://sv.ipb.ac.id/x?a=1&amp;b=2" onmouseover="window.__pwned=6">link</a>', 'IID2', '09.01 WIB');
      htmlToPlainText('<img src=y onerror="window.__pwned=7">teks');
      setTimeout(() => {
        const boxes = [...document.querySelectorAll('#chat-messages .bot .bubble-box')].map(b => b.innerHTML);
        sessionStorage.setItem('sv_chat_mobile_v1', JSON.stringify([{ role: 'bot', html: '<img src=z onerror="window.__pwned=8">lama', iid: '', time: '08.00 WIB' }]));
        next('2', { pwned: window.__pwned, boxes });
      }, 800);
    } else setTimeout(() => done({ pwned: window.__pwned, restored: document.querySelector('#chat-messages .bot .bubble-box').innerHTML }), 800);
  }, 500));`);
  assert.equal(r[0].pwned, 0);
  assert.equal(r[1].pwned, 0, 'data jahat di sessionStorage juga disaring');
  assert.equal(r[1].restored, 'lama');
  assert.equal(r[0].boxes[2], 'klik');
  assert.equal(r[0].boxes[3], '<b>tebal</b>');
  assert.equal(r[0].boxes[5], '<b>Syarat</b> <i>cuti</i><br>isi <a href="https://sv.ipb.ac.id/x?a=1&amp;b=2" target="_blank" rel="noopener" class="chat-link">link</a>');
});

test('mobile: percakapan bertahan saat dimuat ulang, dan Sesi Baru mengosongkannya', { skip }, () => {
  const r = runPage('Index', `addEventListener('load', () => setTimeout(() => {${PHASES}
    const snap = () => ({ user: document.querySelectorAll('#chat-messages .chat-item.user').length, bot: document.querySelectorAll('#chat-messages .chat-item.bot').length,
      copy: document.querySelectorAll('#chat-messages .btn-copy-answer').length, fb: document.querySelectorAll('#chat-messages .btn-feedback').length,
      times: [...document.querySelectorAll('#chat-messages .meta-time')].map(e => e.textContent.trim().slice(0, 9)).join('|'),
      userHtml: (document.querySelector('#chat-messages .chat-item.user .bubble-box') || {}).innerHTML });
    if (ph === '1') { enterActiveChatState(); appendUserMessage('cara cuti <b>?</b>', '09.00 WIB'); appendBotMessage('<p>Jawaban cuti</p>', 'IID123', '09.01 WIB'); next('2', snap()); }
    else if (ph === '2') { const s = snap(); resetChatSession(); next('3', s); }
    else done(snap());
  }, 500));`);
  const [before, afterReload, afterReset] = r;
  assert.deepEqual({ ...afterReload }, { ...before });
  assert.equal(afterReload.user, 1);
  assert.equal(afterReload.copy, 1);
  assert.equal(afterReload.fb, 2);
  assert.equal(afterReload.times, '09.00 WIB|09.01 WIB');
  assert.equal(afterReload.userHtml, 'cara cuti &lt;b&gt;?&lt;/b&gt;', 'teks pengguna tetap di-escape');
  assert.equal(afterReset.user + afterReset.bot, 0);
});

test('mobile: pertanyaan lanjutan mengirim riwayat chat ke server', { skip }, () => {
  const r = runPage('Index', `
  window.__sent = [];
  const run = { withSuccessHandler: f => { run.ok = f; return run; }, withFailureHandler: () => run,
    askChatbot: (q, h) => { __sent.push([q, h]); setTimeout(() => run.ok({ success: true, answer: '<b>Jawaban</b> untuk ' + q, interactionId: 'CHT_1234567890_1' }), 10); },
    submitChatFeedback() {} };
  window.google = { script: { run } };
  addEventListener('load', () => setTimeout(() => {
    const inp = document.getElementById('user-input');
    inp.value = 'cara cuti akademik?'; handleSendMessage();
    setTimeout(() => { inp.value = 'kalau untuk D4?'; handleSendMessage(); setTimeout(() => { document.title = JSON.stringify(__sent); }, 300); }, 300);
  }, 500));`);
  assert.deepEqual(r[0], ['cara cuti akademik?', []]);
  assert.deepEqual(r[1], ['kalau untuk D4?', [{ role: 'user', text: 'cara cuti akademik?' }, { role: 'assistant', text: 'Jawaban untuk cara cuti akademik?' }]]);
});

test('desktop: percakapan, vote, dan saran bertahan saat dimuat ulang; Sesi Baru mengosongkannya', { skip }, () => {
  const r = runPage('DeskIndex', `addEventListener('load', () => setTimeout(() => {${PHASES}
    const snap = () => ({ msgs: document.querySelectorAll('#chat-stream .bot-msg').length, hist: chatHistory.length,
      related: document.querySelectorAll('#chat-related [data-chat]').length, heroHidden: document.getElementById('chat-hero').classList.contains('hidden'), sid: SESSION_ID,
      vote: !!document.querySelector('#chat-stream [data-fb="ya"].text-secondary-fixed') });
    if (ph === '1') { location.hash = '#edubot'; send('cara cuti akademik'); setTimeout(() => next('2', snap()), 1500); }
    else if (ph === '2') { const s = snap(); document.querySelector('#chat-stream [data-fb="ya"]').click(); setTimeout(() => next('3', s), 300); }
    else if (ph === '3') { const s = snap(); document.getElementById('btn-new-session').click(); next('4', s); }
    else done(snap());
  }, 500));`);
  const [before, afterReload, afterVote, afterReset] = r;
  assert.equal(before.msgs, 1);
  assert.deepEqual({ ...afterReload }, { ...before });
  assert.equal(afterVote.vote, true, 'vote 👍 ikut dipulihkan');
  assert.equal(afterReset.msgs, 0);
  assert.equal(afterReset.heroHidden, false);
  assert.notEqual(afterReset.sid, before.sid, 'Sesi Baru membuat session id baru');
});

test('mobile: menu bawah, kartu kategori, dan judul FAQ bisa dipakai dengan keyboard', { skip }, () => {
  const r = runPage('Index', `addEventListener('load', () => setTimeout(() => {
    const press = (el, key) => el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    const out = {};
    const navFaq = document.getElementById('nav-faq');
    out.focusable = [...document.querySelectorAll('[role="button"]')].every(el => el.tabIndex === 0);
    press(navFaq, 'Enter');
    out.faqShown = document.getElementById('view-faq').style.display === 'flex';
    out.current = [...document.querySelectorAll('.nav-item[aria-current="page"]')].map(e => e.id);
    const header = document.querySelector('#view-faq .faq-card-header');
    press(header, ' ');
    out.open = [header.closest('.faq-card-item').classList.contains('expanded'), header.getAttribute('aria-expanded')];
    press(header, 'Enter');
    out.closed = [header.closest('.faq-card-item').classList.contains('expanded'), header.getAttribute('aria-expanded')];
    press(document.getElementById('nav-home'), 'Enter');
    press(document.querySelector('.kategori-item-card'), 'Enter');
    out.afterCard = [document.getElementById('view-faq').style.display, (document.querySelector('.faq-chip-btn.active') || {}).getAttribute?.('data-cat')];
    out.closeLabel = document.querySelector('.btn-close-modal').getAttribute('aria-label');
    document.title = JSON.stringify(out);
  }, 500));`);
  assert.equal(r.focusable, true);
  assert.equal(r.faqShown, true);
  assert.deepEqual(r.current, ['nav-faq']);
  assert.deepEqual(r.open, [true, 'true']);
  assert.deepEqual(r.closed, [false, 'false']);
  assert.deepEqual(r.afterCard, ['flex', 'akademik']);
  assert.equal(r.closeLabel, 'Tutup');
});

test('desktop: tahun ajaran diambil dari ACADEMIC_SEMESTER, tidak ditulis langsung', () => {
  const html = render(read('DeskIndex'));
  const year = scope.ACADEMIC_SEMESTER.split(' ').pop();
  assert.match(html, new RegExp('Sesuai Kurikulum SV IPB ' + year));
  assert.match(html, new RegExp('Buku Pedoman Akademik ' + year + '\\.'));
  for (const f of ['DeskViewBeranda', 'DeskViewEdubot']) assert.doesNotMatch(read(f), /20\d\d\/20\d\d/, f + ' masih memuat tahun tertulis langsung');
});

test('admin: chatbot melayang mengirim riwayat chat untuk pertanyaan lanjutan', { skip }, () => {
  const r = runPage(render(read('AdminDashboardChatbot')), `
  window.__sent = [];
  const run = { withSuccessHandler: f => { run.ok = f; return run; }, withFailureHandler: () => run,
    askChatbot: (q, h) => { __sent.push([q, h]); setTimeout(() => run.ok({ success: true, answer: '<b>Jawaban</b> untuk ' + q, interactionId: 'CHT_1234567890_1' }), 10); },
    submitChatFeedback() {} };
  window.google = { script: { run } };
  addEventListener('load', () => setTimeout(() => {
    const inp = document.getElementById('admin-chatbot-input');
    inp.value = 'cara cuti akademik?'; sendAdminChatbotMessage();
    setTimeout(() => { inp.value = 'kalau untuk D4?'; sendAdminChatbotMessage(); setTimeout(() => { document.title = JSON.stringify(__sent); }, 300); }, 300);
  }, 300));`);
  assert.deepEqual(r[0], ['cara cuti akademik?', []]);
  assert.deepEqual(r[1], ['kalau untuk D4?', [{ role: 'user', text: 'cara cuti akademik?' }, { role: 'assistant', text: 'Jawaban untuk cara cuti akademik?' }]]);
});

test('admin: daftar 👎 dan jendela Edit menampilkan pertanyaan lengkap (di-escape)', { skip }, () => {
  const page = '<table><tbody id="lowrated-table-body"></tbody></table><div id="lr-edit-question"></div><div id="lr-edit-kb-question"></div>' +
    '<textarea id="lr-edit-answer"></textarea><div id="lowrated-edit-modal"></div>' +
    '<script>function escapeHTML(v){return String(v==null?"":v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}' +
    render(read('AdminDashboardFeedback')) + '</script>';
  const r = runPage(page, `addEventListener('load', () => {
    renderLowRatedTable([
      { question: 'kalau untuk D4?', fullQuestion: 'Apa syarat cuti untuk D4? <img src=x onerror=alert(1)>', kbQuestion: 'Cuti', mode: 'generated', score: 0.7 },
      { question: 'cara cuti?', fullQuestion: '', kbQuestion: 'Cuti', mode: 'verbatim', score: 0.9 }]);
    const cells = [...document.querySelectorAll('#lowrated-table-body tr')].map(tr => tr.children[1].textContent);
    const imgs = document.querySelectorAll('#lowrated-table-body img').length;
    openLowRatedEdit(0); const modal0 = document.getElementById('lr-edit-question').textContent;
    openLowRatedEdit(1); const modal1 = document.getElementById('lr-edit-question').textContent;
    document.title = JSON.stringify({ cells, imgs, modal0, modal1 });
  });`);
  assert.deepEqual(r.cells, ['kalau untuk D4?↳ dipahami sebagai: Apa syarat cuti untuk D4? <img src=x onerror=alert(1)>', 'cara cuti?']);
  assert.equal(r.imgs, 0);
  assert.equal(r.modal0, 'kalau untuk D4?↳ dipahami sebagai: Apa syarat cuti untuk D4? <img src=x onerror=alert(1)>');
  assert.equal(r.modal1, 'cara cuti?', 'baris tanpa versi lengkap tidak membawa sisa dari baris sebelumnya');
});

test('mobile: tab terakhir (mis. DIVA) dibuka lagi setelah dimuat ulang', { skip }, () => {
  const r = runPage('Index', `addEventListener('load', () => setTimeout(() => {${PHASES}
    const shown = () => ['home', 'chat', 'faq'].filter(t => document.getElementById('view-' + t).style.display === 'flex')
      .concat([...document.querySelectorAll('.nav-item[aria-current="page"]')].map(e => e.id));
    if (ph === '1') { switchTab('chat'); next('2', shown()); }
    else if (ph === '2') { const s = shown(); switchTab('faq'); next('3', s); }
    else if (ph === '3') { const s = shown(); sessionStorage.setItem('sv_tab_mobile', '<img>'); next('4', s); }
    else done(shown());
  }, 500));`);
  assert.deepEqual([...r], [['chat', 'nav-chat'], ['chat', 'nav-chat'], ['faq', 'nav-faq'], ['home', 'nav-home']]);
});

for (const [page, overlay] of [['Index', 'admin-modal-overlay'], ['DeskIndex', 'desk-admin-login-overlay']]) {
  test(`${page}: tombol lihat password menampilkan garis fokus saat dipilih dengan keyboard`, { skip }, () => {
    const r = runPage(page, `addEventListener('load', () => setTimeout(() => {
      const ov = document.getElementById('${overlay}'); if (ov) { ov.style.display = 'flex'; ov.classList.remove('hidden'); }
      const btn = document.querySelector('#${overlay} .pw-toggle-btn');
      btn.focus();
      const cs = getComputedStyle(btn);
      document.title = JSON.stringify({ visible: btn.matches(':focus-visible'), style: cs.outlineStyle, width: cs.outlineWidth });
    }, 500));`);
    assert.equal(r.visible, true);
    assert.equal(r.style, 'solid');
    assert.equal(r.width, '2px');
  });
}

test('mobile: chat tidak macet saat server gagal dan menolak kiriman ganda saat DIVA menjawab', { skip }, () => {
  const r = runPage('Index', `addEventListener('load', () => setTimeout(() => {
    const calls = [];
    // google.script.run tiruan: kegagalan dipicu manual agar status sibuk bisa diperiksa.
    window.google = { script: { get run() {
      const h = {};
      const chain = { withSuccessHandler(f) { h.ok = f; return chain; }, withFailureHandler(f) { h.fail = f; return chain; },
        askChatbot(q) { calls.push({ q, h }); } };
      return chain;
    } } };
    const send = t => { document.getElementById('user-input').value = t; handleSendMessage(); };
    send('pertanyaan satu');
    send('pertanyaan dua');
    const busy = document.getElementById('btn-send').disabled;
    const typingWhileBusy = !!document.getElementById('diva-typing');
    calls[0].h.fail(new Error('timeout'));
    const bots = [...document.querySelectorAll('#chat-messages .bot .bubble-box')].map(b => b.textContent);
    const idle = document.getElementById('btn-send').disabled;
    const typingAfter = !!document.getElementById('diva-typing');
    send('pertanyaan dua');
    document.title = JSON.stringify({ n: calls.length, busy, idle, bots, hasFail: typeof calls[0].h.fail, typingWhileBusy, typingAfter });
  }, 500));`);
  assert.equal(r.hasFail, 'function', 'askChatbot dipanggil dengan withFailureHandler');
  assert.equal(r.busy, true, 'tombol kirim mati saat menunggu jawaban');
  assert.equal(r.idle, false, 'tombol kirim aktif lagi setelah gagal');
  assert.ok(r.bots.some(t => /kendala/.test(t)), 'pengguna melihat pesan kendala');
  assert.equal(r.n, 2, 'kiriman kedua saat sibuk ditolak; setelah gagal boleh kirim lagi');
  assert.equal(r.typingWhileBusy, true, 'tanda DIVA sedang mengetik tampil saat menunggu');
  assert.equal(r.typingAfter, false, 'tanda mengetik hilang setelah jawaban/pesan gagal');
});

test('mobile: Sesi Baru saat DIVA menjawab membuang jawaban lama dan mengaktifkan tombol kirim', { skip }, () => {
  const r = runPage('Index', `addEventListener('load', () => setTimeout(() => {
    const calls = [];
    window.google = { script: { get run() {
      const h = {};
      const chain = { withSuccessHandler(f) { h.ok = f; return chain; }, withFailureHandler(f) { h.fail = f; return chain; },
        askChatbot(q) { calls.push({ q, h }); } };
      return chain;
    } } };
    const send = t => { document.getElementById('user-input').value = t; handleSendMessage(); };
    const bots = () => [...document.querySelectorAll('#chat-messages .bot .bubble-box')].map(b => b.textContent.trim());
    send('pertanyaan lama');
    resetChatSession();
    const afterReset = { disabled: document.getElementById('btn-send').disabled, typing: !!document.getElementById('diva-typing') };
    calls[0].h.ok({ success: true, answer: 'JAWABAN LAMA', interactionId: '' });
    const botsAfterLate = bots();
    send('pertanyaan baru');
    calls[1].h.ok({ success: true, answer: 'JAWABAN BARU', interactionId: '' });
    document.title = JSON.stringify({ afterReset, botsAfterLate, final: bots(), n: calls.length });
  }, 500));`);
  assert.deepEqual(r.afterReset, { disabled: false, typing: false }, 'tombol aktif dan tanda mengetik hilang setelah Sesi Baru');
  assert.deepEqual(r.botsAfterLate, [], 'jawaban sesi lama tidak masuk ke sesi baru');
  assert.equal(r.n, 2);
  assert.deepEqual(r.final, ['JAWABAN BARU']);
});
