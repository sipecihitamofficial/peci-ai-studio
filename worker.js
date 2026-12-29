export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Endpoint Proxy TTS Gratis (Bahasa Indonesia) agar bisa direkam ke dalam video .webm
    if (url.pathname === "/api/tts") {
      try {
        const text = (url.searchParams.get("text") || "").trim().slice(0, 200);
        if (!text) return new Response("Text kosong", { status: 400 });

        const ttsUrl =
          "https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=id&q=" +
          encodeURIComponent(text);

        const ttsRes = await fetch(ttsUrl, {
          headers: {
            "User-Agent": "Mozilla/5.0"
          }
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

    // 2. Endpoint API untuk generate cerita & adegan (JSON terstruktur)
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

        const promptText = `Buatkan rancangan video AI bergaya motion graphics / storytelling berdurasi ${totalSeconds} detik (${sceneCount} adegan x ${secPerScene} detik per adegan):
- Judul/Ide: ${body.title || "-"}
- Karakter Utama (WAJIB konsisten di tiap visual_prompt): ${body.character || "a cheerful 10-year-old Indonesian boy wearing a black peci cap, crisp white koko shirt, and gold-patterned sarung"}
- Tema / Template: ${body.theme || "Edukasi & Hikmah"}
- Gaya Visual: ${body.style || "3D Cartoon Pixar style"}
- Format/Rasio: ${body.format || "9:16 Shorts"}
- Catatan Tambahan: ${body.notes || "-"}

Balas HANYA dalam format JSON valid tanpa markdown/backticks, dengan struktur persis seperti ini:
{
  "title": "Judul Video",
  "scenes": [
    {
      "number": 1,
      "headline": "JUDUL SINGKAT 2-4 KATA UNTUK LAYAR",
      "narration_id": "Dialog atau narasi voiceover Bahasa Indonesia singkat MAKSIMAL 10-12 KATA agar pas selesai diucapkan dalam 5 detik",
      "subtitle_en": "Short English subtitle matching the narration",
      "visual_prompt": "Detailed English prompt including the exact main character description, vibrant cinematic lighting, vertical 9:16, no text in image"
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

    // 3. Halaman Utama PECI AI STUDIO (Auto Audio di Dalam Video .webm)
    const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PECI AI STUDIO - Auto Audio</title>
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
    textarea { min-height: 64px; resize: vertical; }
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
    details { margin-top: 12px; font-size: 12px; color: #9ca3af; }
    summary { cursor: pointer; font-weight: 600; color: #f0c05a; }
  </style>
</head>
<body>
  <div class="container">
    <h1>✦ PECI AI STUDIO</h1>
    <p class="sub">Paket Lengkap • Suara Otomatis Menyatu di Dalam Video</p>

    <div class="card">
      <label for="title">Judul / Ide Video</label>
      <input id="title" type="text" placeholder="Contoh: Kisah Abu Nawas dan Kendi Ajaib" />

      <div class="grid-2">
        <div>
          <label for="characterPreset">Karakter / Preset</label>
          <select id="characterPreset">
            <option value="Si Peci Hitam (boy wearing black peci cap, crisp white koko shirt, gold-patterned sarung)">Si Peci Hitam (Utama)</option>
            <option value="Abu Nawas (friendly middle-eastern man with light beard, green turban, traditional robe)">Abu Nawas</option>
            <option value="Cute brown bear in a green vest and orange cat in a red scarf">Fabel (Beruang & Kucing)</option>
            <option value="Islamic storybook characters, no visible face of Prophets, glowing golden-white light silhouette">Kisah Islami / Sejarah</option>
            <option value="custom">Bebas / Ketik Sendiri</option>
          </select>
        </div>
        <div>
          <label for="theme">Tema / Template</label>
          <select id="theme">
            <option value="Edukasi & Hikmah">Edukasi & Hikmah</option>
            <option value="Petualangan Seru">Petualangan Seru</option>
            <option value="Komedi / Lucu">Komedi / Lucu</option>
            <option value="Intro / Penutup CTA YouTube">Intro / Penutup CTA</option>
          </select>
        </div>
      </div>

      <div id="customCharWrap" style="display:none;">
        <label for="customChar">Deskripsi Karakter Custom</label>
        <input id="customChar" type="text" placeholder="Contoh: Anak perempuan berhijab biru..." />
      </div>

      <div class="grid-2">
        <div>
          <label for="style">Gaya Visual</label>
          <select id="style">
            <option value="3D Cartoon Pixar style">3D Cartoon (Pixar)</option>
            <option value="2D Storybook Animation">2D Storybook</option>
            <option value="Realistis Sinematik">Realistis Sinematik</option>
            <option value="Anime Modern">Anime Modern</option>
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

      <label for="duration">Durasi Video (5 Detik – 1 Menit)</label>
      <select id="duration">
        <option value="5">5 detik (1 adegan x 5 detik)</option>
        <option value="10">10 detik (2 adegan x 5 detik)</option>
        <option value="15">15 detik (3 adegan x 5 detik)</option>
        <option value="20">20 detik (4 adegan x 5 detik)</option>
        <option value="30" selected>30 detik (6 adegan x 5 detik)</option>
        <option value="45">45 detik (9 adegan x 5 detik)</option>
        <option value="60">60 detik / 1 Menit (12 adegan x 5 detik)</option>
      </select>

      <label for="notes">Catatan Tambahan (Opsional)</label>
      <textarea id="notes" placeholder="Contoh: Buat dialog ceria..."></textarea>

      <details>
        <summary>🔑 API Key Pengguna (Opsional)</summary>
        <input id="userApiKey" type="password" placeholder="Kosongkan jika memakai server bawaan" style="margin-top:8px;" />
      </details>

      <button class="primary" id="btnGen">✦ GENERATE PAKET VIDEO</button>
      <div class="error" id="errBox"></div>
      <div class="status" id="statusBox"></div>
    </div>

    <div class="card" id="videoCard" style="display:none;">
      <label>PRATINJAU & UNDUH VIDEO (SUDAH ADA SUARA)</label>
      <canvas id="canvas" width="540" height="960" style="display:none;"></canvas>
      <video id="previewVideo" controls playsinline style="display:none;"></video>
      <button class="secondary" id="btnRender">🎬 Buat & Render Video (Otomatis Ada Suara)</button>
      <div class="status" id="renderStatus"></div>
      <a id="dlLink" class="dl-btn" style="display:none;" download="peci-ai-studio-video-bersuara.webm">⬇ Unduh Video Bersuara (.webm)</a>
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
    const charPreset = document.getElementById("characterPreset");
    const customCharWrap = document.getElementById("customCharWrap");

    let currentScenes = [];
    let currentSecPerScene = 5;

    charPreset.addEventListener("change", () => {
      customCharWrap.style.display = charPreset.value === "custom" ? "block" : "none";
    });

    function getImageUrl(prompt, isVertical) {
      const w = isVertical ? 540 : 960;
      const h = isVertical ? 960 : 540;
      return "https://image.pollinations.ai/prompt/" + encodeURIComponent(prompt) + "?width=" + w + "&height=" + h + "&nologo=true&seed=" + Math.floor(Math.random() * 9999);
    }

    function copyPrompt(idx) {
      navigator.clipboard.writeText(currentScenes[idx]?.visual_prompt || "");
      alert("Prompt Adegan " + (idx + 1) + " disalin!");
    }

    btnGen.addEventListener("click", async () => {
      errBox.textContent = "";
      statusBox.textContent = "";
      dlLink.style.display = "none";
      previewVideo.style.display = "none";
      const title = document.getElementById("title").value.trim();
      if (!title) return (errBox.textContent = "Silakan isi Judul / Ide Video terlebih dahulu.");

      const selectedChar = charPreset.value === "custom"
        ? (document.getElementById("customChar").value.trim() || "Main character")
        : charPreset.value;

      const isVertical = document.getElementById("format").value.includes("9:16");
      canvas.width = isVertical ? 540 : 960;
      canvas.height = isVertical ? 960 : 540;

      btnGen.disabled = true;
      btnGen.textContent = "⏳ Sedang merancang...";
      statusBox.textContent = "Merancang naskah & dialog dengan Gemini...";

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
              <button class="mini" onclick="copyPrompt(\${idx})">Salin Prompt</button>
            </div>
            <img src="\${s.imgUrl}" alt="Adegan \${s.number}" crossorigin="anonymous" />
          \`;
          scenesList.appendChild(div);
        });

        scenesCard.style.display = "block";
        videoCard.style.display = "block";
        statusBox.textContent = "Selesai! Tunggu gambar muncul, lalu ketuk 'Buat & Render Video (Otomatis Ada Suara)'.";
      } catch (e) {
        errBox.textContent = "Terjadi kesalahan: " + e.message;
        statusBox.textContent = "";
      } finally {
        btnGen.disabled = false;
        btnGen.textContent = "✦ GENERATE PAKET VIDEO";
      }
    });

    function loadImage(src) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = reject;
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

    btnRender.addEventListener("click", async () => {
      if (!currentScenes.length) return;
      btnRender.disabled = true;
      dlLink.style.display = "none";
      canvas.style.display = "block";
      previewVideo.style.display = "none";
      renderStatus.textContent = "Menyiapkan gambar & suara narasi otomatis...";

      try {
        // Siapkan AudioContext untuk menggabungkan suara langsung ke dalam video
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const audioCtx = new AudioCtx();
        const dest = audioCtx.createMediaStreamDestination();

        const loadedImgs = [];
        const audioBuffers = [];

        for (let i = 0; i < currentScenes.length; i++) {
          renderStatus.textContent = "Memuat gambar & suara adegan " + (i + 1) + "/" + currentScenes.length + "...";
          loadedImgs.push(await loadImage(currentScenes[i].imgUrl));

          // Ambil file suara .mp3 dari endpoint /api/tts di Worker sendiri
          const ttsRes = await fetch("/api/tts?text=" + encodeURIComponent(currentScenes[i].narration_id || ""));
          if (ttsRes.ok) {
            const arrBuf = await ttsRes.arrayBuffer();
            audioBuffers.push(await audioCtx.decodeAudioData(arrBuf));
          } else {
            audioBuffers.push(null);
          }
        }

        // Gabungkan stream gambar (canvas) + stream suara (audioCtx)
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
          renderStatus.textContent = "Video bersuara selesai dirender! Siap diputar & diunduh.";
          btnRender.disabled = false;
        };

        recorder.start();
        const fps = 30;

        for (let i = 0; i < loadedImgs.length; i++) {
          const img = loadedImgs[i];
          const buf = audioBuffers[i];
          const sub = currentScenes[i].subtitle_en || "";
          const headline = currentScenes[i].headline || "";

          // Durasi adegan mengikuti panjang suara (minimal 5 detik)
          const sceneDuration = Math.max(currentSecPerScene, buf ? buf.duration + 0.3 : currentSecPerScene);
          const framesPerScene = Math.ceil(fps * sceneDuration);

          renderStatus.textContent = "Merender video & suara adegan " + (i + 1) + "/" + loadedImgs.length + "... (jangan tutup layar)";

          // Putar suara ke dalam stream rekaman sekaligus speaker HP
          if (buf) {
            const src = audioCtx.createBufferSource();
            src.buffer = buf;
            src.connect(dest);
            src.connect(audioCtx.destination);
            src.start(0);
          }

          for (let f = 0; f < framesPerScene; f++) {
            const p = f / framesPerScene;
            const scale = 1.0 + p * 0.12;
            const w = canvas.width * scale;
            const h = canvas.height * scale;
            const x = (canvas.width - w) / 2;
            const y = (canvas.height - h) / 2;

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, x, y, w, h);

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

            ctx.font = "bold 23px sans-serif";
            ctx.textAlign = "center";
            ctx.lineWidth = 5;
            ctx.strokeStyle = "rgba(0,0,0,0.88)";
            ctx.fillStyle = "#ffffff";
            drawWrappedText(ctx, sub, canvas.width / 2, canvas.height - 85, canvas.width - 56, 30);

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
