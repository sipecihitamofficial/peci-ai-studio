const ANIMATION_STYLES = [
  "3D Pixar Story", "3D Claymation", "3D Low Poly", "3D Storybook Islami", "3D Cyberpunk Neon",
  "3D Voxel Block", "3D Origami Paper", "3D Diorama Isometric", "3D Macro Miniature", "3D Realistic Cinema",
  "Anime Shonen Dinamis", "Anime Shojo Lembut", "Studio Ghibli Watercolor", "Chibi Cute Expressive", "Manga Halftone B&W",
  "Donghua Fantasy Glow", "Ink Wash Sumi-e", "Webtoon Clean Color", "Cyber Anime Ink", "Ukiyo-e Woodblock",
  "2D Full Storybook (Sea-Blue & Gold)", "2D Flat Vector Modern", "2D Comic Book Ink", "Stickman Action Smooth", "Paper Cutout Stop-Motion",
  "Chalkboard Sketch Edukasi", "Felt Puppet Theater", "Cel-Shaded Retro 90s", "Rubber Hose Vintage 1920s", "Sand Animation Siluet",
  "Dark Noir Film", "Moonlit Mystery Fog", "Horror Grain Analog", "Retro VHS 90s", "Neon Synthwave 80s",
  "Pixel Art 16-bit", "Blueprint Technical Glow", "X-Ray Silhouette", "Documentary Handheld", "Golden Hour Dramatic",
  "Oil Painting Impasto", "Stained Glass Mosaic", "Pastel Dream Soft", "Steampunk Brass Vintage", "Fantasy Concept Art",
  "2D Explainer Maskot & Diagram", "3D Komedi Desa Low-Poly", "Parchment Antique Map", "Graffiti Street Urban", "Duotone Poster Minimal"
];

const CHARACTERS = [
  "Si Peci Hitam", "Maskot Explainer Peci", "Duo Warga Desa (Komedi)", "Anak Laki-laki 10 Tahun", "Anak Perempuan 10 Tahun",
  "Kakek Penjaga Mercusuar", "Ibu Penuh Harapan", "Pelaut Dermaga", "Kapten Kapal Tua", "Santri Cilik",
  "Musafir Gurun", "Penjaga Kota Lama", "Ilmuwan Muda", "Penjelajah Hutan", "Pengrajin Kayu",
  "Petugas Radio Malam", "Dokter Desa", "Guru Ngaji", "Nelayan Pesisir", "Prajurit Kuno",
  "Pedagang Sutra", "Fotografer Jalanan", "Penjaga Perpustakaan", "Tukang Jam", "Anak Yatim Pemberani",
  "Pemain Biola", "Pengembara Salju", "Penjaga Pulau", "Kurator Museum", "Pilot Kargo",
  "Arsitek Bayangan", "Penyelam Malam", "Penerjemah Kitab", "Petani Lembah", "Pembuat Peta",
  "Penjaga Gerbang", "Jurnalis Lapangan", "Saksi Mata", "Anak Kembar", "Wali Kota Tua",
  "Pencari Jejak", "Penjaga Lentera", "Pengukir Batu", "Nahkoda Muda", "Penyair Senja",
  "Operator Radar", "Bidan Desa", "Pengawal Istana", "Pengemudi Truk", "Narator Suara Saja"
];

