export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Endpoint Proxy TTS Gratis (Bahasa Indonesia) agar suara menyatu di dalam video .webm
    if (url.pathname === "/api/tts") {
      try {
        const text = (url.searchParams.get("text") || "").trim().slice(0, 200);
        if (!text) return new Response("Text kosong", { status: 400 });

        const ttsUrl =
          "https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=id&q=" +
          encodeURIComponent(text);

        const ttsRes = await fetch(ttsUrl, {
          headers: { "User-Agent": "Mozilla/5.0" }
        });

        if (!ttsRes.ok) {
          return new Response("Gagal mengambil audio TTS", { status: ttsRes.status });
        }

        const audioBuffer = await ttsRes.arrayBuffer();
        return new Response(audioBuffer, {
          headers: {
            "Content-Type": "audio/mpeg",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "public, max-age=86400"
          }
        });
      } catch (err) {
        return new Response(err.message, { status: 500 });
      }
    }

    // 2. Endpoint API Generate Cerita, Adegan & Prompt Otomatis
    if (url.pathname === "/api/generate" && request.method === "POST") {
      try {
        const body = await request.json();
        const apiKey = (body.userApiKey && body.userApiKey.trim()) || env.GEMINI_API_KEY;

        if (!apiKey) {
          return new Response(
            JSON.stringify({ error: "GEMINI_API_KEY belum terpasang di Cloudflare Worker." }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          );
        }

        const totalSeconds = Math.min(Math.max(Number(body.duration) || 30, 5), 60);
        const secPerScene = 5;
        const sceneCount = Math.ceil(totalSeconds / secPerScene);

        const charInstruction =
          body.character && body.character !== "auto"
            ? `Karakter Utama (WAJIB konsisten di setiap visual_prompt): ${body.character}`
            : `Karakter Utama: OTOMATIS sesuaikan dengan Judul/Ide video ("${body.title}"). JANGAN menambahkan karakter lain di luar judul.`;

        const promptText = `Buatkan rancangan video AI bergaya ${body.style || "3D Anime"} berdurasi ${totalSeconds} detik (${sceneCount} adegan x ${secPerScene} detik per adegan):
- Judul/Ide: ${body.title || "-"}
- ${charInstruction}
- Template / Tema: ${body.theme || "Edukasi & Hikmah"}
- Gaya Visual: ${body.style || "3D Anime"}
- Format/Rasio: ${body.format || "9:16 Shorts"}
- Catatan Tambahan: ${body.notes || "-"}

Balas HANYA dalam format JSON valid tanpa markdown/backticks, dengan struktur persis seperti ini:
{
  "title": "Judul Video",
  "scenes": [
    {
      "number": 1,
      "headline": "JUDUL SINGKAT 2-4 KATA",
      "narration_id": "Narasi atau dialog Bahasa Indonesia singkat MAKSIMAL 10-12 KATA agar pas 5 detik",
      "subtitle_en": "Short English subtitle matching the narration",
      "visual_prompt": "Detailed English visual prompt matching the exact scene action, characters from the title/instruction, style ${body.style || "3D Anime"}, cinematic lighting, no text in image"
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
          const msg = data?.error?.message || "Gagal memanggil Gemini API.";
          return new Response(JSON.stringify({ error: msg }), {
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

    // 3. Halaman Utama PECI AI STUDIO
    const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PECI AI STUDIO - All-in-One</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0d1117;
      color: #f3f4f6;
      padding: 16px;
    }
    .container { max-width: 680px; margin: 0 auto; }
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
      padding: 10px 12px;
      border-radius: 8px;
      border: 1px solid #374151;
      background: #0d1117;
      color: #fff;
      font-size: 14px;
    }
    textarea { min-height: 60px; resize: vertical; }
    button.primary {
      width: 100%;
      padding: 14px;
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
    button.secondary {
      width: 100%;
      padding: 12px;
      border-radius: 10px;
      border: 1px solid #f0c05a;
      background: #232a3a;
      color: #f0c05a;
      font-weight: 700;
      font-size: 14px;
      cursor: pointer;
      margin-top: 10px;
    }
    .btn-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    button.mini {
      padding: 7px 11px;
      border-radius: 6px;
      border: 1px solid #374151;
      background: #232a3a;
      color: #f0c05a;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .error { color: #f87171; font-size: 13px; margin-top: 10px; white-space: pre-wrap; }
    .status { color: #60a5fa; font-size: 13px; margin-top: 10px; text-align: center; }
    .scene-card {
      background: #0d1117;
      border: 1px solid #2a3142;
      border-radius: 10px;
      padding: 12px;
      margin-top: 12px;
    }
    .scene-card h3 { margin: 0 0 6px 0; color: #f0c05a; font-size: 14px; }
    .scene-card p { margin: 4px 0; font-size: 13px; line-height: 1.45; }
    .scene-card img { width: 100%; border-radius: 8px; margin-top: 8px; display: block; background: #111; }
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
      margin-top: 10px;
      font-size: 14px;
    }
    .hint { font-size: 11px; color: #9ca3af; margin-top: 4px; }
    details { margin-top: 12px; font-size: 12px; color: #9ca3af; }
    summary { cursor: pointer; font-weight: 600; color: #f0c05a; }
  </style>
</head>
<body>
  <div class="container">
    <h1>✦ PECI AI STUDIO</h1>
    <p class="sub">1 Ide → Adegan Otomatis • Multi Gaya Animasi • Suara Otomatis</p>

    <div class="card">
      <label for="title">Judul / Ide Video (Cukup Ketik Ini)</label>
      <input id="title" type="text" placeholder="Contoh: Madara Uchiha vs Isshiki Otsutsuki / Kisah Abu Nawas" />

      <label for="characterSearch">Cari / Pilih Karakter (Otomatis Sesuai Ide)</label>
      <input id="characterSearch" list="characterList" placeholder="Ketik nama karakter atau biarkan kosong untuk otomatis dari judul..." />
      <datalist id="characterList">
        <option value="Otomatis dari Judul (Rekomendasi)"></option>
        <option value="Si Peci Hitam (boy wearing black peci cap, crisp white koko shirt, gold-patterned sarung)"></option>
        <option value="Abu Nawas (friendly middle-eastern man with light beard, green turban, traditional robe)"></option>
        <option value="Madara Uchiha and Isshiki Otsutsuki (anime battle, dramatic chakra aura)"></option>
        <option value="Naruto Uzumaki and Sasuke Uchiha (anime style, glowing energy aura)"></option>
        <option value="Cute brown bear in a green vest and orange cat in a red scarf (3D animal fable)"></option>
        <option value="Stickman fighter (minimalist black stick figure with glowing energy effects)"></option>
        <option value="Islamic storybook characters, no visible face of Prophets, glowing golden-white silhouette"></option>
        <option value="Prajurit Nusantara / Pendekar Silat Indonesia"></option>
        <option value="Superhero Robot Futuristik"></option>
      </datalist>
      <div class="hint">Kosongkan kolom ini jika ingin karakter 100% mengikuti judul yang kamu ketik.</div>

      <div class="grid-2">
        <div>
          <label for="style">Gaya Animasi</label>
          <select id="style">
            <option value="3D Anime">3D Anime (Sinematik)</option>
            <option value="3D Cartoon Pixar style">3D Cartoon (Pixar)</option>
            <option value="2D Kartun">2D Kartun</option>
            <option value="2D Storybook Animation">2D Storybook</option>
            <option value="Stickman Animation">Stickman Animation</option>
            <option value="Anime Modern 2D">Anime Modern 2D</option>
            <option value="Komik / Manga Style">Komik / Manga</option>
            <option value="Realistis Sinematik">Realistis Sinematik</option>
          </select>
        </div>
        <div>
          <label for="theme">Template / Tema</label>
          <select id="theme">
            <option value="Pertarungan / Aksi Epik">Pertarungan / Aksi Epik</option>
            <option value="Edukasi & Hikmah">Edukasi & Hikmah</option>
            <option value="Petualangan Seru">Petualangan Seru</option>
            <option value="Komedi / Lucu">Komedi / Lucu</option>
            <option value="Misteri / Horor Ringan">Misteri / Tegang</option>
            <option value="Intro / Penutup CTA YouTube">Intro / Penutup CTA</option>
          </select>
        </div>
      </div>

      <div class="grid-2">
        <div>
          <label for="format">Format / Rasio</label>
          <select id="format">
            <option value="9:16 Shorts">9:16 Shorts (Vertikal)</option>
            <option value="16:9 Landscape">16:9 Landscape (Horizontal)</option>
          </select>
        </div>
        <div>
          <label for="duration">Durasi Video (5 Detik – 1 Menit)</label>
          <select id="duration">
            <option value="5">5 detik (1 adegan)</option>
            <option value="10">10 detik (2 adegan)</option>
            <option value="15">15 detik (3 adegan)</option>
            <option value="20">20 detik (4 adegan)</option>
            <option value="30" selected>30 detik (6 adegan)</option>
            <option value="45">45 detik (9 adegan)</option>
            <option value="60">60 detik / 1 Menit (12 adegan)</option>
          </select>
        </div>
      </div>

      <label for="notes">Catatan Tambahan (Opsional)</label>
      <textarea id="notes" placeholder="Contoh: Gaya narasi dramatis, akhiri dengan cliffhanger..."></textarea>

      <details>
        <summary>🔑 API Key Pengguna (Opsional)</summary>
        <input id="userApiKey" type="password" placeholder="Kosongkan jika memakai server bawaan" style="margin-top:8px;" />
      </details>

      <button class="primary" id="btnGen">✦ GENERATE PAKET VIDEO OTOMATIS</button>
      <div class="error" id="errBox"></div>
      <div class="status" id="statusBox"></div>
    </div>

    <div class="card" id="videoCard" style="display:none;">
      <label>PRATINJAU & UNDUH VIDEO (SUDAH ADA SUARA)</label>
      <canvas id="canvas" width="540" height="960" style="display:none;"></canvas>
      <video id="previewVideo" controls playsinline style="display:none;"></video>
      <button class="secondary" id="btnRender">🎬 Buat & Render Video (Otomatis Ada Suara)</button>
      <div class="status" id="renderStatus"></div>
      <a id="dlLink" class="dl-btn" style="display:none;" download="peci-ai-studio-video.webm">⬇ Unduh Video Bersuara (.webm)</a>
    </div>

    <div class="card" id="scenesCard" style="display:none;">
      <label>ADEGAN, DIALOG & PROMPT</label>
      <div id="scenesList"></div>
    </div>
  </div>

  <script>
    const btnGen = document.getElementById("btnGen");
    const errBox = document.getElementById("errBox");
    const statusBox = document.getElementById("statusBox");
    const scenesCard = document.getElementById("scenesCard");
    const scenesList = document.getElementById("scenesList");
    const videoCard = document.getElementById("videoCard");
    const btnRender = document.getElementById("btnRender");
    const renderStatus = document.getElementById("renderStatus");
    const canvas = document.getElementById("canvas");
    const ctx = canvas.getContext("2d");
    const previewVideo = document.getElementById("previewVideo");
    const dlLink = document.getElementById("dlLink");

    let currentScenes = [];
    let currentSecPerScene = 5;

    function getImageUrl(prompt, isVertical) {
      const w = isVertical ? 540 : 960;
      const h = isVertical ? 960 : 540;
      return "https://image.pollinations.ai/prompt/" + encodeURIComponent(prompt) + "?width=" + w + "&height=" + h + "&nologo=true&seed=" + Math.floor(Math.random() * 99999);
    }

    function copyPrompt(idx) {
      navigator.clipboard.writeText(currentScenes[idx]?.visual_prompt || "");
      alert("Prompt Adegan " + (idx + 1) + " disalin!");
    }

    function reloadImage(idx) {
      const isVertical = document.getElementById("format").value.includes("9:16");
      const newUrl = getImageUrl(currentScenes[idx].visual_prompt, isVertical);
      currentScenes[idx].imgUrl = newUrl;
      const imgEl = document.getElementById("img-scene-" + idx);
      if (imgEl) imgEl.src = newUrl;
    }

    btnGen.addEventListener("click", async () => {
      errBox.textContent = "";
      statusBox.textContent = "";
      dlLink.style.display = "none";
      previewVideo.style.display = "none";
      const title = document.getElementById("title").value.trim();
      if (!title) return (errBox.textContent = "Silakan isi Judul / Ide Video terlebih dahulu.");

      const charVal = document.getElementById("characterSearch").value.trim();
      const selectedChar = (!charVal || charVal.startsWith("Otomatis dari Judul")) ? "auto" : charVal;

      const isVertical = document.getElementById("format").value.includes("9:16");
      canvas.width = isVertical ? 540 : 960;
      canvas.height = isVertical ? 960 : 540;

      btnGen.disabled = true;
      btnGen.textContent = "⏳ Sedang merancang...";
      statusBox.textContent = "Merancang naskah, karakter & adegan otomatis...";

      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            character: selectedChar,
            theme: document.getElementById("theme").value,
            style: document.getElementById("style").value,
            format: document.getElementById("format").value,
            duration: document.getElementById("duration").value,
            notes: document.getElementById("notes").value.trim(),
            userApiKey: document.getElementById("userApiKey").value.trim()
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal generate.");

        currentSecPerScene = data.secPerScene || 5;
        currentScenes = data.scenes.map(s => ({
          ...s,
          imgUrl: getImageUrl(s.visual_prompt, isVertical)
        }));

        scenesList.innerHTML = "";
        currentScenes.forEach((s, idx) => {
          const div = document.createElement("div");
          div.className = "scene-card";
          div.innerHTML = \`
            <h3>Adegan \${s.number} — \${s.headline || ""}</h3>
            <p><strong>Dialog ID:</strong> \${s.narration_id}</p>
            <p><strong>Subtitle EN:</strong> \${s.subtitle_en}</p>
            <div class="btn-row">
              <button class="mini" onclick="reloadImage(\${idx})">🔄 Muat Ulang Gambar</button>
              <button class="mini" onclick="copyPrompt(\${idx})">Salin Prompt</button>
            </div>
            <img id="img-scene-\${idx}" src="\${s.imgUrl}" alt="Adegan \${s.number}" crossorigin="anonymous" />
          \`;
          scenesList.appendChild(div);
        });

        scenesCard.style.display = "block";
        videoCard.style.display = "block";
        statusBox.textContent = "Selesai! Langsung ketuk 'Buat & Render Video (Otomatis Ada Suara)'.";
      } catch (e) {
        errBox.textContent = "Terjadi kesalahan: " + e.message;
        statusBox.textContent = "";
      } finally {
        btnGen.disabled = false;
        btnGen.textContent = "✦ GENERATE PAKET VIDEO OTOMATIS";
      }
    });

    function loadImageSafe(src) {
      return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        const timer = setTimeout(() => resolve(null), 6000);
        img.onload = () => { clearTimeout(timer); resolve(img); };
        img.onerror = () => { clearTimeout(timer); resolve(null); };
        img.src = src;
      });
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
      const startY = y - (lines.length - 1) * lineHeight;
      lines.forEach((l, i) => {
        ctx.strokeText(l, x, startY + i * lineHeight);
        ctx.fillText(l, x, startY + i * lineHeight);
      });
    }

    function drawMotionBackground(ctx, w, h, sceneIdx, p) {
      const palettes = [
        ["#0f172a", "#3b0764", "#1e3a8a"],
        ["#1e1b4b", "#7f1d1d", "#0f172a"],
        ["#064e3b", "#0f172a", "#1e293b"],
        ["#451a03", "#0f172a", "#78350f"]
      ];
      const pal = palettes[sceneIdx % palettes.length];
      const grad = ctx.createLinearGradient(0, 0, w * (0.5 + p * 0.5), h);
      grad.addColorStop(0, pal[0]);
      grad.addColorStop(0.5, pal[1]);
      grad.addColorStop(1, pal[2]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Efek cahaya/partikel sinematik bergerak
      ctx.save();
      for (let k = 0; k < 6; k++) {
        const cx = ((w * 0.2 * k + p * 180) % w);
        const cy = ((h * 0.18 * (k + 1) + Math.sin(p * Math.PI * 2 + k) * 40) % h);
        const r = 45 + (k % 3) * 35;
        const rg = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
        rg.addColorStop(0, "rgba(245, 210, 122, 0.22)");
        rg.addColorStop(1, "rgba(245, 210, 122, 0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    btnRender.addEventListener("click", async () => {
      if (!currentScenes.length) return;
      btnRender.disabled = true;
      dlLink.style.display = "none";
      canvas.style.display = "block";
      previewVideo.style.display = "none";
      renderStatus.textContent = "Menyiapkan adegan & suara otomatis...";

      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const audioCtx = new AudioCtx();
        const dest = audioCtx.createMediaStreamDestination();

        const loadedImgs = [];
        const audioBuffers = [];

        for (let i = 0; i < currentScenes.length; i++) {
          renderStatus.textContent = "Memuat gambar & suara adegan " + (i + 1) + "/" + currentScenes.length + "...";
          loadedImgs.push(await loadImageSafe(currentScenes[i].imgUrl));

          const ttsRes = await fetch("/api/tts?text=" + encodeURIComponent(currentScenes[i].narration_id || ""));
          if (ttsRes.ok) {
            const arrBuf = await ttsRes.arrayBuffer();
            audioBuffers.push(await audioCtx.decodeAudioData(arrBuf));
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
          renderStatus.textContent = "Video bersuara selesai! Siap diputar & diunduh.";
          btnRender.disabled = false;
        };

        recorder.start();
        const fps = 30;

        for (let i = 0; i < loadedImgs.length; i++) {
          const img = loadedImgs[i];
          const buf = audioBuffers[i];
          const sub = currentScenes[i].subtitle_en || "";
          const headline = currentScenes[i].headline || "";
          const nar = currentScenes[i].narration_id || "";

          const sceneDuration = Math.max(currentSecPerScene, buf ? buf.duration + 0.3 : currentSecPerScene);
          const framesPerScene = Math.ceil(fps * sceneDuration);

          renderStatus.textContent = "Merender adegan " + (i + 1) + "/" + loadedImgs.length + "... (jangan tutup layar)";

          if (buf) {
            const src = audioCtx.createBufferSource();
            src.buffer = buf;
            src.connect(dest);
            src.connect(audioCtx.destination);
            src.start(0);
          }

          for (let f = 0; f < framesPerScene; f++) {
            const p = f / framesPerScene;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            if (img) {
              const scale = 1.0 + p * 0.12;
              const w = canvas.width * scale;
              const h = canvas.height * scale;
              ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
            } else {
              drawMotionBackground(ctx, canvas.width, canvas.height, i, p);
              // Tampilkan teks adegan di tengah saat mode motion graphics
              ctx.font = "bold 26px sans-serif";
              ctx.textAlign = "center";
              ctx.fillStyle = "#ffffff";
              ctx.strokeStyle = "rgba(0,0,0,0.6)";
              ctx.lineWidth = 4;
              drawWrappedText(ctx, nar, canvas.width / 2, canvas.height / 2 + 20, canvas.width - 70, 34);
            }

            const gradTop = ctx.createLinearGradient(0, 0, 0, 140);
            gradTop.addColorStop(0, "rgba(0,0,0,0.65)");
            gradTop.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = gradTop;
            ctx.fillRect(0, 0, canvas.width, 140);

            const alpha = Math.min(1, p * 5);
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.font = "bold 28px sans-serif";
            ctx.textAlign = "center";
            ctx.fillStyle = "#f5d27a";
            ctx.strokeStyle = "rgba(0,0,0,0.9)";
            ctx.lineWidth = 4;
            ctx.strokeText(headline, canvas.width / 2, 70 + (1 - alpha) * 16);
            ctx.fillText(headline, canvas.width / 2, 70 + (1 - alpha) * 16);
            ctx.restore();

            ctx.font = "bold 22px sans-serif";
            ctx.textAlign = "center";
            ctx.lineWidth = 5;
            ctx.strokeStyle = "rgba(0,0,0,0.88)";
            ctx.fillStyle = "#ffffff";
            drawWrappedText(ctx, sub, canvas.width / 2, canvas.height - 85, canvas.width - 56, 29);

            await new Promise(r => setTimeout(r, 1000 / fps));
          }
        }

        recorder.stop();
        audioCtx.close();
      } catch (e) {
        renderStatus.textContent = "Gagal merender: " + e.message;
        btnRender.disabled = false;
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
