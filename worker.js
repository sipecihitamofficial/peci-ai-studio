<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Peci AI Studio — 9:16 Storytelling</title>
  <meta name="description" content="Studio naskah dan storyboard video vertikal 9:16 untuk YouTube Shorts dengan 50 gaya animasi, 50 karakter termasuk Si Peci Hitam, dan 50 model storyboard." />
  <style>
    :root{--bg:#0d1117;--card:#161b22;--ink:#f0f6fc;--muted:#8b949e;--acc:#d4af37;--line:#30363d}
    *{box-sizing:border-box}
    body{margin:0;font-family:system-ui,-apple-system,sans-serif;background:var(--bg);color:var(--ink);padding:14px}
    .wrap{max-width:560px;margin:0 auto;display:grid;gap:12px}
    .card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px}
    h1{margin:0 0 4px;font-size:1.25rem}
    p{margin:0;color:var(--muted);font-size:.9rem}
    label{display:block;font-size:.82rem;color:var(--muted);margin:10px 0 4px}
    select,input,textarea,button{width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:#0d1117;color:var(--ink);font-size:.95rem}
    .row{display:flex;gap:8px}
    .row>*{flex:1}
    button{cursor:pointer;font-weight:600}
    .btn-acc{background:var(--acc);color:#111;border:none}
    pre{white-space:pre-wrap;background:#0d1117;border:1px solid var(--line);border-radius:10px;padding:10px;font-size:.85rem;margin:8px 0 0;line-height:1.45}
    .small{font-size:.8rem;color:var(--muted);margin-top:6px}
  </style>
</head>
<body>
<div class="wrap">
  <div class="card">
    <h1>Peci AI Studio</h1>
    <p>Format 9:16 • 50 Gaya • 50 Karakter • 50 Storyboard</p>
    <div id="authBox" style="margin-top:10px">
      <div id="loginForm">
        <input id="userInput" placeholder="Username / Email lokal" />
        <div class="row" style="margin-top:8px">
          <button class="btn-acc" onclick="authAction('login')">Masuk</button>
          <button onclick="authAction('register')">Daftar</button>
        </div>
      </div>
      <div id="sessionBar" style="display:none;align-items:center;justify-content:space-between;gap:8px">
        <span id="who"></span>
        <button style="width:auto" onclick="logout()">Keluar</button>
      </div>
    </div>
  </div>

  <div class="card">
    <label for="styleSel">Gaya Animasi (50)</label>
    <select id="styleSel"></select>

    <label for="charSel">Karakter (50)</label>
    <select id="charSel"></select>

    <label for="boardSel">Model Storyboard (50)</label>
    <select id="boardSel"></select>

    <div class="row">
      <div>
        <label for="durSel">Durasi</label>
        <select id="durSel">
          <option value="15s">15 Detik</option>
          <option value="30s" selected>30 Detik</option>
          <option value="60s">60 Detik</option>
        </select>
      </div>
      <div>
        <label>Acak Cepat</label>
        <button style="margin-top:0" onclick="randomizeAll()">Acak Semua</button>
      </div>
    </div>

    <label for="promptInp">Prompt Adegan (Opsional)</label>
    <textarea id="promptInp" rows="3" placeholder="Contoh: Kisah kejujuran di pasar dengan narasi hangat oleh Si Peci Hitam..."></textarea>

    <div class="row" style="margin-top:10px">
      <button class="btn-acc" onclick="buildScript()">Buat Paket Naskah</button>
      <button onclick="copyScript()">Salin Naskah</button>
    </div>

    <pre id="out">Siap menyusun naskah 9:16.</pre>
    <div class="small" id="statusMsg"></div>
  </div>
</div>

<script>
const STYLES = Array.from({ length: 50 }, (_, i) => {
  const base = [
    "3D Pixar-Style Cartoon", "2D Storybook", "Stickman Cinematics", "3D Anime",
    "Claymation Warm", "Watercolor Heritage", "Low-Poly Adventure", "Comic Ink 9:16",
    "Paper Cutout Diorama", "Soft Cel Shaded"
  ];
  const name = base[i % base.length];
  return i < base.length ? name : `${name} #${i + 1}`;
});

const CHARACTERS = [
  "Si Peci Hitam (Peci Hitam, Koko Putih, Sarung Emas)",
  "Santri Cilik Penjelajah", "Kakek Penjaga Masjid", "Guru Hikayat",
  "Pedagang Jujur", "Musafir Padang Pasir", "Anak Nelayan", "Pengrajin Kayu",
  "Penjaga Mercusuar", "Narator Cilik Ceria",
  ...Array.from({ length: 40 }, (_, i) => `Tokoh Cerita #${i + 11}`)
];

const STORYBOARDS = [
  "Pembuka Hook 3 Detik + Narasi Utama", "4 Adegan Kilas Balik Moral",
  "Jejak Perjalanan Malam Hari", "Dialog Singkat Penuh Makna",
  "Penutup CTA Subscribe & Lonceng",
  ...Array.from({ length: 45 }, (_, i) => `Model Storyboard 9:16 #${i + 6}`)
];

const fill = (id, arr) => {
  const el = document.getElementById(id);
  arr.forEach((v, i) => {
    const o = document.createElement('option');
    o.value = v;
    o.textContent = `${i + 1}. ${v}`;
    el.appendChild(o);
  });
};
fill('styleSel', STYLES);
fill('charSel', CHARACTERS);
fill('boardSel', STORYBOARDS);

function renderAuth() {
  const u = localStorage.getItem('peci_user');
  document.getElementById('loginForm').style.display = u ? 'none' : 'block';
  document.getElementById('sessionBar').style.display = u ? 'flex' : 'none';
  if (u) document.getElementById('who').textContent = 'Akun: ' + u;
}

function authAction(mode) {
  const v = (document.getElementById('userInput').value || '').trim();
  if (!v) return alert('Isi username dulu.');
  const users = JSON.parse(localStorage.getItem('peci_users') || '[]');
  if (mode === 'register' && !users.includes(v)) {
    users.push(v);
    localStorage.setItem('peci_users', JSON.stringify(users));
  }
  localStorage.setItem('peci_user', v);
  renderAuth();
}

function logout() {
  localStorage.removeItem('peci_user');
  renderAuth();
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomizeAll() {
  document.getElementById('styleSel').value = pick(STYLES);
  document.getElementById('charSel').value = pick(CHARACTERS);
  document.getElementById('boardSel').value = pick(STORYBOARDS);
  document.getElementById('durSel').value = pick(['15s', '30s', '60s']);
  buildScript();
}

function buildScript() {
  const note = document.getElementById('promptInp').value.trim() || 'Pesan moral singkat untuk YouTube Shorts.';
  const text = [
    `Judul: ${document.getElementById('charSel').value} (${document.getElementById('durSel').value})`,
    `Gaya: ${document.getElementById('styleSel').value}`,
    `Storyboard: ${document.getElementById('boardSel').value}`,
    `Rasio: 9:16 Vertikal`,
    `Narasi: "${note}" — disampaikan runtut dengan suara anak ~10 tahun.`
  ].join('\n');
  document.getElementById('out').textContent = text;
  document.getElementById('statusMsg').textContent = 'Paket naskah diperbarui.';
}

async function copyScript() {
  const txt = document.getElementById('out').textContent;
  try {
    await navigator.clipboard.writeText(txt);
    document.getElementById('statusMsg').textContent = 'Naskah berhasil disalin!';
  } catch {
    document.getElementById('statusMsg').textContent = 'Gagal menyalin otomatis, silakan blok teks di atas.';
  }
}

renderAuth();
buildScript();
</script>
</body>
</html>