const STORYBOARD_MODELS = Array.from({ length: 50 }, (_, i) => ({
  id: `sb-${i + 1}`,
  name: [
    "Hook Hitungan Mundur & Lampu Mati", "Dermaga, Kabut & Kapal Berantai", "Investigasi Daftar Nama & Jejak", "Time-Loop / Hari Berulang", "Sinyal Lemah & Pesan Terakhir",
    "Ruang Tertutup & Petunjuk Kecil", "Found Footage Malam Hari", "Saksi Mata Sudut Kota", "Konspirasi Arsip Lama", "Cliffhanger Dua Pilihan",
    "Narator -> Ujian -> Hikmah", "Perjalanan Kafilah & Oase", "Dialog Guru & Murid", "Konflik Kaum & Peringatan", "Badai Laut & Penyelamatan",
    "Kota Kuno & Kebangkitan", "Flashback -> Nasihat Akhir", "Perjanjian Diuji Waktu", "Cahaya di Tengah Gelap", "Ringkasan Pesan Penutup",
    "3 Panel Cepat (Setup-Twist-Punch)", "5 Panel Komik Vertikal 9:16", "Before-After Transformasi", "Mitos vs Fakta Singkat", "POV Orang Pertama (30s)",
    "Countdown 5-4-3-2-1", "Pertanyaan Jebakan & Jawaban", "Split Screen Dua Sudut", "Reaction & Rekap Kilat", "Micro-Drama Satu Ruangan",
    "Peta Harta & Rintangan", "Gerbang Dunia Baru", "Pertarungan Singkat & Twist", "Eksperimen Gagal -> Terobosan", "Pelarian Lorong Waktu",
    "Artefak Misterius", "Ekspedisi Langit", "Aliansi Tak Terduga", "Pertahanan Terakhir", "Epilog Horizon Baru",
    "Rutinitas -> Titik Balik", "Surat Baru Terbuka", "Langkah Kecil Berprestasi", "Step-by-Step Visual", "Studi Kasus + Kesimpulan",
    "Potret Profesi Pinggiran", "Kenangan Rumah Lama", "Perpisahan di Pelabuhan", "Bangkit dari Kegagalan", "Review & Solusi 60 Detik"
  ][i]
}));

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = url.origin;

    if (url.pathname === "/robots.txt") {
      return new Response(
        `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`,
        { headers: { "Content-Type": "text/plain; charset=utf-8" } }
      );
    }

    if (url.pathname === "/sitemap.xml") {
      return new Response(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${origin}/</loc><priority>1.0</priority></url>\n</urlset>`,
        { headers: { "Content-Type": "application/xml; charset=utf-8" } }
      );
    }

    if (url.pathname === "/api/catalog") {
      return json({
        styles: ANIMATION_STYLES,
        characters: CHARACTERS,
        storyboards: STORYBOARD_MODELS
      });
    }

    if (url.pathname === "/api/generate" && request.method === "POST") {
      try {
        const body = await request.json();
        const title = String(body.title || "Kisah Malam di Dermaga").slice(0, 120);
        const style = String(body.style || ANIMATION_STYLES[0]);
        const character = String(body.character || CHARACTERS[0]);
        const storyboard = String(body.storyboard || STORYBOARD_MODELS[0].name);
        const ratio = body.ratio === "16:9" ? "16:9" : "9:16";
        const duration = Math.max(15, Math.min(180, Number(body.duration || 60)));
        const count = Math.max(3, Math.min(12, Math.round(duration / 15)));

        let scenes = Array.from({ length: count }, (_, i) => ({
          scene: i + 1,
          seconds: Math.round(duration / count),
          narration: `[${storyboard}] Adegan ${i + 1} untuk "${title}" bersama ${character}.`,
          visual_prompt: `${style}, original character ${character}, ${ratio}, consistent lighting, clean framing, no watermark`
        }));

        if (env.AI && typeof env.AI.run === "function") {
          const prompt = `Buat JSON array ${count} adegan untuk judul "${title}", gaya "${style}", karakter "${character}", model storyboard "${storyboard}", rasio ${ratio}, total ${duration} detik. Key wajib: scene, seconds, narration, visual_prompt. Balas JSON saja.`;
          const res = await env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
            messages: [{ role: "user", content: prompt }]
          });
          const raw = typeof res === "string" ? res : (res?.response || "");
          const match = raw.match(/\[[\s\S]*\]/);
          if (match) {
            try {
              const parsed = JSON.parse(match[0]);
              if (Array.isArray(parsed) && parsed.length) scenes = parsed;
            } catch (_) {}
          }
        }

        return json({ ok: true, title, style, character, storyboard, ratio, scenes });
      } catch (err) {
        return json({ ok: false, error: err?.message || "Gagal membuat storyboard" }, 500);
      }
    }

    return new Response(renderHTML(origin), {
      headers: { "Content-Type": "text/html; charset=utf-8" }
    });
  }
};

function renderHTML(origin) {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Peci AI Studio — Generator Animasi & Storyboard</title>
  <meta name="description" content="Peci AI Studio dengan 50 gaya animasi, 50 karakter orisinal, dan 50 model storyboard." />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="${origin}/" />
  <style>
    :root{--bg:#0b0f17;--card:#141b29;--line:#263248;--txt:#f4f7fb;--muted:#9aa7bd;--accent:#f5b942}
    *{box-sizing:border-box;font-family:system-ui,-apple-system,sans-serif}
    body{margin:0;background:var(--bg);color:var(--txt);padding:14px}
    .app{max-width:760px;margin:0 auto;display:grid;gap:12px}
    .card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px}
    .row{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}
    h1,h2{margin:0 0 8px;font-size:1.1rem}
    label{display:block;font-size:.82rem;color:var(--muted);margin:8px 0 4px}
    input,select,button{width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:#0d121c;color:var(--txt)}
    button{background:var(--accent);color:#111;font-weight:700;border:none;cursor:pointer}
    button.ghost{background:transparent;color:var(--txt);border:1px solid var(--line)}
    .btn-sm{width:auto;padding:8px 12px;font-size:.82rem}
    pre{white-space:pre-wrap;background:#0a0e16;border:1px solid var(--line);border-radius:10px;padding:12px;font-size:.8rem;overflow:auto}
    .pill{font-size:.76rem;color:var(--accent)}
  </style>
</head>
<body>
  <div class="app">
    <div class="card">
      <div class="row">
        <div>
          <h1>Peci AI Studio</h1>
          <div class="pill">50 Gaya • 50 Karakter • 50 Storyboard</div>
        </div>
        <button id="logoutBtn" class="ghost btn-sm" style="display:none">Logout</button>
      </div>
      <div id="authView">
        <label>Email</label>
        <input id="email" type="email" placeholder="nama@email.com" />
        <label>Metode Terhubung</label>
        <select id="provider">
          <option>Email</option><option>Google</option><option>Facebook</option><option>TikTok</option>
        </select>
        <button id="loginBtn" style="margin-top:10px">Masuk / Daftar</button>
      </div>
      <div id="userView" style="display:none;color:var(--muted);font-size:.88rem;margin-top:6px"></div>
    </div>

    <div class="card">
      <h2>Studio Generator</h2>
      <label>Judul Cerita</label>
      <input id="title" placeholder="Contoh: Lampu Terakhir di Pulau" />

      <div class="row" style="margin-top:8px">
        <label style="margin:0">Gaya Animasi (50)</label>
        <button id="randStyle" class="ghost btn-sm" type="button">Acak Gaya</button>
      </div>
      <select id="style"></select>

      <div class="row" style="margin-top:8px">
        <label style="margin:0">Karakter (50)</label>
        <button id="randChar" class="ghost btn-sm" type="button">Acak Karakter</button>
      </div>
      <select id="character"></select>

      <div class="row" style="margin-top:8px">
        <label style="margin:0">Model Storyboard (50)</label>
        <button id="randSb" class="ghost btn-sm" type="button">Acak Storyboard</button>
      </div>
      <select id="storyboard"></select>

      <div class="row" style="margin-top:8px">
        <div style="flex:1;min-width:140px">
          <label>Durasi</label>
          <select id="duration">
            <option value="30">30 detik</option>
            <option value="60" selected>60 detik</option>
            <option value="120">120 detik</option>
            <option value="160">160 detik</option>
          </select>
        </div>
        <div style="flex:1;min-width:140px">
          <label>Rasio</label>
          <select id="ratio">
            <option value="9:16" selected>9:16 (Shorts/Reels)</option>
            <option value="16:9">16:9 (YouTube)</option>
          </select>
        </div>
      </div>

      <button id="generateBtn" style="margin-top:12px">Generate Storyboard</button>
      <pre id="out">Siap dipakai.</pre>
    </div>
  </div>
  <script>
    const KEY = "peci_studio_user";
    const pickRandom = (el) => { if (el.options.length) el.selectedIndex = Math.floor(Math.random() * el.options.length); };
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));

    function renderAuth() {
      const u = JSON.parse(localStorage.getItem(KEY) || "null");
      document.getElementById("authView").style.display = u ? "none" : "block";
      document.getElementById("userView").style.display = u ? "block" : "none";
      document.getElementById("logoutBtn").style.display = u ? "inline-block" : "none";
      if (u) document.getElementById("userView").textContent = "Akun aktif: " + u.email + " (" + u.provider + ")";
    }

    document.getElementById("loginBtn").onclick = () => {
      const email = document.getElementById("email").value.trim();
      const provider = document.getElementById("provider").value;
      if (!email) return alert("Masukkan email dulu.");
      localStorage.setItem(KEY, JSON.stringify({ email, provider }));
      renderAuth();
    };
    document.getElementById("logoutBtn").onclick = () => { localStorage.removeItem(KEY); renderAuth(); };

    async function loadCatalog() {
      const r = await fetch("/api/catalog");
      const d = await r.json();
      document.getElementById("style").innerHTML = d.styles.map(x => \`<option>\${esc(x)}</option>\`).join("");
      document.getElementById("character").innerHTML = d.characters.map(x => \`<option>\${esc(x)}</option>\`).join("");
      document.getElementById("storyboard").innerHTML = d.storyboards.map(x => \`<option>\${esc(x.name)}</option>\`).join("");
    }

    document.getElementById("randStyle").onclick = () => pickRandom(document.getElementById("style"));
    document.getElementById("randChar").onclick = () => pickRandom(document.getElementById("character"));
    document.getElementById("randSb").onclick = () => pickRandom(document.getElementById("storyboard"));

    document.getElementById("generateBtn").onclick = async () => {
      const out = document.getElementById("out");
      out.textContent = "Membuat storyboard...";
      const r = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: document.getElementById("title").value,
          style: document.getElementById("style").value,
          character: document.getElementById("character").value,
          storyboard: document.getElementById("storyboard").value,
          duration: Number(document.getElementById("duration").value),
          ratio: document.getElementById("ratio").value
        })
      });
      out.textContent = JSON.stringify(await r.json(), null, 2);
    };

    renderAuth();
    loadCatalog();
  </script>
</body>
</html>`;
}
