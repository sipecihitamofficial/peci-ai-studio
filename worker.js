export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. Endpoint Ilustrasi AI per Adegan (Cloudflare Workers AI - FLUX-1-Schnell)
    if (url.pathname === "/api/image" && request.method === "POST") {
      try {
        const body = await request.json();
        const prompt = (body.prompt || "").trim().slice(0, 750);
        if (!prompt) return new Response("Prompt kosong", { status: 400 });

        if (!env.AI) {
          return new Response(JSON.stringify({ error: "AI binding belum aktif di Cloudflare." }), {
            status: 503,
            headers: { "Content-Type": "application/json" }
          });
        }

        const aiResult = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", {
          prompt: prompt + ", consistent cinematic lighting, rich atmosphere, no text, no watermark, no speech bubble"
        });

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

    // 2. SKILL BARU: Generator Thumbnail Otomatis (FLUX-1-Schnell)
    if (url.pathname === "/api/thumbnail" && request.method === "POST") {
      try {
        const body = await request.json();
        const title = (body.title || "").trim();
        const style = body.style || "3D Pixar Cartoon Animation";
        const usePeciChar = Boolean(body.usePeciChar);
        if (!title) return new Response("Judul kosong", { status: 400 });

        if (!env.AI) {
          return new Response(JSON.stringify({ error: "AI binding belum aktif di Cloudflare." }), {
            status: 503,
            headers: { "Content-Type": "application/json" }
          });
        }

        const lockedChar =
          "animated Indonesian boy named Si Peci Hitam, around 8-10 years old, fair rosy cheeks, big expressive dark brown eyes, wearing a black velvet peci cap, white long-sleeve koko shirt with black geometric embroidery along the collar and chest, black sarong with golden traditional patterns";

        const thumbPrompt = usePeciChar
          ? `Eye-catching YouTube thumbnail composition, ${style}, ${lockedChar}, reacting with expressive wonder to the theme: "${title}", vibrant cinematic lighting, high contrast, crisp focus, no text, no watermark`
          : `Eye-catching YouTube thumbnail composition, ${style}, dramatic visual scene representing: "${title}", vibrant cinematic lighting, high contrast, crisp focus, no text, no watermark`;

        const aiResult = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", {
          prompt: thumbPrompt.slice(0, 750)
        });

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

    // 3. SKILL BARU: Generator Judul & Hook Viral YouTube Shorts
    if (url.pathname === "/api/hooks" && request.method === "POST") {
      try {
        const body = await request.json();
        const apiKey = env.GEMINI_API_KEY;
        const title = (body.title || "").trim();
        if (!apiKey) {
          return new Response(JSON.stringify({ error: "GEMINI_API_KEY belum terpasang." }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
          });
        }
        if (!title) {
          return new Response(JSON.stringify({ error: "Ide cerita wajib diisi dulu." }), {
            status: 400,
            headers: { "Content-Type": "application/json" }
          });
        }

        const promptText = `Buatkan paket optimasi YouTube Shorts berbahasa Indonesia untuk ide cerita: "${title}".
Kembalikan HANYA objek JSON valid dengan struktur:
{
  "titles": ["5 variasi judul Shorts yang bikin penasaran & ramah klik"],
  "hooks": ["3 kalimat pembuka (hook) 2 detik pertama yang santai dan memancing nonton sampai habis"],
  "hashtags": "#shorts #kisahislami #animasi3d #sipecihitam ..."
}`;

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: promptText }] }],
              generationConfig: {
                responseMimeType: "application/json",
                temperature: 0.8,
                maxOutputTokens: 1024
              }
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
        const startIdx = rawText.indexOf("{");
        const endIdx = rawText.lastIndexOf("}");
        if (startIdx !== -1 && endIdx !== -1) rawText = rawText.slice(startIdx, endIdx + 1);

        return new Response(rawText, {
          headers: { "Content-Type": "application/json" }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" }
        });
      }
    }

    // 4. Endpoint TTS: Otomatis ElevenLabs (Suara Anak jika Si Peci Hitam aktif), cadangan Google TTS
    if (url.pathname === "/api/tts" && request.method === "POST") {
      try {
        const body = await request.json();
        const text = (body.text || "").trim().slice(0, 300);
        const useKidVoice = Boolean(body.useKidVoice);
        const elevenKey = env.ELEVENLABS_API_KEY;
        const adultVoiceId = env.ELEVENLABS_VOICE_ID || "pNInz6obpgDQGcFmaJgB";
        const kidVoiceId = env.ELEVENLABS_VOICE_ID_KID || "";
        const voiceId = (useKidVoice && kidVoiceId) ? kidVoiceId : adultVoiceId;
        const usedNativeKidVoice = Boolean(useKidVoice && kidVoiceId);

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
              headers: {
                "Content-Type": "audio/mpeg",
                "Access-Control-Allow-Origin": "*",
                "X-Kid-Voice-Native": usedNativeKidVoice ? "1" : "0"
              }
            });
          }
        }

        const ttsUrl =
          "https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=id&q=" +
          encodeURIComponent(text);
        const ttsRes = await fetch(ttsUrl, { headers: { "User-Agent": "Mozilla/5.0" } });
        if (!ttsRes.ok) return new Response("Gagal mengambil audio", { status: ttsRes.status });

        return new Response(await ttsRes.arrayBuffer(), {
          headers: {
            "Content-Type": "audio/mpeg",
            "Access-Control-Allow-Origin": "*",
            "X-Kid-Voice-Native": "0"
          }
        });
      } catch (err) {
        return new Response(err.message, { status: 500 });
      }
    }

    // 5. Endpoint Generate Naskah & Image Prompt (Karakter & Gaya Visual Terpisah)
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
        const style = body.style || "3D Pixar Cartoon Animation";
        const usePeciChar = Boolean(body.usePeciChar);

        const lockedChar =
          "animated Indonesian boy named Si Peci Hitam, around 8-10 years old, fair rosy cheeks, big expressive dark brown eyes, wearing a black velvet peci cap, white long-sleeve koko shirt with black geometric embroidery along the collar and chest, black sarong with golden traditional patterns, barefoot";

        const charRule = usePeciChar
          ? `\n- Karakter Utama (WAJIB KONSISTEN DI SEMUA ADEGAN): ${lockedChar}`
          : `\n- Karakter Utama: Sesuaikan otomatis dengan judul/ide cerita (JANGAN gunakan karakter Si Peci Hitam kecuali diminta di judul).`;

        const extraInstruction = customPrompt
          ? `\n- Arahan / Adegan Tambahan dari Pengguna (WAJIB IKUTI): ${customPrompt}`
          : `\n- Arahan Tambahan: Kosong (buat seluruh alur, suasana, dan ilustrasi otomatis dari judul)`;

        const promptText = `Buatkan rancangan video animasi bergaya "${style}" berdurasi ${totalSeconds} detik (${sceneCount} adegan):
- Judul/Ide: ${body.title || "-"}${extraInstruction}${charRule}

ATURAN WAJIB:
1. Deteksi "mood" suasana utama cerita secara otomatis: "horror" | "fight" | "story" | "mystery" | "happy" | "sad" | "epic"
2. Untuk SETIAP adegan, tulis "image_prompt" dalam Bahasa Inggris yang fokus pada AKSI, EKSPRESI, LOKASI, dan PENCAHAYAAN sesuai gaya "${style}".
3. Jika ada karakter utama dari cerita, jaga agar wajah & pakaiannya konsisten di semua adegan.
4. Pilih "camera" bergantian: "zoom_in" | "zoom_out" | "pan_left" | "pan_right"
5. Pilih "effect" sesuai suasana: "none" | "fog" | "sparks" | "rain" | "glow" | "flicker"

Kembalikan HANYA objek JSON valid dengan struktur:
{
  "title": "Judul Video",
  "mood": "story",
  "scenes": [
    {
      "number": 1,
      "camera": "zoom_in",
      "effect": "glow",
      "narration_id": "Narasi Bahasa Indonesia santai (maksimal 10-12 kata)",
      "subtitle_en": "Short English subtitle",
      "image_prompt": "Action, facial expression, environment, and lighting for this exact scene"
    }
  ]
}`;

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: promptText }] }],
              generationConfig: {
                responseMimeType: "application/json",
                temperature: 0.7,
                maxOutputTokens: 2048
              }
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

        const startIdx = rawText.indexOf("{");
        const endIdx = rawText.lastIndexOf("}");
        if (startIdx !== -1 && endIdx !== -1) {
          rawText = rawText.slice(startIdx, endIdx + 1);
        }

        const parsed = JSON.parse(rawText);

        if (Array.isArray(parsed.scenes)) {
          parsed.scenes = parsed.scenes.map(s => ({
            ...s,
            image_prompt: usePeciChar
              ? `${style}, ${lockedChar}, ${s.image_prompt || ""}`
              : `${style}, ${s.image_prompt || ""}`
          }));
        }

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

    // 6. Halaman Utama PECI AI STUDIO (Premium Android App UI + Skills)
    const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="theme-color" content="#0b132b" />
  <title>Peci AI Studio</title>
  <style>
    :root {
      --bg-deep: #091124;
      --bg-mid: #101d3b;
      --card-glass: rgba(20, 32, 61, 0.86);
      --card-border: rgba(148, 163, 184, 0.18);
      --gold: #f5c84c;
      --gold-dark: #c99212;
      --blue: #2563eb;
      --cyan: #22d3ee;
      --purple: #7c3aed;
      --text: #f8fafc;
      --muted: #94a3b8;
    }
    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
      background:
        radial-gradient(circle at 15% 0%, rgba(56, 189, 248, 0.18), transparent 40%),
        radial-gradient(circle at 85% 10%, rgba(124, 58, 237, 0.22), transparent 42%),
        linear-gradient(180deg, #0b1630 0%, #091124 45%, #070d1b 100%);
      color: var(--text);
      min-height: 100vh;
      padding-bottom: 84px;
    }
    .app-shell {
      max-width: 500px;
      margin: 0 auto;
      min-height: 100vh;
      position: relative;
    }

    /* Top Bar */
    .topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 14px;
      background: rgba(9, 17, 36, 0.88);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .top-left { display: flex; align-items: center; gap: 10px; }
    .icon-btn {
      width: 34px; height: 34px;
      border-radius: 10px;
      border: 1px solid rgba(255,255,255,0.1);
      background: rgba(255,255,255,0.06);
      color: #fff;
      display: grid; place-items: center;
      font-size: 16px;
      cursor: pointer;
    }
    .brand { display: flex; align-items: center; gap: 8px; }
    .brand-logo {
      width: 30px; height: 30px;
      border-radius: 9px;
      background: linear-gradient(135deg, #22d3ee, #3b82f6 55%, #8b5cf6);
      display: grid; place-items: center;
      font-size: 14px;
      font-weight: 900;
      color: #fff;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.45);
    }
    .brand-title { font-size: 17px; font-weight: 800; letter-spacing: -0.2px; }
    .brand-title span { color: var(--gold); }
    .top-right { display: flex; align-items: center; gap: 8px; }
    .premium-pill {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 6px 11px;
      border-radius: 999px;
      border: 1px solid rgba(245, 200, 76, 0.65);
      background: linear-gradient(135deg, rgba(245, 200, 76, 0.22), rgba(180, 120, 10, 0.25));
      color: #fde68a;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .notif-wrap { position: relative; }
    .notif-badge {
      position: absolute; top: -4px; right: -4px;
      background: #ef4444; color: #fff;
      font-size: 10px; font-weight: 800;
      min-width: 16px; height: 16px;
      border-radius: 999px;
      display: grid; place-items: center;
      padding: 0 4px;
      border: 2px solid #091124;
    }

    /* Hero Banner */
    .hero {
      margin: 12px 14px 14px;
      border-radius: 18px;
      padding: 18px 16px;
      background:
        radial-gradient(circle at 82% 20%, rgba(245, 200, 76, 0.25), transparent 42%),
        linear-gradient(135deg, #1d4ed8 0%, #3b82f6 38%, #6d28d9 100%);
      border: 1px solid rgba(255, 255, 255, 0.18);
      box-shadow: 0 14px 32px rgba(29, 78, 216, 0.35);
      position: relative;
      overflow: hidden;
    }
    .hero::after {
      content: "🎬";
      position: absolute;
      right: -6px;
      bottom: -14px;
      font-size: 86px;
      opacity: 0.18;
      transform: rotate(-12deg);
      pointer-events: none;
    }
    .hero-tag {
      display: inline-flex; align-items: center; gap: 5px;
      font-size: 11px; font-weight: 800;
      color: #0f172a;
      background: var(--gold);
      padding: 4px 10px;
      border-radius: 999px;
      margin-bottom: 8px;
      box-shadow: 0 4px 10px rgba(0,0,0,0.2);
    }
    .hero h2 {
      margin: 0;
      font-size: 22px;
      line-height: 1.18;
      font-weight: 900;
      text-shadow: 0 2px 10px rgba(0,0,0,0.28);
    }
    .hero h2 span { color: #fde047; }
    .hero p {
      margin: 8px 0 0;
      font-size: 12.5px;
      color: #e0e7ff;
      font-weight: 500;
      max-width: 82%;
    }

    .content { padding: 0 14px; }

    .card {
      background: var(--card-glass);
      border: 1px solid var(--card-border);
      border-radius: 16px;
      padding: 14px;
      margin-bottom: 12px;
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
    }
    .card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
    }
    .card-title {
      display: flex; align-items: center; gap: 8px;
      font-size: 14px; font-weight: 800; color: #fff;
    }
    .char-count { font-size: 11px; color: var(--muted); font-weight: 600; }

    input[type="text"], textarea, select {
      width: 100%;
      background: rgba(7, 13, 27, 0.78);
      border: 1px solid rgba(148, 163, 184, 0.24);
      border-radius: 12px;
      padding: 12px 13px;
      color: #fff;
      font-size: 14px;
      font-family: inherit;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    input[type="text"]:focus, textarea:focus, select:focus {
      border-color: var(--cyan);
      box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.16);
    }
    textarea { resize: vertical; min-height: 68px; }

    /* Character Selector Cards */
    .char-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 9px;
    }
    .char-item {
      position: relative;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 11px 12px;
      border-radius: 13px;
      border: 2px solid rgba(148, 163, 184, 0.18);
      background: rgba(7, 13, 27, 0.65);
      cursor: pointer;
      transition: transform 0.15s, border-color 0.2s, background 0.2s;
      user-select: none;
    }
    .char-item:active { transform: scale(0.97); }
    .char-item .c-ico {
      width: 36px; height: 36px;
      border-radius: 10px;
      background: rgba(255,255,255,0.08);
      display: grid; place-items: center;
      font-size: 20px;
      flex-shrink: 0;
    }
    .char-item .c-text { display: flex; flex-direction: column; gap: 2px; }
    .char-item .c-text strong { font-size: 12.5px; color: #fff; }
    .char-item .c-text span { font-size: 10.5px; color: var(--muted); }
    .char-item.active {
      border-color: var(--gold);
      background: rgba(245, 200, 76, 0.12);
      box-shadow: 0 0 0 2px rgba(245, 200, 76, 0.2);
    }
    .char-item.active .c-text strong { color: #fde68a; }
    .char-item .c-check {
      display: none;
      position: absolute; top: 6px; right: 6px;
      width: 16px; height: 16px;
      border-radius: 999px;
      background: var(--gold);
      color: #0f172a;
      font-size: 10px;
      font-weight: 900;
      place-items: center;
    }
    .char-item.active .c-check { display: grid; }

    /* Visual Style Cards */
    .style-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 7px;
    }
    .style-item {
      position: relative;
      border-radius: 12px;
      overflow: hidden;
      border: 2px solid transparent;
      cursor: pointer;
      aspect-ratio: 3 / 4;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      padding: 6px 4px;
      text-align: center;
      transition: transform 0.15s, border-color 0.2s, box-shadow 0.2s;
      user-select: none;
    }
    .style-item:active { transform: scale(0.95); }
    .style-item .emoji {
      font-size: 24px;
      margin-bottom: auto;
      margin-top: 8px;
      filter: drop-shadow(0 4px 6px rgba(0,0,0,0.45));
    }
    .style-item .lbl {
      font-size: 10.5px;
      font-weight: 800;
      color: #fff;
      background: rgba(9, 17, 36, 0.72);
      padding: 3px 2px;
      border-radius: 6px;
      backdrop-filter: blur(4px);
    }
    .style-item.active {
      border-color: var(--gold);
      box-shadow: 0 0 0 2px rgba(245, 200, 76, 0.35), 0 8px 16px rgba(0,0,0,0.35);
    }
    .style-item .check {
      display: none;
      position: absolute; top: 4px; right: 4px;
      width: 17px; height: 17px;
      border-radius: 999px;
      background: var(--gold);
      color: #0f172a;
      font-size: 11px;
      font-weight: 900;
      place-items: center;
    }
    .style-item.active .check { display: grid; }
    .bg-3d { background: linear-gradient(160deg, #38bdf8, #1d4ed8); }
    .bg-anime { background: linear-gradient(160deg, #a78bfa, #4f46e5); }
    .bg-cartoon { background: linear-gradient(160deg, #fbbf24, #d97706); }
    .bg-horror { background: linear-gradient(160deg, #64748b, #1e1b4b); }
    .bg-action { background: linear-gradient(160deg, #f87171, #7f1d1d); }

    /* Generate Button */
    .btn-generate {
      width: 100%;
      border: none;
      border-radius: 999px;
      padding: 15px 20px;
      font-size: 16px;
      font-weight: 900;
      letter-spacing: 0.6px;
      color: #fff;
      background: linear-gradient(90deg, #0ea5e9 0%, #3b82f6 45%, #8b5cf6 100%);
      box-shadow: 0 10px 26px rgba(59, 130, 246, 0.48), inset 0 1px 0 rgba(255,255,255,0.35);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 9px;
      margin: 14px 0 12px;
      transition: transform 0.12s, opacity 0.2s;
    }
    .btn-generate:active { transform: scale(0.98); }
    .btn-generate:disabled { opacity: 0.65; cursor: wait; }

    /* Quick Skills Chips */
    .quick-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 7px;
      margin-bottom: 14px;
    }
    .quick-item {
      background: rgba(20, 32, 61, 0.78);
      border: 1px solid rgba(255,255,255,0.09);
      border-radius: 12px;
      padding: 9px 4px;
      text-align: center;
      cursor: pointer;
      transition: background 0.15s, border-color 0.15s;
    }
    .quick-item:active { background: rgba(59, 130, 246, 0.25); }
    .quick-item.skill-highlight {
      border-color: rgba(245, 200, 76, 0.45);
      background: rgba(245, 200, 76, 0.08);
    }
    .quick-item .qi-ico { font-size: 18px; display: block; margin-bottom: 3px; }
    .quick-item .qi-lbl { font-size: 9.5px; font-weight: 700; color: #e2e8f0; line-height: 1.2; }

    .options-panel { display: none; margin-top: 10px; }
    .options-panel.open { display: block; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .mini-label {
      display: block; font-size: 11px; font-weight: 700;
      color: var(--gold); margin-bottom: 5px; margin-top: 8px;
      text-transform: uppercase;
    }

    .error { color: #f87171; font-size: 12.5px; margin-top: 8px; white-space: pre-wrap; text-align: center; }
    .status {
      color: #67e8f9; font-size: 12.5px; font-weight: 700;
      text-align: center; margin-top: 8px;
    }

    .skill-list {
      margin: 6px 0 10px;
      padding-left: 18px;
      font-size: 12.5px;
      line-height: 1.5;
      color: #e2e8f0;
    }
    .skill-list li { margin-bottom: 5px; }
    .hashtag-box {
      font-size: 12px;
      color: #67e8f9;
      background: rgba(7, 13, 27, 0.72);
      padding: 9px 11px;
      border-radius: 10px;
      border: 1px solid rgba(34, 211, 238, 0.25);
      word-break: break-word;
    }

    canvas, video, img.thumb-preview { width: 100%; border-radius: 12px; background: #000; display: block; }
    a.dl-btn {
      display: flex; align-items: center; justify-content: center; gap: 8px;
      padding: 13px; border-radius: 12px;
      background: linear-gradient(90deg, #059669, #10b981);
      color: #fff; font-weight: 800; text-decoration: none;
      margin-top: 10px; font-size: 14px;
      box-shadow: 0 8px 18px rgba(16, 185, 129, 0.35);
    }

    /* Bottom Navigation Bar */
    .bottom-nav {
      position: fixed;
      bottom: 0; left: 50%;
      transform: translateX(-50%);
      width: 100%;
      max-width: 500px;
      background: rgba(9, 17, 36, 0.94);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-top: 1px solid rgba(255,255,255,0.1);
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      padding: 8px 6px 10px;
      z-index: 50;
    }
    .nav-btn {
      background: none; border: none; color: #94a3b8;
      display: flex; flex-direction: column; align-items: center; gap: 3px;
      font-size: 10.5px; font-weight: 700; cursor: pointer;
      position: relative;
    }
    .nav-btn .ico { font-size: 18px; }
    .nav-btn.active { color: #38bdf8; }
    .nav-btn.active::after {
      content: "";
      position: absolute;
      bottom: -8px;
      width: 30px; height: 3px;
      border-radius: 999px;
      background: linear-gradient(90deg, #22d3ee, #3b82f6);
    }
  </style>
</head>
<body>
  <div class="app-shell">
    <!-- Top App Bar -->
    <header class="topbar">
      <div class="top-left">
        <button class="icon-btn" type="button" onclick="toggleOptions()">☰</button>
        <div class="brand">
          <div class="brand-logo">▶</div>
          <div class="brand-title">Peci <span>AI</span> Studio</div>
        </div>
      </div>
      <div class="top-right">
        <button class="premium-pill" type="button">👑 Premium</button>
        <div class="notif-wrap">
          <button class="icon-btn" type="button">🔔</button>
          <span class="notif-badge">3</span>
        </div>
      </div>
    </header>

    <!-- Hero Banner -->
    <section class="hero">
      <div class="hero-tag">✦ AI STUDIO + SKILLS</div>
      <h2>Dari Ide Menjadi<br /><span>Video Tanpa Edit!</span></h2>
      <p>Sekarang dilengkapi Skill Hook Viral & Generator Thumbnail otomatis.</p>
    </section>

    <main class="content">
      <!-- 1. Ide Cerita Card -->
      <section class="card">
        <div class="card-head">
          <div class="card-title">💡 Ide Cerita Anda</div>
          <div class="char-count" id="charCount">0/200</div>
        </div>
        <input id="title" type="text" maxlength="200" placeholder="Misalnya: Kisah Nabi Musa dan laut merah..." />

        <!-- Pengaturan Lanjutan -->
        <div class="options-panel" id="optionsPanel">
          <label class="mini-label" for="customPrompt">Prompt Adegan Tambahan (Opsional)</label>
          <textarea id="customPrompt" placeholder="Kosongkan agar adegan mengikuti cerita otomatis."></textarea>

          <div class="grid-2">
            <div>
              <label class="mini-label" for="format">Format / Rasio</label>
              <select id="format">
                <option value="9:16" selected>9:16 Shorts</option>
                <option value="16:9">16:9 Landscape</option>
              </select>
            </div>
            <div>
              <label class="mini-label" for="duration">Durasi Video</label>
              <select id="duration">
                <option value="10">10 dtk (2 adegan)</option>
                <option value="15">15 dtk (3 adegan)</option>
                <option value="30" selected>30 dtk (6 adegan)</option>
                <option value="45">45 dtk (9 adegan)</option>
                <option value="60">60 dtk (12 adegan)</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <!-- 2. Karakter Utama Card (TERPISAH) -->
      <section class="card">
        <div class="card-head">
          <div class="card-title">👤 Karakter Utama</div>
          <div class="char-count" id="charLabel">Otomatis</div>
        </div>
        <div class="char-grid" id="charGrid">
          <div class="char-item active" data-peci="0" data-label="Otomatis">
            <span class="c-check">✓</span>
            <span class="c-ico">✨</span>
            <div class="c-text">
              <strong>Otomatis</strong>
              <span>Sesuai cerita</span>
            </div>
          </div>
          <div class="char-item" data-peci="1" data-label="Si Peci Hitam">
            <span class="c-check">✓</span>
            <span class="c-ico">🧒</span>
            <div class="c-text">
              <strong>Si Peci Hitam</strong>
              <span>Suara anak ~10 th</span>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. Gaya Animasi Visual Card (TERPISAH) -->
      <section class="card">
        <div class="card-head">
          <div class="card-title">🎨 Gaya Animasi Visual</div>
          <div class="char-count" id="styleLabel">Animasi 3D</div>
        </div>
        <div class="style-grid" id="styleGrid">
          <div class="style-item bg-3d active" data-style="3D Pixar Cartoon Animation" data-label="Animasi 3D">
            <span class="check">✓</span>
            <span class="emoji">🧊</span>
            <span class="lbl">3D</span>
          </div>
          <div class="style-item bg-anime" data-style="Anime 2D Cinematic Illustration" data-label="Anime 2D">
            <span class="check">✓</span>
            <span class="emoji">✨</span>
            <span class="lbl">Anime</span>
          </div>
          <div class="style-item bg-cartoon" data-style="2D Colorful Cartoon Illustration" data-label="Kartun">
            <span class="check">✓</span>
            <span class="emoji">😄</span>
            <span class="lbl">Kartun</span>
          </div>
          <div class="style-item bg-horror" data-style="3D Dark Cinematic Horror Animation" data-label="Horor">
            <span class="check">✓</span>
            <span class="emoji">🌙</span>
            <span class="lbl">Horor</span>
          </div>
          <div class="style-item bg-action" data-style="3D Epic Action Cartoon Animation" data-label="Aksi">
            <span class="check">✓</span>
            <span class="emoji">🔥</span>
            <span class="lbl">Aksi</span>
          </div>
        </div>
      </section>

      <!-- Tombol Generate Utama -->
      <button class="btn-generate" id="btnAuto" type="button">
        <span>⚡</span>
        <span id="btnText">GENERATE VIDEO</span>
      </button>
      <div class="error" id="errBox"></div>
      <div class="status" id="statusBox"></div>

      <!-- Quick Skills & Tools Chips -->
      <div class="quick-grid">
        <div class="quick-item skill-highlight" id="btnHooks">
          <span class="qi-ico">🔥</span>
          <span class="qi-lbl">Hook & Judul</span>
        </div>
        <div class="quick-item skill-highlight" id="btnThumb">
          <span class="qi-ico">🖼️</span>
          <span class="qi-lbl">Thumbnail</span>
        </div>
        <div class="quick-item" onclick="toggleOptions()">
          <span class="qi-ico">✏️</span>
          <span class="qi-lbl">Prompt Adegan</span>
        </div>
        <div class="quick-item" onclick="toggleOptions()">
          <span class="qi-ico">⏱️</span>
          <span class="qi-lbl">Durasi</span>
        </div>
        <div class="quick-item" onclick="scrollToVideo()">
          <span class="qi-ico">🎬</span>
          <span class="qi-lbl">Video Saya</span>
        </div>
      </div>

      <!-- Hasil Skill: Judul & Hook Viral -->
      <section class="card" id="hooksCard" style="display:none;">
        <div class="card-head">
          <div class="card-title">🔥 Ide Judul & Hook Shorts</div>
          <div class="char-count">SKILL AI</div>
        </div>
        <div class="mini-label">5 Judul Viral</div>
        <ul class="skill-list" id="hookTitles"></ul>
        <div class="mini-label">3 Hook 2 Detik Pertama</div>
        <ul class="skill-list" id="hookLines"></ul>
        <div class="mini-label">Hashtags</div>
        <div class="hashtag-box" id="hookTags"></div>
      </section>

      <!-- Hasil Skill: Thumbnail -->
      <section class="card" id="thumbCard" style="display:none;">
        <div class="card-head">
          <div class="card-title">🖼️ Thumbnail AI</div>
          <div class="char-count">FLUX AI</div>
        </div>
        <img id="thumbImg" class="thumb-preview" alt="Thumbnail AI" />
        <a id="thumbDl" class="dl-btn" download="peci-thumbnail.jpg">⬇ Unduh Thumbnail (.jpg)</a>
      </section>

      <!-- Hasil Video Card -->
      <section class="card" id="videoCard" style="display:none;">
        <div class="card-head">
          <div class="card-title">✅ Hasil Video</div>
          <div class="char-count" id="moodBadge">SIAP</div>
        </div>
        <canvas id="canvas" width="540" height="960" style="display:none;"></canvas>
        <video id="previewVideo" controls playsinline style="display:none;"></video>
        <a id="dlLink" class="dl-btn" style="display:none;" download="peci-ai-studio-video.webm">⬇ Unduh Video Bersuara (.webm)</a>
      </section>
    </main>

    <!-- Bottom Navigation Bar -->
    <nav class="bottom-nav">
      <button class="nav-btn active" type="button" onclick="window.scrollTo({top:0,behavior:'smooth'})">
        <span class="ico">🏠</span>
        <span>Beranda</span>
      </button>
      <button class="nav-btn" type="button" onclick="scrollToVideo()">
        <span class="ico">▶️</span>
        <span>Video Saya</span>
      </button>
      <button class="nav-btn" type="button" onclick="toggleOptions()">
        <span class="ico">👑</span>
        <span>Premium</span>
      </button>
      <button class="nav-btn" type="button" onclick="toggleOptions()">
        <span class="ico">👤</span>
        <span>Profil</span>
      </button>
    </nav>
  </div>

  <script>
    let selectedStyle = "3D Pixar Cartoon Animation";
    let usePeciChar = false;

    const titleInput = document.getElementById("title");
    const charCount = document.getElementById("charCount");
    const charLabel = document.getElementById("charLabel");
    const styleLabel = document.getElementById("styleLabel");
    const optionsPanel = document.getElementById("optionsPanel");
    const btnAuto = document.getElementById("btnAuto");
    const btnText = document.getElementById("btnText");
    const btnHooks = document.getElementById("btnHooks");
    const btnThumb = document.getElementById("btnThumb");
    const errBox = document.getElementById("errBox");
    const statusBox = document.getElementById("statusBox");
    const hooksCard = document.getElementById("hooksCard");
    const hookTitles = document.getElementById("hookTitles");
    const hookLines = document.getElementById("hookLines");
    const hookTags = document.getElementById("hookTags");
    const thumbCard = document.getElementById("thumbCard");
    const thumbImg = document.getElementById("thumbImg");
    const thumbDl = document.getElementById("thumbDl");
    const videoCard = document.getElementById("videoCard");
    const moodBadge = document.getElementById("moodBadge");
    const canvas = document.getElementById("canvas");
    const ctx = canvas.getContext("2d");
    const previewVideo = document.getElementById("previewVideo");
    const dlLink = document.getElementById("dlLink");

    titleInput.addEventListener("input", () => {
      charCount.textContent = titleInput.value.length + "/200";
    });

    function toggleOptions() {
      optionsPanel.classList.toggle("open");
    }

    function scrollToVideo() {
      if (videoCard.style.display !== "none") {
        videoCard.scrollIntoView({ behavior: "smooth" });
      }
    }

    document.querySelectorAll(".char-item").forEach(item => {
      item.addEventListener("click", () => {
        document.querySelectorAll(".char-item").forEach(i => i.classList.remove("active"));
        item.classList.add("active");
        usePeciChar = item.getAttribute("data-peci") === "1";
        charLabel.textContent = item.getAttribute("data-label");
      });
    });

    document.querySelectorAll(".style-item").forEach(item => {
      item.addEventListener("click", () => {
        document.querySelectorAll(".style-item").forEach(i => i.classList.remove("active"));
        item.classList.add("active");
        selectedStyle = item.getAttribute("data-style");
        styleLabel.textContent = item.getAttribute("data-label");
      });
    });

    // SKILL 1: Generator Judul & Hook Viral
    btnHooks.addEventListener("click", async () => {
      errBox.textContent = "";
      const title = titleInput.value.trim();
      if (!title) return (errBox.textContent = "Isi Ide Cerita dulu untuk memakai Skill Hook & Judul.");

      statusBox.textContent = "🔥 Membuat ide judul & hook viral...";
      try {
        const res = await fetch("/api/hooks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal membuat hook.");

        hookTitles.innerHTML = (data.titles || []).map(t => "<li>" + t + "</li>").join("");
        hookLines.innerHTML = (data.hooks || []).map(h => "<li>" + h + "</li>").join("");
        hookTags.textContent = data.hashtags || "";

        hooksCard.style.display = "block";
        hooksCard.scrollIntoView({ behavior: "smooth" });
        statusBox.textContent = "✅ Ide judul & hook siap dipakai!";
      } catch (e) {
        errBox.textContent = e.message;
        statusBox.textContent = "";
      }
    });

    // SKILL 2: Generator Thumbnail
    btnThumb.addEventListener("click", async () => {
      errBox.textContent = "";
      const title = titleInput.value.trim();
      if (!title) return (errBox.textContent = "Isi Ide Cerita dulu untuk membuat Thumbnail.");

      statusBox.textContent = "🖼️ Membuat thumbnail AI dengan FLUX...";
      try {
        const res = await fetch("/api/thumbnail", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            style: selectedStyle,
            usePeciChar
          })
        });
        if (!res.ok) {
          const errTxt = await res.text();
          throw new Error(errTxt || "Gagal membuat thumbnail.");
        }
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        thumbImg.src = url;
        thumbDl.href = url;
        thumbCard.style.display = "block";
        thumbCard.scrollIntoView({ behavior: "smooth" });
        statusBox.textContent = "✅ Thumbnail AI siap diunduh!";
      } catch (e) {
        errBox.textContent = e.message;
        statusBox.textContent = "";
      }
    });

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

    function drawSceneLayer(ctx, w, h, img, camera, mood, effect, p) {
      ctx.save();
      let scale = 1.06;
      let offsetX = 0;
      if (camera === "zoom_in") scale = 1.0 + p * 0.12;
      else if (camera === "zoom_out") scale = 1.12 - p * 0.12;
      else if (camera === "pan_left") offsetX = (0.5 - p) * 32;
      else if (camera === "pan_right") offsetX = (p - 0.5) * 32;

      if (mood === "fight" || effect === "flicker") {
        offsetX += (Math.random() - 0.5) * (mood === "fight" ? 3 : 1.5);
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
    }

    function drawAtmosphere(ctx, w, h, effect, mood, p, t) {
      const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.72);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, (mood === "horror" || mood === "mystery") ? "rgba(0,0,0,0.68)" : "rgba(0,0,0,0.35)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);

      if (effect === "fog" || mood === "horror") {
        ctx.fillStyle = "rgba(203, 213, 225, 0.12)";
        for (let f = 0; f < 3; f++) {
          const fx = ((t * 26 * (f + 1) + f * 190) % (w + 300)) - 150;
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
          ctx.fillStyle = "rgba(254, 240, 138, 0.42)";
          ctx.beginPath(); ctx.arc(gx, gy, 3 + Math.sin(t * 3 + k) * 1.5, 0, Math.PI * 2); ctx.fill();
        }
      }

      if (effect === "flicker" && Math.random() > 0.94) {
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.fillRect(0, 0, w, h);
      }

      const bg = ctx.createLinearGradient(0, h * 0.68, 0, h);
      bg.addColorStop(0, "rgba(0,0,0,0)");
      bg.addColorStop(1, "rgba(0,0,0,0.85)");
      ctx.fillStyle = bg;
      ctx.fillRect(0, h * 0.68, w, h * 0.32);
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
      const title = titleInput.value.trim();
      if (!title) return (errBox.textContent = "Silakan isi Ide Cerita terlebih dahulu.");

      const customPrompt = document.getElementById("customPrompt").value.trim();
      const format = document.getElementById("format").value;
      const isVertical = format === "9:16";
      canvas.width = isVertical ? 540 : 960;
      canvas.height = isVertical ? 960 : 540;

      btnAuto.disabled = true;
      btnText.textContent = "MEMPROSES...";
      statusBox.textContent = usePeciChar
        ? "1/4 Merancang cerita Si Peci Hitam..."
        : "1/4 Merancang cerita & ilustrasi otomatis...";

      try {
        const genRes = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            customPrompt,
            usePeciChar,
            style: selectedStyle,
            duration: document.getElementById("duration").value
          })
        });
        const data = await genRes.json();
        if (!genRes.ok) throw new Error(data.error || "Gagal membuat naskah.");

        const mood = data.mood || "story";
        const scenes = data.scenes || [];
        moodBadge.textContent = mood.toUpperCase();

        videoCard.style.display = "block";
        canvas.style.display = "block";
        videoCard.scrollIntoView({ behavior: "smooth" });

        const sceneImages = [];
        for (let i = 0; i < scenes.length; i++) {
          statusBox.textContent = "2/4 Membuat adegan " + (i + 1) + "/" + scenes.length + "...";
          try {
            const imgRes = await fetch("/api/image", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                prompt: scenes[i].image_prompt || title,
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

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const audioCtx = new AudioCtx();
        const dest = audioCtx.createMediaStreamDestination();
        const audioItems = [];

        for (let i = 0; i < scenes.length; i++) {
          statusBox.textContent = "3/4 Menyiapkan suara adegan " + (i + 1) + "/" + scenes.length + "...";
          const ttsRes = await fetch("/api/tts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              text: scenes[i].narration_id || "",
              useKidVoice: usePeciChar
            })
          });
          if (ttsRes.ok) {
            const isNativeKid = ttsRes.headers.get("X-Kid-Voice-Native") === "1";
            const buf = await audioCtx.decodeAudioData(await ttsRes.arrayBuffer());
            const playbackRate = (usePeciChar && !isNativeKid) ? 1.18 : 1.0;
            audioItems.push({ buf, playbackRate });
          } else {
            audioItems.push(null);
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
          dlLink.style.display = "flex";
          statusBox.textContent = "✅ Video selesai & siap diunduh!";
          btnAuto.disabled = false;
          btnText.textContent = "GENERATE VIDEO";
        };

        recorder.start();
        const w = canvas.width;
        const h = canvas.height;
        const fadeMs = 450;

        for (let i = 0; i < scenes.length; i++) {
          const s = scenes[i];
          const img = sceneImages[i];
          const prevImg = i > 0 ? sceneImages[i - 1] : null;
          const prevCam = i > 0 ? (scenes[i - 1].camera || "zoom_in") : "zoom_in";
          const audioItem = audioItems[i];
          const camera = s.camera || (i % 2 === 0 ? "zoom_in" : "pan_right");
          const effect = s.effect || (mood === "horror" ? "fog" : mood === "fight" ? "sparks" : "glow");

          const effectiveAudioDur = audioItem ? (audioItem.buf.duration / audioItem.playbackRate) : 4.25;
          const sceneDurationSec = Math.max(2.0, effectiveAudioDur + 0.25);
          const sceneDurationMs = sceneDurationSec * 1000;

          statusBox.textContent = "4/4 Merender adegan " + (i + 1) + "/" + scenes.length + "...";

          if (audioItem) {
            const src = audioCtx.createBufferSource();
            src.buffer = audioItem.buf;
            src.playbackRate.value = audioItem.playbackRate;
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

              ctx.clearRect(0, 0, w, h);

              if (prevImg && elapsedMs < fadeMs) {
                const alpha = elapsedMs / fadeMs;
                drawSceneLayer(ctx, w, h, prevImg, prevCam, mood, effect, 1);
                ctx.save();
                ctx.globalAlpha = alpha;
                drawSceneLayer(ctx, w, h, img, camera, mood, effect, p);
                ctx.restore();
              } else {
                drawSceneLayer(ctx, w, h, img, camera, mood, effect, p);
              }

              drawAtmosphere(ctx, w, h, effect, mood, p, t);

              ctx.textAlign = "center";
              ctx.font = "bold 23px sans-serif";
              ctx.fillStyle = "#ffffff";
              ctx.strokeStyle = "rgba(0,0,0,0.95)";
              ctx.lineWidth = 6;
              drawWrappedText(ctx, s.narration_id || "", w / 2, h - 108, w - 48, 30);

              ctx.font = "italic 16px sans-serif";
              ctx.fillStyle = "#e2e8f0";
              ctx.lineWidth = 4;
              drawWrappedText(ctx, s.subtitle_en || "", w / 2, h - 52, w - 48, 22);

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
        btnText.textContent = "GENERATE VIDEO";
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
