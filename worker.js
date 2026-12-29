export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Endpoint Ilustrasi AI per Adegan (Cloudflare Workers AI - FLUX-1-Schnell)
    if (url.pathname === "/api/image" && request.method === "POST") {
      try {
        const body = await request.json();
        const prompt = (body.prompt || "").trim().slice(0, 500);
        if (!prompt) return new Response("Prompt kosong", { status: 400 });

        if (!env.AI) {
          return new Response(JSON.stringify({ error: "AI binding belum aktif di Cloudflare." }), {
            status: 503,
            headers: { "Content-Type": "application/json" }
          });
        }

        const aiResult = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", {
          prompt: prompt + ", highly detailed illustration, vibrant colors, cinematic lighting, rich atmosphere, no text, no watermark, no speech bubble"
        });

        // Flux mengembalikan objek { image: "base64..." } atau stream
        let imgBytes;
        if (aiResult && aiResult.image) {
          const bin = atob(aiResult.image);
          const arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          imgBytes = arr.buffer;
        } else if (aiResult instanceof ReadableStream) {
          imgBytes = await new Response(aiResult).arrayBuffer();
        } else {
          imgBytes = aiResult;
        }

        return new Response(imgBytes, {
          headers: {
            "Content-Type": "image/jpeg",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "no-store"
          }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" }
        });
      }
    }

    // 2. Endpoint TTS: Otomatis ElevenLabs jika tersedia, cadangan Google TTS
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

    // 3. Endpoint Generate Naskah, Mood Otomatis, & Image Prompt Detail per Adegan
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
        const style = body.style || "Anime 2D Cinematic Illustration";

        const extraInstruction = customPrompt
          ? `\n- Arahan / Adegan Tambahan dari Pengguna (WAJIB IKUTI): ${customPrompt}`
          : `\n- Arahan Tambahan: Kosong (buat seluruh alur, suasana, dan ilustrasi otomatis dari judul)`;

        const promptText = `Buatkan rancangan video animasi bergaya "${style}" berdurasi ${totalSeconds} detik (${sceneCount} adegan):
- Judul/Ide: ${body.title || "-"}${extraInstruction}

ATURAN WAJIB:
1. Deteksi "mood" suasana utama cerita secara otomatis dari judul & arahan:
   "horror" | "fight" | "story" | "mystery" | "happy" | "sad" | "epic"
2. Untuk SETIAP adegan, tulis "image_prompt" dalam Bahasa Inggris yang SANGAT DETAIL dan SPESIFIK menggambarkan kejadian di adegan itu (lokasi, waktu, cuaca, pencahayaan, objek, ekspresi, dan aksi karakter).
   - Jika horor: tampilkan rumah tua angker, kabut tebal, bayangan menyeramkan, cahaya rembulan pucat, dll.
   - Jika pasar / desa: tampilkan lapak buah, keramaian pasar, rumah kayu, jalanan ramai, dll.
   - Jika pertarungan: tampilkan duel epik, ledakan energi, pose dinamis, arena hancur, dll.
   - Gaya visual wajib mengikuti "${style}".
   - Setiap adegan HARUS memiliki sudut kamera / latar berbeda agar tidak monoton.
3. Pilih "camera" tiap adegan secara bergantian: "zoom_in" | "zoom_out" | "pan_left" | "pan_right"
4. Pilih "effect" atmosfer tiap adegan sesuai suasana: "none" | "fog" | "sparks" | "rain" | "glow" | "flicker"

Balas HANYA dalam format JSON valid tanpa markdown/backticks:
{
  "title": "Judul Video",
  "mood": "story",
  "scenes": [
    {
      "number": 1,
      "camera": "zoom_in",
      "effect": "glow",
      "headline": "JUDUL SINGKAT 2-4 KATA",
      "narration_id": "Narasi Bahasa Indonesia santai dan mengalir (MAKSIMAL 10-12 kata per adegan)",
      "subtitle_en": "Short English subtitle matching the narration",
      "image_prompt": "Detailed English visual prompt describing the exact scene, environment, characters, lighting, and ${style} art style"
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

    // 4. Halaman Utama PECI AI STUDIO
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
    <p class="sub">Ilustrasi AI Otomatis (FLUX) • Suasana Dinamis • Suara ElevenLabs</p>

    <div class="card">
      <label for="title">Judul / Ide Video (Wajib)</label>
      <input id="title" type="text" placeholder="Contoh: Misteri Rumah Tua Tengah Malam / Abu Nawas di Pasar / Naruto vs Sasuke" />

      <label for="customPrompt">Prompt Adegan Tambahan (Opsional)</label>
      <textarea id="customPrompt" placeholder="Kosongkan agar seluruh adegan & ilustrasi mengikuti cerita otomatis. Isi jika ingin adegan khusus."></textarea>
      <div class="hint">Tidak wajib diisi — kosongkan saja untuk mode otomatis 1 klik.</div>

      <div class="grid-2" style="margin-top:12px;">
        <div>
          <label for="style">Gaya Animasi / Ilustrasi</label>
          <select id="style">
            <option value="Anime 2D Cinematic Illustration" selected>Anime 2D / Chibi</option>
            <option value="3D Pixar Cartoon Animation">Animasi 3D Kartun</option>
            <option value="Dark Gothic Horror Illustration">Horor / Misteri Gelap</option>
            <option value="Stickman Dynamic Action Illustration">Stickman Pertarungan</option>
            <option value="Cyberpunk Neon Glow Illustration">Cyberpunk / Neon Glow</option>
          </select>
        </div>
        <div>
          <label for="format">Format / Rasio</label>
          <select id="format">
            <option value="9:16">9:16 Shorts (Vertikal)</option>
            <option value="16:9">16:9 Landscape (Horizontal)</option>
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
      <label>HASIL VIDEO (ILUSTRASI AI + SUARA SINKRON)</label>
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

    function loadImage(blob) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(blob);
        img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
        img.onerror = err => { URL.revokeObjectURL(url); reject(err); };
        img.src = url;
      });
    }

    function drawFallbackBg(ctx, w, h, mood) {
      let colors = ["#0f172a", "#1e3a8a", "#020617"];
      if (mood === "horror" || mood === "mystery") colors = ["#09090b", "#2e1065", "#000000"];
      else if (mood === "fight" || mood === "epic") colors = ["#450a0a", "#7f1d1d", "#0f172a"];
      else if (mood === "happy") colors = ["#064e3b", "#047857", "#0f172a"];
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, colors[0]);
      grad.addColorStop(0.5, colors[1]);
      grad.addColorStop(1, colors[2]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    function drawAtmosphere(ctx, w, h, effect, mood, p, t) {
      const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.28, w / 2, h / 2, Math.max(w, h) * 0.72);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, (mood === "horror" || mood === "mystery") ? "rgba(0,0,0,0.72)" : "rgba(0,0,0,0.4)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);

      if (effect === "fog" || mood === "horror") {
        ctx.fillStyle = "rgba(203, 213, 225, 0.12)";
        for (let f = 0; f < 3; f++) {
          const fx = ((t * 28 * (f + 1) + f * 190) % (w + 300)) - 150;
          const fy = h * (0.62 + f * 0.1);
          ctx.beginPath(); ctx.ellipse(fx, fy, 200, 65, 0, 0, Math.PI * 2); ctx.fill();
        }
      }

      if (effect === "rain") {
        ctx.strokeStyle = "rgba(186, 230, 253, 0.35)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let r = 0; r < 40; r++) {
          const rx = (r * 73 + t * 120) % w;
          const ry = (r * 97 + t * 520) % h;
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 6, ry + 24);
        }
        ctx.stroke();
      } else if (effect === "sparks" || mood === "fight") {
        for (let k = 0; k < 14; k++) {
          const sx = (k * 89 + p * 180) % w;
          const sy = h - ((k * 71 + t * 160) % h);
          ctx.fillStyle = k % 2 === 0 ? "rgba(251, 191, 36, 0.75)" : "rgba(239, 68, 68, 0.75)";
          ctx.beginPath(); ctx.arc(sx, sy, 2.5 + (k % 3), 0, Math.PI * 2); ctx.fill();
        }
      } else if (effect === "glow" || mood === "story" || mood === "happy") {
        for (let k = 0; k < 10; k++) {
          const gx = (k * 97 + Math.sin(t + k) * 30 + w) % w;
          const gy = (k * 113 + Math.cos(t * 0.8 + k) * 25 + h) % h;
          ctx.fillStyle = "rgba(254, 240, 138, 0.45)";
          ctx.beginPath(); ctx.arc(gx, gy, 3 + Math.sin(t * 3 + k) * 1.5, 0, Math.PI * 2); ctx.fill();
        }
      }

      if (effect === "flicker" && Math.random() > 0.94) {
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.fillRect(0, 0, w, h);
      }

      const bg = ctx.createLinearGradient(0, h * 0.65, 0, h);
      bg.addColorStop(0, "rgba(0,0,0,0)");
      bg.addColorStop(1, "rgba(0,0,0,0.85)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, h * 0.65, w, h * 0.35);

      const tg = ctx.createLinearGradient(0, 0, 0, 180);
      tg.addColorStop(0, "rgba(0,0,0,0.75)");
      tg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = tg;
      ctx.fillRect(0, 0, w, 180);
    }

    function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
      const words = (text || "").split(" ");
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
      const format = document.getElementById("format").value;
      const isVertical = format === "9:16";
      canvas.width = isVertical ? 540 : 960;
      canvas.height = isVertical ? 960 : 540;

      btnAuto.disabled = true;
      btnAuto.textContent = "⏳ Sedang membuat video...";
      statusBox.textContent = "1/4 Merancang cerita & prompt ilustrasi tiap adegan...";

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

        const mood = data.mood || "story";
        const scenes = data.scenes || [];

        videoCard.style.display = "block";
        canvas.style.display = "block";

        // 2/4 Generate Ilustrasi AI Asli untuk setiap adegan
        const sceneImages = [];
        for (let i = 0; i < scenes.length; i++) {
          statusBox.textContent = "2/4 Membuat ilustrasi AI adegan " + (i + 1) + "/" + scenes.length + "...";
          try {
            const imgRes = await fetch("/api/image", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                prompt: scenes[i].image_prompt || (title + ", " + (scenes[i].headline || "")),
                format
              })
            });
            if (imgRes.ok) {
              sceneImages.push(await loadImage(await imgRes.blob()));
            } else {
              const errTxt = await imgRes.text();
              errBox.textContent = "Gambar adegan " + (i + 1) + " gagal: " + errTxt;
              sceneImages.push(null);
            }
          } catch (e) {
            errBox.textContent = "Gambar adegan " + (i + 1) + " error: " + e.message;
            sceneImages.push(null);
          }
        }

        // 3/4 Siapkan suara ElevenLabs
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const audioCtx = new AudioCtx();
        const dest = audioCtx.createMediaStreamDestination();
        const audioBuffers = [];

        for (let i = 0; i < scenes.length; i++) {
          statusBox.textContent = "3/4 Menyiapkan suara adegan " + (i + 1) + "/" + scenes.length + "...";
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
          statusBox.textContent = "✅ Selesai! Suasana otomatis: " + mood.toUpperCase();
          btnAuto.disabled = false;
          btnAuto.textContent = "✦ GENERATE & RENDER VIDEO SEKARANG";
        };

        recorder.start();
        const w = canvas.width;
        const h = canvas.height;

        // 4/4 Render dengan gerakan kamera sinematik + sinkronisasi suara 100%
        for (let i = 0; i < scenes.length; i++) {
          const s = scenes[i];
          const img = sceneImages[i];
          const buf = audioBuffers[i];
          const camera = s.camera || (i % 2 === 0 ? "zoom_in" : "pan_right");
          const effect = s.effect || (mood === "horror" ? "fog" : mood === "fight" ? "sparks" : "glow");

          const sceneDurationSec = buf ? Math.max(2.0, buf.duration + 0.25) : 4.5;
          const sceneDurationMs = sceneDurationSec * 1000;

          statusBox.textContent = "4/4 Merender adegan " + (i + 1) + "/" + scenes.length + " (" + mood + ")...";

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
              let scale = 1.08;
              let offsetX = 0;
              if (camera === "zoom_in") scale = 1.0 + p * 0.14;
              else if (camera === "zoom_out") scale = 1.14 - p * 0.14;
              else if (camera === "pan_left") offsetX = (0.5 - p) * 38;
              else if (camera === "pan_right") offsetX = (p - 0.5) * 38;

              if (mood === "fight" || effect === "flicker") {
                offsetX += (Math.random() - 0.5) * (mood === "fight" ? 4 : 2);
              }

              if (img) {
                const dw = w * scale;
                const dh = h * scale;
                const dx = (w - dw) / 2 + offsetX;
                const dy = (h - dh) / 2;
                ctx.drawImage(img, dx, dy, dw, dh);
              } else {
                drawFallbackBg(ctx, w, h, mood);
              }
              ctx.restore();

              drawAtmosphere(ctx, w, h, effect, mood, p, t);

              ctx.font = "900 30px sans-serif";
              ctx.textAlign = "center";
              ctx.fillStyle = mood === "horror" ? "#fca5a5" : "#f5d27a";
              ctx.strokeStyle = "rgba(0,0,0,0.95)";
              ctx.lineWidth = 6;
              drawWrappedText(ctx, (s.headline || "").toUpperCase(), w / 2, 92, w - 50, 36);

              ctx.font = "bold 22px sans-serif";
              ctx.fillStyle = "#ffffff";
              ctx.strokeStyle = "rgba(0,0,0,0.95)";
              ctx.lineWidth = 6;
              drawWrappedText(ctx, s.narration_id || "", w / 2, h - 108, w - 50, 29);

              ctx.font = "italic 16px sans-serif";
              ctx.fillStyle = "#e2e8f0";
              ctx.lineWidth = 4;
              drawWrappedText(ctx, s.subtitle_en || "", w / 2, h - 54, w - 50, 22);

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
