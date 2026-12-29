export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Endpoint TTS: Otomatis ElevenLabs jika tersedia, cadangan Google TTS
    if (url.pathname === "/api/tts" && request.method === "POST") {
      try {
        const body = await request.json();
        const text = (body.text || "").trim().slice(0, 300);
        const elevenKey = env.ELEVENLABS_API_KEY;
        const voiceId = env.ELEVENLABS_VOICE_ID || "pNInz6obpgDQGcFmaJgB";

        if (!text) return new Response("Text kosong", { status: 400 });

        if (elevenKey) {
          const elRes = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
            method: "POST",
            headers: {
              "xi-api-key": elevenKey,
              "Content-Type": "application/json",
              "Accept": "audio/mpeg"
            },
            body: JSON.stringify({
              text,
              model_id: "eleven_multilingual_v2",
              voice_settings: { stability: 0.5, similarity_boost: 0.75 }
            })
          });
          if (elRes.ok) {
            return new Response(await elRes.arrayBuffer(), {
              headers: { "Content-Type": "audio/mpeg", "Access-Control-Allow-Origin": "*" }
            });
          }
        }

        const ttsUrl =
          "https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=id&q=" +
          encodeURIComponent(text);
        const ttsRes = await fetch(ttsUrl, { headers: { "User-Agent": "Mozilla/5.0" } });
        if (!ttsRes.ok) return new Response("Gagal mengambil audio", { status: ttsRes.status });

        return new Response(await ttsRes.arrayBuffer(), {
          headers: { "Content-Type": "audio/mpeg", "Access-Control-Allow-Origin": "*" }
        });
      } catch (err) {
        return new Response(err.message, { status: 500 });
      }
    }

    // 2. Endpoint Generate Naskah, Auto-Detect Mode, Karakter, & Prompt Opsional
    if (url.pathname === "/api/generate" && request.method === "POST") {
      try {
        const body = await request.json();
        const apiKey = env.GEMINI_API_KEY;

        if (!apiKey) {
          return new Response(
            JSON.stringify({ error: "GEMINI_API_KEY belum terpasang di Cloudflare Worker." }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          );
        }

        const totalSeconds = Math.min(Math.max(Number(body.duration) || 30, 5), 60);
        const secPerScene = 5;
        const sceneCount = Math.ceil(totalSeconds / secPerScene);
        const customPrompt = (body.customPrompt || "").trim();

        const extraInstruction = customPrompt
          ? `\n- Arahan / Adegan Tambahan dari Pengguna (WAJIB IKUTI): ${customPrompt}`
          : `\n- Arahan Tambahan: Kosong (buat seluruh adegan dan variasi latar secara otomatis mengikuti alur cerita dari judul)`;

        const promptText = `Buatkan rancangan video animasi ${body.style || "Anime 2D / Chibi"} berdurasi ${totalSeconds} detik (${sceneCount} adegan):
- Judul/Ide: ${body.title || "-"}${extraInstruction}

ATURAN PENTING — DETEKSI MODE OTOMATIS:
Tentukan "mode" secara otomatis dari judul dan arahan:
- Jika tentang pertarungan / duel / VS / pertempuran -> "mode": "fight"
- Jika tentang kisah / cerita / hikmah / islami / edukasi / lucu / abu nawas / sejarah / sehari-hari -> "mode": "story"

Kenali karakter secara OTOMATIS! Tentukan warna baju, warna rambut, warna aura/mata, model rambut/penutup kepala, dan senjata yang PALING SESUAI:
- Untuk "mode": "story", gunakan "weapon": "none" (kecuali perlu tongkat/staff), dan karakter ramah/tenang.
- Untuk "mode": "fight", sesuaikan senjata/aura dengan karakter aslinya.

Pilihan nilai wajib:
- "head": "spiky" | "long" | "bald" | "peci" | "turban" | "hood"
- "weapon": "none" | "sword" | "staff" | "fan"
- "setting" (WAJIB bervariasi antar adegan agar tidak monoton): "palace" | "village" | "desert" | "forest" | "arena"
- Jika "mode" adalah "fight", pilih "action" HANYA dari: "standoff" | "clash" | "punch" | "beam" | "ko"
- Jika "mode" adalah "story", pilih "action" HANYA dari: "talk" | "walk" | "think" | "present" | "happy"

Balas HANYA dalam format JSON valid tanpa markdown/backticks:
{
  "title": "Judul Video",
  "mode": "story",
  "fighter_left": {
    "name": "NAMA KIRI",
    "outfit_color": "#065f46",
    "hair_color": "#111827",
    "aura_color": "#f59e0b",
    "eye_color": "#111827",
    "head": "turban",
    "weapon": "none"
  },
  "fighter_right": {
    "name": "NAMA KANAN",
    "outfit_color": "#7f1d1d",
    "hair_color": "#111827",
    "aura_color": "#facc15",
    "eye_color": "#111827",
    "head": "turban",
    "weapon": "none"
  },
  "scenes": [
    {
      "number": 1,
      "setting": "village",
      "action": "walk",
      "headline": "JUDUL SINGKAT 2-4 KATA",
      "narration_id": "Narasi Bahasa Indonesia santai dan mengalir (MAKSIMAL 10-12 kata per adegan)",
      "subtitle_en": "Short English subtitle matching the narration"
    }
  ]
}`;

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: promptText }] }]
            })
          }
        );

        const data = await geminiRes.json();
        if (!geminiRes.ok) {
          return new Response(JSON.stringify({ error: data?.error?.message || "Gagal memanggil Gemini API." }), {
            status: geminiRes.status,
            headers: { "Content-Type": "application/json" }
          });
        }

        let rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        rawText = rawText.replace(/```json/gi, "").replace(/```/g, "").trim();

        const parsed = JSON.parse(rawText);
        return new Response(JSON.stringify({ ...parsed, totalSeconds, secPerScene }), {
          headers: { "Content-Type": "application/json" }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" }
        });
      }
    }

    // 3. Halaman Utama PECI AI STUDIO (Kotak Prompt Opsional)
    const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PECI AI STUDIO</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0d1117;
      color: #f3f4f6;
      padding: 16px;
    }
    .container { max-width: 640px; margin: 0 auto; }
    h1 { text-align: center; color: #f0c05a; margin-bottom: 4px; font-size: 26px; }
    p.sub { text-align: center; color: #9ca3af; font-size: 13px; margin-top: 0; margin-bottom: 20px; }
    .card {
      background: #161b26;
      border: 1px solid #2a3142;
      border-radius: 14px;
      padding: 16px;
      margin-bottom: 16px;
    }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    @media (max-width: 500px) { .grid-2 { grid-template-columns: 1fr; } }
    label { display: block; font-size: 12px; font-weight: 700; color: #f0c05a; margin-bottom: 6px; margin-top: 12px; text-transform: uppercase; }
    label:first-child { margin-top: 0; }
    input, select, textarea {
      width: 100%;
      padding: 11px 12px;
      border-radius: 8px;
      border: 1px solid #374151;
      background: #0d1117;
      color: #fff;
      font-size: 14px;
      font-family: inherit;
    }
    textarea { resize: vertical; min-height: 76px; }
    .hint { font-size: 11px; color: #9ca3af; margin-top: 4px; }
    button.primary {
      width: 100%;
      padding: 15px;
      border: none;
      border-radius: 10px;
      background: linear-gradient(90deg, #e0a938, #f5d27a);
      color: #111827;
      font-weight: 800;
      font-size: 15px;
      cursor: pointer;
      margin-top: 16px;
    }
    button.primary:disabled { opacity: 0.6; }
    .error { color: #f87171; font-size: 13px; margin-top: 10px; white-space: pre-wrap; }
    .status { color: #60a5fa; font-size: 13px; margin-top: 12px; text-align: center; font-weight: 600; }
    canvas, video { width: 100%; border-radius: 10px; background: #000; margin-top: 10px; display: block; }
    a.dl-btn {
      display: block;
      text-align: center;
      padding: 13px;
      border-radius: 10px;
      background: #10b981;
      color: #fff;
      font-weight: 800;
      text-decoration: none;
      margin-top: 12px;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>✦ PECI AI STUDIO</h1>
    <p class="sub">Auto-Detect Cerita • Prompt Adegan Opsional • Suara ElevenLabs Sinkron</p>

    <div class="card">
      <label for="title">Judul / Ide Video (Wajib)</label>
      <input id="title" type="text" placeholder="Contoh: Abu Nawas Menangkap Angin / Naruto vs Sasuke" />

      <label for="customPrompt">Prompt Adegan Tambahan (Opsional)</label>
      <textarea id="customPrompt" placeholder="Kosongkan jika ingin adegan mengikuti cerita secara otomatis. Isi jika ingin adegan khusus (misal: mulai di desa, lalu jalan ke gurun, berakhir di istana)."></textarea>
      <div class="hint">Tidak wajib diisi — kosongkan saja untuk alur otomatis 1 klik.</div>

      <div class="grid-2" style="margin-top:12px;">
        <div>
          <label for="style">Gaya Animasi</label>
          <select id="style">
            <option value="Anime 2D / Chibi" selected>Anime 2D / Chibi</option>
            <option value="Stickman Pertarungan">Stickman Pertarungan</option>
            <option value="Silhouette / Shadow Fight">Silhouette / Shadow Fight</option>
            <option value="Cyberpunk / Neon Glow">Cyberpunk / Neon Glow</option>
            <option value="Motion Graphics">Motion Graphics</option>
          </select>
        </div>
        <div>
          <label for="format">Format / Rasio</label>
          <select id="format">
            <option value="9:16 Shorts">9:16 Shorts (Vertikal)</option>
            <option value="16:9 Landscape">16:9 Landscape (Horizontal)</option>
          </select>
        </div>
      </div>

      <label for="duration">Durasi Video</label>
      <select id="duration">
        <option value="10">10 detik (2 adegan)</option>
        <option value="15">15 detik (3 adegan)</option>
        <option value="30" selected>30 detik (6 adegan)</option>
        <option value="45">45 detik (9 adegan)</option>
        <option value="60">60 detik / 1 Menit (12 adegan)</option>
      </select>

      <button class="primary" id="btnAuto">✦ GENERATE & RENDER VIDEO SEKARANG</button>
      <div class="error" id="errBox"></div>
      <div class="status" id="statusBox"></div>
    </div>

    <div class="card" id="videoCard" style="display:none;">
      <label>HASIL VIDEO (ANIMASI + SUARA SINKRON)</label>
      <canvas id="canvas" width="540" height="960" style="display:none;"></canvas>
      <video id="previewVideo" controls playsinline style="display:none;"></video>
      <a id="dlLink" class="dl-btn" style="display:none;" download="peci-ai-studio-video.webm">⬇ Unduh Video Bersuara (.webm)</a>
    </div>
  </div>

  <script>
    const btnAuto = document.getElementById("btnAuto");
    const errBox = document.getElementById("errBox");
    const statusBox = document.getElementById("statusBox");
    const videoCard = document.getElementById("videoCard");
    const canvas = document.getElementById("canvas");
    const ctx = canvas.getContext("2d");
    const previewVideo = document.getElementById("previewVideo");
    const dlLink = document.getElementById("dlLink");

    function getPalette(mode, setting, idx) {
      if (mode === "fight" || setting === "arena") {
        return idx % 2 === 0 ? ["#1a0505", "#450a0a", "#0f172a"] : ["#0f172a", "#3b0764", "#1e1b4b"];
      }
      if (setting === "desert") return ["#451a03", "#92400e", "#1c1917"];
      if (setting === "palace") return ["#1e1b4b", "#312e81", "#0f172a"];
      if (setting === "forest") return ["#022c22", "#064e3b", "#0f172a"];
      return ["#0f172a", "#1e3a8a", "#09090b"];
    }

    function drawBackground(ctx, w, h, mode, style, setting, sceneIdx, p, t) {
      const pal = getPalette(mode, setting, sceneIdx);
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, pal[0]);
      grad.addColorStop(0.55, pal[1]);
      grad.addColorStop(1, pal[2]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const groundY = h * 0.72;

      // Bintang berkedip
      ctx.fillStyle = "rgba(255,255,255,0.65)";
      for (let s = 0; s < 16; s++) {
        const sx = (s * 97 + sceneIdx * 31) % w;
        const sy = 35 + ((s * 67) % Math.floor(h * 0.42));
        const sr = 1 + Math.abs(Math.sin(t * 2 + s)) * 1.8;
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      }

      // Bulan / Cahaya Latar
      if (style.includes("Silhouette") || style.includes("Anime")) {
        const moonY = h * 0.28;
        const mr = Math.min(w, h) * 0.16;
        const isWarm = mode === "story";
        const mg = ctx.createRadialGradient(w / 2, moonY, 8, w / 2, moonY, mr * 1.45);
        mg.addColorStop(0, isWarm ? "#fef08aaa" : "#ef4444aa");
        mg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = mg;
        ctx.beginPath(); ctx.arc(w / 2, moonY, mr * 1.45, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = isWarm ? "#fef9c3" : "#991b1b";
        ctx.beginPath(); ctx.arc(w / 2, moonY, mr * 0.68, 0, Math.PI * 2); ctx.fill();
      }

      // Latar Bervariasi Sesuai Adegan (setting)
      if (setting === "palace") {
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.fillRect(w * 0.14, groundY - 170, w * 0.72, 170);
        ctx.fillRect(w * 0.08, groundY - 230, w * 0.09, 230);
        ctx.fillRect(w * 0.83, groundY - 230, w * 0.09, 230);
        ctx.fillStyle = "#b45309";
        ctx.beginPath(); ctx.arc(w / 2, groundY - 170, 58, Math.PI, 0); ctx.fill();
        ctx.fillStyle = "#facc15";
        ctx.beginPath(); ctx.arc(w * 0.125, groundY - 230, 18, Math.PI, 0); ctx.fill();
        ctx.beginPath(); ctx.arc(w * 0.875, groundY - 230, 18, Math.PI, 0); ctx.fill();
        ctx.fillStyle = "#451a03";
        ctx.beginPath(); ctx.arc(w / 2, groundY - 58, 36, Math.PI, 0);
        ctx.lineTo(w / 2 + 36, groundY); ctx.lineTo(w / 2 - 36, groundY); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#fde047";
        for (let j = -1; j <= 1; j += 2) {
          ctx.fillRect(w / 2 + j * 95 - 10, groundY - 115, 20, 32);
        }
      } else if (setting === "village") {
        const houses = [
          { x: w * 0.06, bw: 92, bh: 95 },
          { x: w * 0.34, bw: 108, bh: 112 },
          { x: w * 0.68, bw: 96, bh: 88 }
        ];
        houses.forEach(hs => {
          ctx.fillStyle = "#1f2937";
          ctx.fillRect(hs.x, groundY - hs.bh, hs.bw, hs.bh);
          ctx.fillStyle = "#7c2d12";
          ctx.beginPath();
          ctx.moveTo(hs.x - 10, groundY - hs.bh);
          ctx.lineTo(hs.x + hs.bw / 2, groundY - hs.bh - 38);
          ctx.lineTo(hs.x + hs.bw + 10, groundY - hs.bh);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#facc15";
          ctx.fillRect(hs.x + 18, groundY - hs.bh + 28, 22, 24);
          ctx.fillRect(hs.x + hs.bw - 40, groundY - hs.bh + 28, 22, 24);
        });
      } else if (setting === "desert") {
        ctx.fillStyle = "rgba(180, 83, 9, 0.35)";
        ctx.beginPath(); ctx.moveTo(0, groundY);
        ctx.quadraticCurveTo(w * 0.25, groundY - 110, w * 0.55, groundY - 40);
        ctx.quadraticCurveTo(w * 0.8, groundY - 95, w, groundY - 20);
        ctx.lineTo(w, groundY); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#451a03"; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(w * 0.14, groundY); ctx.quadraticCurveTo(w * 0.12, groundY - 70, w * 0.16, groundY - 130); ctx.stroke();
        ctx.fillStyle = "#166534";
        for (let a = -2; a <= 2; a++) {
          ctx.beginPath(); ctx.ellipse(w * 0.16 + a * 12, groundY - 130 + Math.abs(a) * 6, 22, 7, a * 0.4, 0, Math.PI * 2); ctx.fill();
        }
      } else if (setting === "forest") {
        const trees = [w * 0.1, w * 0.28, w * 0.72, w * 0.88];
        trees.forEach(tx => {
          ctx.fillStyle = "#3f2718";
          ctx.fillRect(tx - 8, groundY - 110, 16, 110);
          ctx.fillStyle = "#064e3b";
          ctx.beginPath(); ctx.arc(tx, groundY - 125, 42, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#047857";
          ctx.beginPath(); ctx.arc(tx - 16, groundY - 105, 28, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(tx + 16, groundY - 105, 28, 0, Math.PI * 2); ctx.fill();
        });
      }

      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(0, groundY, w, h - groundY);
      ctx.strokeStyle = style.includes("Neon") ? "#22d3ee" : "rgba(245, 210, 122, 0.35)";
      ctx.lineWidth = style.includes("Neon") ? 4 : 3;
      ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(w, groundY); ctx.stroke();

      ctx.save();
      for (let k = 0; k < 8; k++) {
        const cx = ((w * 0.16 * k + p * 75) % w);
        const cy = (groundY - 35 - ((k * 55 + p * 60) % 260));
        ctx.fillStyle = style.includes("Neon") ? "rgba(34,211,238,0.4)" : "rgba(255,220,140,0.3)";
        ctx.beginPath(); ctx.arc(cx, cy, 3 + (k % 3) * 2.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    function drawFighter(ctx, x, groundY, dir, fighter, style, pose, t, mode) {
      ctx.save();
      const isSilhouette = style.includes("Silhouette");
      const isNeon = style.includes("Neon");
      const isAnime = style.includes("Anime");
      const isStory = mode === "story";

      const outfit = isSilhouette ? "#050505" : (isNeon ? "#0f172a" : (fighter.outfit_color || "#065f46"));
      const hair = isSilhouette ? "#050505" : (fighter.hair_color || "#111827");
      const aura = fighter.aura_color || (isStory ? "#f59e0b" : "#ef4444");
      const eye = fighter.eye_color || (isStory ? "#111827" : aura);
      const headType = fighter.head || "spiky";
      const weapon = isStory ? "none" : (fighter.weapon || "none");

      const auraR = (isStory ? 44 : 56) + Math.sin(t * (isStory ? 5 : 14)) * 6;
      const ag = ctx.createRadialGradient(x, groundY - 62, 10, x, groundY - 62, auraR);
      ag.addColorStop(0, aura + (isStory ? "44" : "88"));
      ag.addColorStop(1, aura + "00");
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(x, groundY - 62, auraR, 0, Math.PI * 2); ctx.fill();

      const bob = Math.sin(t * (pose === "walk" ? 10 : pose === "happy" ? 8 : 4)) * (pose === "happy" ? 6 : 3);
      const lean = (pose === "punch" || pose === "clash") ? dir * 10 : (pose === "walk" ? dir * 4 : 0);

      if (pose === "ko") {
        ctx.translate(x, groundY - 18);
        ctx.rotate(-dir * 1.18);
        ctx.fillStyle = outfit;
        ctx.fillRect(-14, -48, 28, 46);
        ctx.fillStyle = isSilhouette ? "#050505" : "#fed7aa";
        ctx.beginPath(); ctx.arc(0, -64, 16, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        return;
      }

      const headX = x + lean;
      const headY = groundY - 106 + bob;
      const bodyTopY = groundY - 84 + bob;
      const hipY = groundY - 40 + bob * 0.5;
      const legSwing = pose === "walk" ? Math.sin(t * 10) * 14 : 0;

      ctx.strokeStyle = isNeon ? aura : (isSilhouette ? "#050505" : "#1f2937");
      ctx.lineWidth = isAnime ? 11 : 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x - 6, hipY); ctx.lineTo(x - dir * 16 + legSwing, groundY);
      ctx.moveTo(x + 6, hipY); ctx.lineTo(x + dir * 18 - legSwing, groundY);
      ctx.stroke();

      if (isAnime || isSilhouette) {
        ctx.fillStyle = outfit;
        ctx.beginPath();
        ctx.moveTo(headX - 18, bodyTopY);
        ctx.lineTo(headX + 18, bodyTopY);
        ctx.lineTo(x + 24, hipY + 12);
        ctx.lineTo(x - 24, hipY + 12);
        ctx.closePath();
        ctx.fill();
        if (isNeon) { ctx.strokeStyle = aura; ctx.lineWidth = 3; ctx.stroke(); }
      } else {
        ctx.strokeStyle = isNeon ? aura : outfit;
        ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(headX, bodyTopY); ctx.lineTo(x, hipY); ctx.stroke();
      }

      let armEndX = headX + dir * 18;
      let armEndY = bodyTopY + 14;
      if (pose === "punch") {
        armEndX = headX + dir * (34 + Math.abs(Math.sin(t * 22)) * 22);
        armEndY = bodyTopY + 2;
      } else if (pose === "beam" || pose === "clash") {
        armEndX = headX + dir * 32;
        armEndY = bodyTopY + 4;
      } else if (pose === "talk") {
        armEndX = headX + dir * 24;
        armEndY = bodyTopY + Math.sin(t * 8) * 10;
      } else if (pose === "present") {
        armEndX = headX + dir * 28;
        armEndY = bodyTopY - 8;
      } else if (pose === "think") {
        armEndX = headX + dir * 12;
        armEndY = headY + 10;
      } else if (pose === "happy") {
        armEndX = headX + dir * 20;
        armEndY = bodyTopY - 22;
      }

      ctx.strokeStyle = isNeon ? aura : outfit;
      ctx.lineWidth = isAnime ? 9 : 7;
      ctx.beginPath();
      ctx.moveTo(headX, bodyTopY + 4); ctx.lineTo(armEndX, armEndY);
      ctx.moveTo(headX, bodyTopY + 6); ctx.lineTo(headX - dir * 16, pose === "happy" ? bodyTopY - 18 : bodyTopY + 18);
      ctx.stroke();

      if (weapon === "sword") {
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(armEndX, armEndY); ctx.lineTo(armEndX + dir * 42, armEndY - 26); ctx.stroke();
      } else if (weapon === "staff") {
        ctx.strokeStyle = "#111827";
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(armEndX - dir * 10, armEndY + 38); ctx.lineTo(armEndX + dir * 16, armEndY - 46); ctx.stroke();
      } else if (weapon === "fan") {
        ctx.fillStyle = "#e2e8f0";
        ctx.strokeStyle = "#7f1d1d";
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(armEndX + dir * 12, armEndY - 6, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      ctx.fillStyle = isSilhouette ? "#050505" : (isAnime ? "#fed7aa" : outfit);
      ctx.beginPath();
      ctx.arc(headX, headY, isAnime ? 18 : 15, 0, Math.PI * 2);
      ctx.fill();
      if (isNeon) { ctx.strokeStyle = aura; ctx.lineWidth = 3; ctx.stroke(); }

      ctx.fillStyle = hair;
      if (headType === "peci") {
        ctx.fillStyle = "#111827";
        ctx.fillRect(headX - 15, headY - 24, 30, 12);
      } else if (headType === "turban") {
        ctx.fillStyle = outfit;
        ctx.beginPath(); ctx.ellipse(headX, headY - 12, 22, 11, 0, 0, Math.PI * 2); ctx.fill();
      } else if (headType === "spiky" && !isSilhouette) {
        ctx.beginPath();
        ctx.moveTo(headX - 18, headY - 6);
        ctx.lineTo(headX - 12, headY - 28);
        ctx.lineTo(headX - 2, headY - 16);
        ctx.lineTo(headX + 6, headY - 30);
        ctx.lineTo(headX + 16, headY - 14);
        ctx.lineTo(headX + 18, headY - 4);
        ctx.closePath();
        ctx.fill();
      } else if (headType === "long") {
        ctx.beginPath();
        ctx.arc(headX, headY - 4, 19, Math.PI, Math.PI * 2);
        ctx.lineTo(headX - dir * 18, headY + 34);
        ctx.lineTo(headX - dir * 6, headY + 26);
        ctx.closePath();
        ctx.fill();
      } else if (headType === "hood") {
        ctx.fillStyle = outfit;
        ctx.beginPath(); ctx.arc(headX, headY, 21, Math.PI * 0.75, Math.PI * 2.25); ctx.fill();
      }

      ctx.fillStyle = eye;
      ctx.beginPath();
      ctx.arc(headX + dir * 7, headY - 1, isAnime ? 3.5 : 3, 0, Math.PI * 2);
      ctx.fill();

      if (!isSilhouette && pose === "talk") {
        ctx.fillStyle = "#7f1d1d";
        const mouthH = 1.5 + Math.abs(Math.sin(t * 14)) * 3.5;
        ctx.beginPath();
        ctx.ellipse(headX + dir * 7, headY + 7, 3.5, mouthH, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      if (pose === "think") {
        ctx.font = "bold 22px sans-serif";
        ctx.fillStyle = "#facc15";
        ctx.fillText("?", headX + dir * 22, headY - 24 + Math.sin(t * 5) * 4);
      }

      if (fighter.name) {
        ctx.font = "bold 14px sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#f5d27a";
        ctx.fillText(fighter.name.toUpperCase(), x, headY - 36);
      }
      ctx.restore();
    }

    function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
      const words = text.split(" ");
      let line = "";
      const lines = [];
      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + " ";
        if (ctx.measureText(testLine).width > maxWidth && n > 0) {
          lines.push(line.trim());
          line = words[n] + " ";
        } else {
          line = testLine;
        }
      }
      lines.push(line.trim());
      const startY = y - ((lines.length - 1) * lineHeight) / 2;
      lines.forEach((l, i) => {
        ctx.strokeText(l, x, startY + i * lineHeight);
        ctx.fillText(l, x, startY + i * lineHeight);
      });
    }

    btnAuto.addEventListener("click", async () => {
      errBox.textContent = "";
      dlLink.style.display = "none";
      previewVideo.style.display = "none";
      const title = document.getElementById("title").value.trim();
      if (!title) return (errBox.textContent = "Silakan isi Judul / Ide Video terlebih dahulu.");

      const customPrompt = document.getElementById("customPrompt").value.trim();
      const style = document.getElementById("style").value;
      const isVertical = document.getElementById("format").value.includes("9:16");
      canvas.width = isVertical ? 540 : 960;
      canvas.height = isVertical ? 960 : 540;

      btnAuto.disabled = true;
      btnAuto.textContent = "⏳ Sedang membuat video...";
      statusBox.textContent = "1/3 Merancang alur cerita, latar & karakter...";

      try {
        const genRes = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            customPrompt,
            style,
            duration: document.getElementById("duration").value
          })
        });
        const data = await genRes.json();
        if (!genRes.ok) throw new Error(data.error || "Gagal membuat naskah.");

        const mode = data.mode === "fight" ? "fight" : "story";
        const scenes = data.scenes || [];
        const fLeft = typeof data.fighter_left === "object" ? data.fighter_left : { name: String(data.fighter_left || "TOKOH 1"), outfit_color: "#065f46", hair_color: "#111827", aura_color: "#f59e0b", head: "peci" };
        const fRight = typeof data.fighter_right === "object" ? data.fighter_right : { name: String(data.fighter_right || "TOKOH 2"), outfit_color: "#7f1d1d", hair_color: "#111827", aura_color: "#facc15", head: "turban" };

        videoCard.style.display = "block";
        canvas.style.display = "block";

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const audioCtx = new AudioCtx();
        const dest = audioCtx.createMediaStreamDestination();
        const audioBuffers = [];

        for (let i = 0; i < scenes.length; i++) {
          statusBox.textContent = "2/3 Menyiapkan suara adegan " + (i + 1) + "/" + scenes.length + "...";
          const ttsRes = await fetch("/api/tts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: scenes[i].narration_id || "" })
          });
          if (ttsRes.ok) {
            audioBuffers.push(await audioCtx.decodeAudioData(await ttsRes.arrayBuffer()));
          } else {
            audioBuffers.push(null);
          }
        }

        const canvasStream = canvas.captureStream(30);
        const combinedStream = new MediaStream([
          ...canvasStream.getVideoTracks(),
          ...dest.stream.getAudioTracks()
        ]);

        const recorder = new MediaRecorder(combinedStream, { mimeType: "video/webm" });
        const chunks = [];
        recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };

        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: "video/webm" });
          const url = URL.createObjectURL(blob);
          previewVideo.src = url;
          previewVideo.style.display = "block";
          canvas.style.display = "none";
          dlLink.href = url;
          dlLink.style.display = "block";
          statusBox.textContent = "✅ Selesai! Mode: " + (mode === "story" ? "Kisah / Storytelling" : "Pertarungan Epik");
          btnAuto.disabled = false;
          btnAuto.textContent = "✦ GENERATE & RENDER VIDEO SEKARANG";
        };

        recorder.start();
        const w = canvas.width;
        const h = canvas.height;
        const groundY = h * 0.72;
        const storySettings = ["village", "desert", "palace", "forest"];

        for (let i = 0; i < scenes.length; i++) {
          const s = scenes[i];
          const buf = audioBuffers[i];
          const setting = s.setting || (mode === "fight" ? "arena" : storySettings[i % storySettings.length]);
          const fallbackAction = mode === "story"
            ? (i === scenes.length - 1 ? "happy" : i % 2 === 0 ? "talk" : "present")
            : (i === 0 ? "standoff" : i === scenes.length - 1 ? "ko" : i % 2 === 0 ? "beam" : "clash");
          const action = s.action || fallbackAction;

          const sceneDurationSec = buf ? Math.max(2.0, buf.duration + 0.25) : 4.5;
          const sceneDurationMs = sceneDurationSec * 1000;

          statusBox.textContent = "3/3 Merender adegan " + (i + 1) + "/" + scenes.length + " (" + setting + ")...";

          if (buf) {
            const src = audioCtx.createBufferSource();
            src.buffer = buf;
            src.connect(dest);
            src.connect(audioCtx.destination);
            src.start(0);
          }

          const startTime = performance.now();
          await new Promise(resolve => {
            function drawFrame() {
              const elapsedMs = performance.now() - startTime;
              const p = Math.min(1, elapsedMs / sceneDurationMs);
              const t = elapsedMs / 1000;

              ctx.save();
              const zoom = 1 + p * 0.06;
              ctx.translate(w / 2, h / 2);
              ctx.scale(zoom, zoom);
              ctx.translate(-w / 2, -h / 2);

              if (mode === "fight" && ((action === "clash" && p > 0.35) || action === "punch" || (action === "ko" && p < 0.5))) {
                const shake = action === "ko" ? 10 : 5;
                ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
              }

              drawBackground(ctx, w, h, mode, style, setting, i, p, t);

              if (!style.includes("Motion Graphics")) {
                let xL = w * 0.25, xR = w * 0.75, pL = mode === "story" ? "talk" : "standoff", pR = mode === "story" ? "talk" : "standoff";

                if (mode === "story") {
                  if (action === "walk") {
                    xL = w * (0.18 + p * 0.16);
                    xR = w * 0.74;
                    pL = "walk"; pR = "talk";
                  } else if (action === "think") {
                    xL = w * 0.28; xR = w * 0.72;
                    pL = "think"; pR = "talk";
                  } else if (action === "present") {
                    xL = w * 0.3; xR = w * 0.7;
                    pL = "present"; pR = "talk";
                  } else if (action === "happy") {
                    xL = w * 0.32; xR = w * 0.68;
                    pL = "happy"; pR = "happy";
                  } else {
                    xL = w * 0.28; xR = w * 0.72;
                    pL = "talk"; pR = "talk";
                  }
                } else {
                  if (action === "clash") {
                    const move = Math.min(1, p * 2.2);
                    xL = w * (0.2 + move * 0.22);
                    xR = w * (0.8 - move * 0.22);
                    pL = "clash"; pR = "clash";
                  } else if (action === "punch") {
                    xL = w * 0.42; xR = w * 0.56;
                    pL = "punch"; pR = "clash";
                  } else if (action === "beam") {
                    xL = w * 0.2; xR = w * 0.8;
                    pL = "beam"; pR = "beam";
                  } else if (action === "ko") {
                    xL = w * 0.32; xR = w * (0.6 + p * 0.16);
                    pL = "standoff"; pR = "ko";
                  }
                }

                drawFighter(ctx, xL, groundY, 1, fLeft, style, pL, t, mode);
                drawFighter(ctx, xR, groundY, -1, fRight, style, pR, t, mode);

                if (mode === "fight") {
                  if (action === "beam") {
                    const beamY = groundY - 76;
                    ctx.fillStyle = fLeft.aura_color || "#ef4444";
                    ctx.fillRect(xL + 35, beamY - 10, w / 2 - xL - 35, 20);
                    ctx.fillStyle = fRight.aura_color || "#38bdf8";
                    ctx.fillRect(w / 2, beamY - 10, xR - 35 - w / 2, 20);
                    const orbR = 26 + Math.sin(t * 25) * 8;
                    const og = ctx.createRadialGradient(w / 2, beamY, 4, w / 2, beamY, orbR * 1.6);
                    og.addColorStop(0, "#ffffff");
                    og.addColorStop(0.5, "#facc15");
                    og.addColorStop(1, "rgba(250,204,21,0)");
                    ctx.fillStyle = og;
                    ctx.beginPath(); ctx.arc(w / 2, beamY, orbR * 1.6, 0, Math.PI * 2); ctx.fill();
                  } else if (action === "clash" && p > 0.35) {
                    const sg = ctx.createRadialGradient(w / 2, groundY - 75, 2, w / 2, groundY - 75, 42 + Math.sin(t * 30) * 10);
                    sg.addColorStop(0, "#ffffff");
                    sg.addColorStop(0.6, "#f59e0b");
                    sg.addColorStop(1, "rgba(245,158,11,0)");
                    ctx.fillStyle = sg;
                    ctx.beginPath(); ctx.arc(w / 2, groundY - 75, 50, 0, Math.PI * 2); ctx.fill();
                  } else if (action === "ko" && p < 0.45) {
                    const br = p * 280;
                    const bg = ctx.createRadialGradient(w * 0.62, groundY - 50, 10, w * 0.62, groundY - 50, br);
                    bg.addColorStop(0, "rgba(255,255,255,0.9)");
                    bg.addColorStop(0.5, "rgba(249,115,22,0.6)");
                    bg.addColorStop(1, "rgba(249,115,22,0)");
                    ctx.fillStyle = bg;
                    ctx.beginPath(); ctx.arc(w * 0.62, groundY - 50, br, 0, Math.PI * 2); ctx.fill();
                  }
                }
              }

              ctx.restore();

              ctx.font = "900 30px sans-serif";
              ctx.textAlign = "center";
              ctx.fillStyle = "#f5d27a";
              ctx.strokeStyle = "rgba(0,0,0,0.9)";
              ctx.lineWidth = 5;
              drawWrappedText(ctx, (s.headline || "").toUpperCase(), w / 2, 95, w - 50, 36);

              ctx.font = "bold 21px sans-serif";
              ctx.fillStyle = "#ffffff";
              ctx.strokeStyle = "rgba(0,0,0,0.9)";
              ctx.lineWidth = 5;
              drawWrappedText(ctx, s.narration_id || "", w / 2, h - 105, w - 50, 28);

              ctx.font = "italic 16px sans-serif";
              ctx.fillStyle = "#cbd5e1";
              drawWrappedText(ctx, s.subtitle_en || "", w / 2, h - 55, w - 50, 22);

              if (elapsedMs < sceneDurationMs) {
                requestAnimationFrame(drawFrame);
              } else {
                resolve();
              }
            }
            requestAnimationFrame(drawFrame);
          });
        }

        recorder.stop();
        audioCtx.close();
      } catch (e) {
        errBox.textContent = "Terjadi kesalahan: " + e.message;
        statusBox.textContent = "";
        btnAuto.disabled = false;
        btnAuto.textContent = "✦ GENERATE & RENDER VIDEO SEKARANG";
      }
    });
  </script>
</body>
</html>`;

    return new Response(html, {
      headers: { "Content-Type": "text/html; charset=utf-8" }
    });
  }
};
