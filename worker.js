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

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. SEO Routes (selalu di atas sebelum auth/UI)
    if (url.pathname === "/robots.txt") {
      return new Response(
        ["User-agent: *", "Allow: /", `Sitemap: ${url.origin}/sitemap.xml`, ""].join("\n"),
        { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } }
      );
    }

    if (url.pathname === "/sitemap.xml") {
      const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        `  <url><loc>${url.origin}/</loc><changefreq>daily</changefreq><priority>1.0</priority></url>`,
        "</urlset>"
      ].join("\n");
      return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
    }

    // 2. Endpoint TTS opsional (pakai secret ELEVENLABS_API_KEY jika ada)
    if (url.pathname === "/api/tts" && request.method === "POST") {
      if (!env.ELEVENLABS_API_KEY) {
        return Response.json({ ok: false, message: "ELEVENLABS_API_KEY belum dipasang; pakai naskah lokal." }, { status: 200 });
      }
      const { text, voiceId = "pNInz6obpgDQGcFmaJgB" } = await request.json();
      const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: "POST",
        headers: { "xi-api-key": env.ELEVENLABS_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ text, model_id: "eleven_multilingual_v2" })
      });
      if (!res.ok) return Response.json({ ok: false, message: "Gagal memanggil ElevenLabs." }, { status: 502 });
      return new Response(res.body, { headers: { "Content-Type": "audio/mpeg" } });
    }

    // 3. UI Mobile-First Peci AI Studio
    const html = `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Peci AI Studio — 9:16 Storytelling</title>
  <style>
    :root{--bg:#0d1117;--card:#161b22;--ink:#f0f6fc;--muted:#8b949e;--acc:#d4af37;--line:#30363d}
    *{box-sizing:border-box} body{margin:0;font-family:system-ui,sans-serif;background:var(--bg);color:var(--ink);padding:14px}
    .wrap{max-width:560px;margin:0 auto;display:grid;gap:12px}
    .card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px}
    h1{margin:0 0 4px;font-size:1.25rem} p{margin:0;color:var(--muted);font-size:.9rem}
    label{display:block;font-size:.82rem;color:var(--muted);margin:10px 0 4px}
    select,input,textarea,button{width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:#0d1117;color:var(--ink);font-size:.95rem}
    .row{display:flex;gap:8px} .row>*{flex:1}
    button{cursor:pointer;font-weight:600}
    .btn-acc{background:var(--acc);color:#111;border:none}
    pre{white-space:pre-wrap;background:#0d1117;border:1px solid var(--line);border-radius:10px;padding:10px;font-size:.85rem;margin:8px 0 0}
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
    <label>Gaya Animasi (50)</label><select id="styleSel"></select>
    <label>Karakter (50)</label><select id="charSel"></select>
    <label>Model Storyboard (50)</label><select id="boardSel"></select>
    <div class="row">
      <div><label>Durasi</label><select id="durSel"><option>15s</option><option selected>30s</option><option>60s</option></select></div>
      <div><label>Acak Cepat</label><button style="margin-top:22px" onclick="randomizeAll()">Acak Semua</button></div>
    </div>
    <label>Prompt Adegan (Opsional)</label>
    <textarea id="promptInp" rows="3" placeholder="Contoh: Kisah kejujuran di pasar dengan narasi hangat..."></textarea>
    <div class="row" style="margin-top:10px">
      <button class="btn-acc" onclick="buildScript()">Buat Paket Naskah</button>
      <button onclick="playVoice()">Suara Narasi</button>
    </div>
    <pre id="out">Siap menyusun naskah 9:16.</pre>
    <audio id="player" controls style="width:100%;margin-top:8px;display:none"></audio>
  </div>
</div>
<script>
const STYLES = ${JSON.stringify(STYLES)};
const CHARACTERS = ${JSON.stringify(CHARACTERS)};
const STORYBOARDS = ${JSON.stringify(STORYBOARDS)};
const fill = (id, arr) => { const el = document.getElementById(id); arr.forEach((v,i)=>{ const o=document.createElement('option'); o.value=v; o.textContent=(i+1)+'. '+v; el.appendChild(o); }); };
fill('styleSel', STYLES); fill('charSel', CHARACTERS); fill('boardSel', STORYBOARDS);

function renderAuth(){
  const u = localStorage.getItem('peci_user');
  document.getElementById('loginForm').style.display = u ? 'none' : 'block';
  document.getElementById('sessionBar').style.display = u ? 'flex' : 'none';
  if(u) document.getElementById('who').textContent = 'Akun: ' + u;
}
function authAction(mode){
  const v = (document.getElementById('userInput').value || '').trim();
  if(!v) return alert('Isi username dulu.');
  const users = JSON.parse(localStorage.getItem('peci_users') || '[]');
  if(mode==='register' && !users.includes(v)){ users.push(v); localStorage.setItem('peci_users', JSON.stringify(users)); }
  localStorage.setItem('peci_user', v); renderAuth();
}
function logout(){ localStorage.removeItem('peci_user'); renderAuth(); }
function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function randomizeAll(){
  styleSel.value = pick(STYLES); charSel.value = pick(CHARACTERS); boardSel.value = pick(STORYBOARDS);
  durSel.value = pick(['15s','30s','60s']); buildScript();
}
function buildScript(){
  const note = promptInp.value.trim() || 'Pesan moral singkat untuk YouTube Shorts.';
  out.textContent = [
    'Judul: ' + charSel.value + ' (' + durSel.value + ')',
    'Gaya: ' + styleSel.value,
    'Storyboard: ' + boardSel.value,
    'Narasi: "' + note + '" — disampaikan runtut dalam rasio vertikal 9:16.'
  ].join('\\n');
}
async function playVoice(){
  buildScript();
  const res = await fetch('/api/tts', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ text: out.textContent }) });
  const ct = res.headers.get('content-type') || '';
  if(ct.includes('audio/mpeg')){
    const blob = await res.blob();
    const p = document.getElementById('player');
    p.src = URL.createObjectURL(blob); p.style.display = 'block'; p.play();
  } else {
    const j = await res.json().catch(()=>({}));
    alert(j.message || 'TTS belum aktif.');
  }
}
renderAuth(); buildScript();
</script>
</body></html>`;
    return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
};
