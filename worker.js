export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Endpoint API untuk generate cerita & adegan (JSON terstruktur)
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

        // Batasi total durasi minimal 5 detik dan maksimal 30 detik (1 adegan = 5 detik)
        const totalSeconds = Math.min(Math.max(Number(body.duration) || 15, 5), 30);
        const secPerScene = 5;
        const sceneCount = Math.ceil(totalSeconds / secPerScene);

        const promptText = `Buatkan rancangan cerita video AI berdurasi ${totalSeconds} detik (${sceneCount} adegan x ${secPerScene} detik per adegan):
- Judul/Ide: ${body.title || "-"}
- Gaya Visual: ${body.style || "3D Cartoon Pixar style"}
- Format/Rasio: ${body.format || "9:16 Shorts"}
- Catatan Tambahan: ${body.notes || "-"}

Balas HANYA dalam format JSON valid tanpa markdown/backticks, dengan struktur persis seperti ini:
{
  "title": "Judul Video",
  "scenes": [
    {
      "number": 1,
      "narration_id": "Narasi voiceover Bahasa Indonesia singkat dan menarik (gaya Si Peci Hitam)",
      "subtitle_en": "Short English subtitle matching the narration",
      "visual_prompt": "Detailed English prompt for 3D Pixar-style cartoon image/video generation, vertical 9:16, vibrant cinematic lighting, no text in image"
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

    // Halaman utama website PECI AI STUDIO (5 - 30 Detik)
    const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PECI AI STUDIO - Video Generator</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #0f1219;
      color: #f3f4f6;
      padding: 16px;
    }
    .container { max-width: 640px; margin: 0 auto; }
    h1 { text-align: center; color: #f0c05a; margin-bottom: 4px; font-size: 24px; }
    p.sub { text-align: center; color: #9ca3af; font-size: 13px; margin-top: 0; margin-bottom: 20px; }
    .card {
      background: #1a1f2c;
      border: 1px solid #2d3446;
      border-radius: 14px;
      padding: 16px;
      margin-bottom: 16px;
    }
    label { display: block; font-size: 13px; font-weight: 600; color: #f0c05a; margin-bottom: 6px; margin-top: 12px; }
    label:first-child { margin-top: 0; }
    input, select, textarea {
      width: 100%;
      padding: 10px 12px;
      border-radius: 8px;
      border: 1px solid #374151;
      background: #0f1219;
      color: #fff;
      font-size: 14px;
    }
    textarea { min-height: 70px; resize: vertical; }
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
      margin-top: 14px;
    }
    button.primary:disabled { opacity: 0.6; }
    button.secondary {
      width: 100%;
      padding: 12px;
      border-radius: 10px;
      border: 1px solid #f0c05a;
      background: #252b3b;
      color: #f0c05a;
      font-weight: 700;
      font-size: 14px;
      cursor: pointer;
      margin-top: 10px;
    }
    button.mini {
      padding: 7px 12px;
      border-radius: 6px;
      border: 1px solid #374151;
      background: #252b3b;
      color: #f0c05a;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      margin-top: 8px;
    }
    .error { color: #f87171; font-size: 13px; margin-top: 10px; white-space: pre-wrap; }
    .status { color: #60a5fa; font-size: 13px; margin-top: 10px; text-align: center; }
    .scene-card {
      background: #0f1219;
      border: 1px solid #374151;
      border-radius: 10px;
      padding: 12px;
      margin-top: 12px;
    }
    .scene-card h3 { margin: 0 0 8px 0; color: #f0c05a; font-size: 14px; }
    .scene-card p { margin: 4px 0; font-size: 13px; line-height: 1.4; }
    .scene-card img { width: 100%; border-radius: 8px; margin-top: 8px; display: block; background: #111; }
    canvas, video { width: 100%; border-radius: 10px; background: #000; margin-top: 10px; display: block; }
    a.dl-btn {
      display: block;
      text-align: center;
      padding: 12px;
      border-radius: 10px;
      background: #10b981;
      color: #fff;
      font-weight: 700;
      text-decoration: none;
      margin-top: 10px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>✦ PECI AI STUDIO</h1>
    <p class="sub">Generator Video Gratis (Pilihan 5 – 30 Detik)</p>

    <div class="card">
      <label for="title">Judul / Ide Video</label>
      <input id="title" type="text" placeholder="Contoh: Kisah Abu Nawas dan Tamu Rewel" />

      <label for="style">Gaya Visual</label>
      <select id="style">
        <option value="3D Cartoon Pixar style">3D Cartoon (Pixar Style)</option>
        <option value="2D Storybook Animation">2D Storybook Animation</option>
        <option value="Realistis Sinematik">Realistis Sinematik</option>
      </select>

      <label for="format">Format Video</label>
      <select id="format">
        <option value="9:16 Shorts">9:16 Shorts (Vertikal)</option>
        <option value="16:9 Landscape">16:9 Video Panjang (Horizontal)</option>
      </select>

      <label for="duration">Pilihan Durasi (Minimal 5 Detik – Maks. 30 Detik)</label>
      <select id="duration">
        <option value="5">5 detik (1 adegan x 5 detik)</option>
        <option value="10">10 detik (2 adegan x 5 detik)</option>
        <option value="15" selected>15 detik (3 adegan x 5 detik)</option>
        <option value="20">20 detik (4 adegan x 5 detik)</option>
        <option value="25">25 detik (5 adegan x 5 detik)</option>
        <option value="30">30 detik (6 adegan x 5 detik)</option>
      </select>

      <label for="notes">Catatan Tambahan (Opsional)</label>
      <textarea id="notes" placeholder="Contoh: Narator Si Peci Hitam, akhiri dengan pesan hikmah..."></textarea>

      <button class="primary" id="btnGen">✦ GENERATE CERITA & ADEGAN</button>
      <div class="error" id="errBox"></div>
      <div class="status" id="statusBox"></div>
    </div>

    <div class="card" id="videoCard" style="display:none;">
      <label>PRATINJAU & UNDUH VIDEO</label>
      <canvas id="canvas" width="540" height="960" style="display:none;"></canvas>
      <video id="previewVideo" controls playsinline style="display:none;"></video>
      <button class="secondary" id="btnRender">🎬 Buat & Render Video</button>
      <div class="status" id="renderStatus"></div>
      <a id="dlLink" class="dl-btn" style="display:none;" download="peci-ai-studio-video.webm">⬇ Unduh Video (.webm)</a>
    </div>

    <div class="card" id="scenesCard" style="display:none;">
      <label>HASIL ADEGAN, NARASI & PROMPT</label>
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
      return "https://image.pollinations.ai/prompt/" + encodeURIComponent(prompt) + "?width=" + w + "&height=" + h + "&nologo=true&seed=" + Math.floor(Math.random() * 9999);
    }

    function copyPrompt(idx) {
      const text = currentScenes[idx]?.visual_prompt || "";
      navigator.clipboard.writeText(text);
      alert("Prompt Adegan " + (idx + 1) + " berhasil disalin!");
    }

    btnGen.addEventListener("click", async () => {
      errBox.textContent = "";
      statusBox.textContent = "";
      dlLink.style.display = "none";
      previewVideo.style.display = "none";
      const title = document.getElementById("title").value.trim();
      if (!title) {
        errBox.textContent = "Silakan isi Judul / Ide Video terlebih dahulu.";
        return;
      }

      const isVertical = document.getElementById("format").value.includes("9:16");
      canvas.width = isVertical ? 540 : 960;
      canvas.height = isVertical ? 960 : 540;

      btnGen.disabled = true;
      btnGen.textContent = "⏳ Sedang merancang...";
      statusBox.textContent = "Membuat naskah & prompt dengan Gemini...";

      try {
        const res = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            style: document.getElementById("style").value,
            format: document.getElementById("format").value,
            duration: document.getElementById("duration").value,
            notes: document.getElementById("notes").value.trim()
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
            <h3>Adegan \${s.number} (\${currentSecPerScene} detik)</h3>
            <p><strong>Narasi ID:</strong> \${s.narration_id}</p>
            <p><strong>Subtitle EN:</strong> \${s.subtitle_en}</p>
            <button class="mini" onclick="copyPrompt(\${idx})">Salin Prompt Adegan \${s.number}</button>
            <img src="\${s.imgUrl}" alt="Adegan \${s.number}" crossorigin="anonymous" />
          \`;
          scenesList.appendChild(div);
        });

        scenesCard.style.display = "block";
        videoCard.style.display = "block";
        statusBox.textContent = "Selesai! Tunggu gambar muncul di bawah, lalu ketuk 'Buat & Render Video'.";
      } catch (e) {
        errBox.textContent = "Terjadi kesalahan: " + e.message;
        statusBox.textContent = "";
      } finally {
        btnGen.disabled = false;
        btnGen.textContent = "✦ GENERATE CERITA & ADEGAN";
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
      renderStatus.textContent = "Memuat gambar adegan...";

      try {
        const loadedImgs = [];
        for (let i = 0; i < currentScenes.length; i++) {
          renderStatus.textContent = "Memuat gambar adegan " + (i + 1) + "/" + currentScenes.length + "...";
          loadedImgs.push(await loadImage(currentScenes[i].imgUrl));
        }

        const stream = canvas.captureStream(30);
        const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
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
          renderStatus.textContent = "Video " + (currentScenes.length * currentSecPerScene) + " detik selesai! Siap diputar & diunduh.";
          btnRender.disabled = false;
        };

        recorder.start();
        const fps = 30;
        const framesPerScene = fps * currentSecPerScene;

        for (let i = 0; i < loadedImgs.length; i++) {
          const img = loadedImgs[i];
          const sub = currentScenes[i].subtitle_en || "";
          renderStatus.textContent = "Merender video adegan " + (i + 1) + "/" + loadedImgs.length + "... (jangan tutup layar)";

          for (let f = 0; f < framesPerScene; f++) {
            const progress = f / framesPerScene;
            const scale = 1.0 + progress * 0.12;
            const w = canvas.width * scale;
            const h = canvas.height * scale;
            const x = (canvas.width - w) / 2;
            const y = (canvas.height - h) / 2;

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, x, y, w, h);

            ctx.font = "bold 24px sans-serif";
            ctx.textAlign = "center";
            ctx.lineWidth = 5;
            ctx.strokeStyle = "rgba(0,0,0,0.85)";
            ctx.fillStyle = "#ffffff";
            drawWrappedText(ctx, sub, canvas.width / 2, canvas.height - 90, canvas.width - 60, 32);

            await new Promise(r => setTimeout(r, 1000 / fps));
          }
        }

        recorder.stop();
      } catch (e) {
        renderStatus.textContent = "Gagal merender: pastikan semua gambar adegan sudah termuat sempurna. (" + e.message + ")";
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
