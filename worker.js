export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Endpoint API untuk generate cerita & prompt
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

        const promptText = `Buatkan rancangan cerita, narasi voiceover Bahasa Indonesia, subtitle bahasa Inggris, urutan adegan, dan prompt visual untuk video AI berikut:
- Judul/Ide: ${body.title || "-"}
- Gaya Visual: ${body.style || "3D Cartoon"}
- Format/Rasio: ${body.format || "9:16 Shorts"}
- Durasi/Jumlah Adegan: ${body.duration || "60 detik"}
- Catatan Tambahan: ${body.notes || "-"}

Susun secara rapi dan siap pakai untuk produksi video. Untuk setiap adegan, WAJIB sertakan:
1. Narasi voiceover Bahasa Indonesia (gaya pencerita Si Peci Hitam).
2. Subtitle bahasa Inggris yang sinkron dengan narasi.
3. Prompt visual berbahasa Inggris.`;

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

        const resultText =
          data?.candidates?.[0]?.content?.parts?.[0]?.text || "Tidak ada hasil dari AI.";

        return new Response(JSON.stringify({ result: resultText }), {
          headers: { "Content-Type": "application/json" }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" }
        });
      }
    }

    // Halaman utama website PECI AI STUDIO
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
    textarea { min-height: 80px; resize: vertical; }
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
    .error { color: #f87171; font-size: 13px; margin-top: 10px; white-space: pre-wrap; }
    pre {
      background: #0f1219;
      border: 1px solid #374151;
      border-radius: 8px;
      padding: 12px;
      white-space: pre-wrap;
      word-wrap: break-word;
      font-size: 13px;
      line-height: 1.5;
      min-height: 120px;
      margin: 0;
    }
    .actions { display: flex; gap: 8px; margin-top: 10px; }
    .actions button {
      flex: 1;
      padding: 10px;
      border-radius: 8px;
      border: 1px solid #374151;
      background: #252b3b;
      color: #fff;
      font-weight: 600;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>✦ PECI AI STUDIO</h1>
    <p class="sub">Generator Cerita, Narasi, Subtitle & Prompt Video AI</p>

    <div class="card">
      <label for="title">Judul / Ide Video</label>
      <input id="title" type="text" placeholder="Contoh: Kisah Abu Nawas dan Kendi Ajaib" />

      <label for="style">Gaya Visual</label>
      <select id="style">
        <option value="3D Cartoon">3D Cartoon</option>
        <option value="2D Storybook Animation">2D Storybook Animation</option>
        <option value="Realistis Sinematik">Realistis Sinematik</option>
      </select>

      <label for="format">Format Video</label>
      <select id="format">
        <option value="9:16 Shorts">9:16 Shorts (Vertikal)</option>
        <option value="16:9 Landscape">16:9 Video Panjang (Horizontal)</option>
      </select>

      <label for="duration">Durasi / Target</label>
      <select id="duration">
        <option value="30 detik (3 klip x 10 detik)">30 detik (3 klip x 10 detik)</option>
        <option value="60 detik (6 klip x 10 detik)" selected>60 detik (6 klip x 10 detik)</option>
        <option value="3 menit">3 menit</option>
        <option value="10 menit">10 menit</option>
        <option value="30 menit">30 menit</option>
      </select>

      <label for="notes">Catatan Tambahan (Opsional)</label>
      <textarea id="notes" placeholder="Contoh: Narator Si Peci Hitam, akhiri dengan cliffhanger..."></textarea>

      <button class="primary" id="btnGen">✦ GENERATE</button>
      <div class="error" id="errBox"></div>
    </div>

    <div class="card">
      <label>HASIL GENERATE</label>
      <pre id="resultBox">Hasil rancangan video akan tampil di sini.</pre>
      <div class="actions">
        <button id="btnCopy">Salin hasil</button>
        <button id="btnDownload">Unduh TXT</button>
      </div>
    </div>
  </div>

  <script>
    const btnGen = document.getElementById("btnGen");
    const errBox = document.getElementById("errBox");
    const resultBox = document.getElementById("resultBox");

    btnGen.addEventListener("click", async () => {
      errBox.textContent = "";
      const title = document.getElementById("title").value.trim();
      if (!title) {
        errBox.textContent = "Silakan isi Judul / Ide Video terlebih dahulu.";
        return;
      }

      btnGen.disabled = true;
      btnGen.textContent = "⏳ Sedang merancang...";
      resultBox.textContent = "Mohon tunggu sebentar...";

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
        if (!res.ok) {
          errBox.textContent = "Terjadi kesalahan: " + (data.error || "Gagal generate.");
          resultBox.textContent = "Hasil rancangan video akan tampil di sini.";
        } else {
          resultBox.textContent = data.result;
        }
      } catch (e) {
        errBox.textContent = "Terjadi kesalahan jaringan: " + e.message;
        resultBox.textContent = "Hasil rancangan video akan tampil di sini.";
      } finally {
        btnGen.disabled = false;
        btnGen.textContent = "✦ GENERATE";
      }
    });

    document.getElementById("btnCopy").addEventListener("click", () => {
      navigator.clipboard.writeText(resultBox.textContent);
      alert("Hasil berhasil disalin!");
    });

    document.getElementById("btnDownload").addEventListener("click", () => {
      const blob = new Blob([resultBox.textContent], { type: "text/plain;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "peci-ai-studio-hasil.txt";
      a.click();
    });
  </script>
</body>
</html>`;

    return new Response(html, {
      headers: { "Content-Type": "text/html; charset=utf-8" }
    });
  }
};
