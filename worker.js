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

    // 2. Endpoint TTS: Otomatis ElevenLabs (Suara Anak jika Si Peci Hitam aktif), cadangan Google TTS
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

    // 3. SKILL #1: Riset Judul & Hook Viral (/api/hooks)
    if (url.pathname === "/api/hooks" && request.method === "POST") {
      try {
        const body = await request.json();
        const topic = (body.topic || "").trim();
        const apiKey = env.GEMINI_API_KEY;
        if (!apiKey) return new Response(JSON.stringify({ error: "GEMINI_API_KEY belum terpasang." }), { status: 500 });
        if (!topic) return new Response(JSON.stringify({ error: "Isi topik/ide terlebih dahulu." }), { status: 400 });

        const promptText = `Kamu adalah pakar YouTube Shorts Indonesia. Buat 5 variasi judul viral dan kalimat hook 2 detik pertama untuk topik: "${topic}".
Kembalikan HANYA JSON valid:
{
  "hooks": [
    { "title": "Judul Shorts menarik", "hook_2s": "Kalimat pembuka 2 detik pertama yang bikin penasaran" }
  ]
}`;

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: promptText }] }],
              generationConfig: { responseMimeType: "application/json", temperature: 0.85, maxOutputTokens: 1024 }
            })
          }
        );
        const data = await geminiRes.json();
        let rawText = (data?.candidates?.[0]?.content?.parts?.[0]?.text || "").replace(/```json/gi, "").replace(/```/g, "").trim();
        return new Response(rawText, { headers: { "Content-Type": "application/json" } });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: { "Content-Type": "application/json" } });
      }
    }

    // 4. SKILL #2: Terjemah & Subtitle Otomatis (/api/translate)
    if (url.pathname === "/api/translate" && request.method === "POST") {
      try {
        const body = await request.json();
        const text = (body.text || "").trim();
        const apiKey = env.GEMINI_API_KEY;
        if (!apiKey) return new Response(JSON.stringify({ error: "GEMINI_API_KEY belum terpasang." }), { status: 500 });
        if (!text) return new Response(JSON.stringify({ error: "Teks narasi kosong." }), { status: 400 });

        const promptText = `Rapikan narasi Bahasa Indonesia ini agar enak dibacakan untuk YouTube Shorts, lalu buatkan terjemahan subtitle Bahasa Inggris yang natural dan singkat.
Teks: "${text}"
Kembalikan HANYA JSON valid:
{
  "narration_id": "Versi narasi Indonesia yang rapi",
  "subtitle_en": "Natural English subtitle"
}`;

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: promptText }] }],
              generationConfig: { responseMimeType: "application/json", temperature: 0.4, maxOutputTokens: 512 }
            })
          }
        );
        const data = await geminiRes.json();
        let rawText = (data?.candidates?.[0]?.content?.parts?.[0]?.text || "").replace(/```json/gi, "").replace(/```/g, "").trim();
        return new Response(rawText, { headers: { "Content-Type": "application/json" } });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: { "Content-Type": "application/json" } });
      }
    }

    // 5. SKILL #3: Generator Thumbnail (/api/thumbnail)
    if (url.pathname === "/api/thumbnail" && request.method === "POST") {
      try {
        const body = await request.json();
        const topic = (body.topic || "").trim();
        const style = body.style || "3D Pixar Cartoon Animation";
        const usePeciChar = Boolean(body.usePeciChar);
        if (!topic) return new Response("Topik kosong", { status: 400 });
        if (!env.AI) return new Response("AI binding belum aktif di Cloudflare.", { status: 503 });

        const lockedChar =
          "3D Pixar-style animated Indonesian boy named Si Peci Hitam, around 8-10 years old, fair rosy cheeks, big expressive dark brown eyes, wearing a black velvet peci cap, white long-sleeve koko shirt with black geometric embroidery along the collar and chest, black sarong with golden traditional patterns";

        const thumbPrompt = usePeciChar
          ? `YouTube thumbnail composition, ultra eye-catching, high contrast, ${style}, ${lockedChar}, dramatic shocked or excited expression pointing at the scene, theme: ${topic}, cinematic rim lighting, vibrant colors, no text, no watermark, no letters`
          : `YouTube thumbnail composition, ultra eye-catching, high contrast, ${style}, theme: ${topic}, dramatic cinematic rim lighting, vibrant colors, epic focal point, no text, no watermark, no letters`;

        const aiResult = await env.AI.run("@cf/black-forest-labs/flux-1-schnell", { prompt: thumbPrompt });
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
          headers: { "Content-Type": "image/jpeg", "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" }
        });
      } catch (err) {
        return new Response(err.message, { status: 500 });
      }
    }

    // 6. Endpoint Generate Naskah & Image Prompt (Karakter & Gaya Visual Terpisah)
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
              generationConfig: { responseMimeType: "application/json", temperature: 0.7, maxOutputTokens: 2048 }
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

        let rawText = (data?.candidates?.[0]?.content?.parts?.[0]?.text || "").replace(/```json/gi, "").replace(/```/g, "").trim();
        const startIdx = rawText.indexOf("{");
        const endIdx = rawText.lastIndexOf("}");
        if (startIdx !== -1 && endIdx !== -1) rawText = rawText.slice(startIdx, endIdx + 1);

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
        return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: { "Content-Type": "application/json" } });
      }
    }

    // 7. Halaman Utama PECI AI STUDIO (Premium Android App UI + 4 Skills Lengkap)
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
      --card-glass: rgba(20, 32, 61, 0.88);
      --card-border: rgba(148, 163, 184, 0.18);
      --gold: #f5c84c;
      --gold-dark: #c99212;
      --cyan: #22d3ee;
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
    .app-shell { max-width: 500px; margin: 0 auto; min-height: 100vh; position: relative; }

    .topbar {
      position: sticky; top: 0; z-index: 40;
      display: flex; align-items: center; justify-content: space-between;
      padding: 12px 14px;
      background: rgba(9, 17, 36, 0.9);
      backdrop-filter: blur(14px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .top-left, .top-right { display: flex; align-items: center; gap: 8px; }
    .icon-btn {
      width: 34px; height: 34px; border-radius: 10px;
      border: 1px solid rgba(255,255,255,0.1);
      background: rgba(255,255,255,0.06); color: #fff;
      display: grid; place-items: center; font-size: 16px; cursor: pointer;
    }
    .brand { display: flex; align-items: center; gap: 8px; }
    .brand-logo {
      width: 30px; height: 30px; border-radius: 9px;
      background: linear-gradient(135deg, #22d3ee, #3b82f6 55%, #8b5cf6);
      display: grid; place-items: center; font-size: 14px; font-weight: 900; color: #fff;
    }
    .brand-title { font-size: 17px; font-weight: 800; }
    .brand-title span { color: var(--gold); }
    .premium-pill {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 6px 11px; border-radius: 999px;
      border: 1px solid rgba(245, 200, 76, 0.65);
      background: linear-gradient(135deg, rgba(245, 200, 76, 0.22), rgba(180, 120, 10, 0.25));
      color: #fde68a; font-size: 12px; font-weight: 700; cursor: pointer;
    }

    .hero {
      margin: 12px 14px 14px; border-radius: 18px; padding: 18px 16px;
      background: radial-gradient(circle at 82% 20%, rgba(245, 200, 76, 0.25), transparent 42%),
                  linear-gradient(135deg, #1d4ed8 0%, #3b82f6 38%, #6d28d9 100%);
      border: 1px solid rgba(255, 255, 255, 0.18);
      box-shadow: 0 14px 32px rgba(29, 78, 216, 0.35);
      position: relative; overflow: hidden;
    }
    .hero-tag {
      display: inline-flex; align-items: center; gap: 5px;
      font-size: 11px; font-weight: 800; color: #0f172a;
      background: var(--gold); padding: 4px 10px; border-radius: 999px; margin-bottom: 8px;
    }
    .hero h2 { margin: 0; font-size: 21px; line-height: 1.18; font-weight: 900; }
    .hero h2 span { color: #fde047; }
    .hero p { margin: 6px 0 0; font-size: 12px; color: #e0e7ff; max-width: 90%; }

    .content { padding: 0 14px; }
    .card {
      background: var(--card-glass);
      border: 1px solid var(--card-border);
      border-radius: 16px; padding: 14px; margin-bottom: 12px;
      backdrop-filter: blur(12px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
    }
    .card-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
    .card-title { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 800; color: #fff; }
    .char-count { font-size: 11px; color: var(--muted); font-weight: 600; }

    input[type="text"], textarea, select {
      width: 100%; background: rgba(7, 13, 27, 0.78);
      border: 1px solid rgba(148, 163, 184, 0.24);
      border-radius: 12px; padding: 11px 13px; color: #fff;
      font-size: 14px; font-family: inherit; outline: none;
    }
    input[type="text"]:focus, textarea:focus, select:focus {
      border-color: var(--cyan); box-shadow: 0 0 0 3px rgba(34, 211, 238, 0.16);
    }
    textarea { resize: vertical; min-height: 68px; }

    .char-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; }
    .char-item {
      position: relative; display: flex; align-items: center; gap: 10px;
      padding: 11px 12px; border-radius: 13px;
      border: 2px solid rgba(148, 163, 184, 0.18);
      background: rgba(7, 13, 27, 0.65); cursor: pointer; user-select: none;
    }
    .char-item .c-ico {
      width: 36px; height: 36px; border-radius: 10px;
      background: rgba(255,255,255,0.08); display: grid; place-items: center; font-size: 20px; flex-shrink: 0;
    }
    .char-item .c-text { display: flex; flex-direction: column; gap: 2px; }
    .char-item .c-text strong { font-size: 12.5px; color: #fff; }
    .char-item .c-text span { font-size: 10.5px; color: var(--muted); }
    .char-item.active { border-color: var(--gold); background: rgba(245, 200, 76, 0.12); }
    .char-item.active .c-text strong { color: #fde68a; }
    .char-item .c-check {
      display: none; position: absolute; top: 6px; right: 6px;
      width: 16px; height: 16px; border-radius: 999px;
      background: var(--gold); color: #0f172a; font-size: 10px; font-weight: 900; place-items: center;
    }
    .char-item.active .c-check { display: grid; }

    .style-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 7px; }
    .style-item {
      position: relative; border-radius: 12px; overflow: hidden;
      border: 2px solid transparent; cursor: pointer; aspect-ratio: 3 / 4;
      display: flex; flex-direction: column; justify-content: flex-end;
      padding: 6px 4px; text-align: center; user-select: none;
    }
    .style-item .emoji { font-size: 24px; margin-bottom: auto; margin-top: 8px; }
    .style-item .lbl {
      font-size: 10.5px; font-weight: 800; color: #fff;
      background: rgba(9, 17, 36, 0.72); padding: 3px 2px; border-radius: 6px;
    }
    .style-item.active { border-color: var(--gold); box-shadow: 0 0 0 2px rgba(245, 200, 76, 0.35); }
    .style-item .check {
      display: none; position: absolute; top: 4px; right: 4px;
      width: 17px; height: 17px; border-radius: 999px;
      background: var(--gold); color: #0f172a; font-size: 11px; font-weight: 900; place-items: center;
    }
    .style-item.active .check { display: grid; }
    .bg-3d { background: linear-gradient(160deg, #38bdf8, #1d4ed8); }
    .bg-anime { background: linear-gradient(160deg, #a78bfa, #4f46e5); }
    .bg-cartoon { background: linear-gradient(160deg, #fbbf24, #d97706); }
    .bg-horror { background: linear-gradient(160deg, #64748b, #1e1b4b); }
    .bg-action { background: linear-gradient(160deg, #f87171, #7f1d1d); }

    .toggle-row {
      display: flex; align-items: center; justify-content: space-between;
      padding: 10px 12px; background: rgba(7, 13, 27, 0.62);
      border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; margin-top: 10px;
    }
    .toggle-row strong { font-size: 12.5px; color: #e2e8f0; display: block; }
    .toggle-row span { font-size: 10.5px; color: var(--muted); }
    .switch { position: relative; width: 42px; height: 22px; flex-shrink: 0; }
    .switch input { opacity: 0; width: 0; height: 0; }
    .slider { position: absolute; inset: 0; background: #334155; border-radius: 999px; transition: 0.2s; }
    .slider::before {
      content: ""; position: absolute; height: 16px; width: 16px; left: 3px; bottom: 3px;
      background: #fff; border-radius: 50%; transition: 0.2s;
    }
    .switch input:checked + .slider { background: linear-gradient(90deg, var(--gold-dark), var(--gold)); }
    .switch input:checked + .slider::before { transform: translateX(20px); }

    .btn-generate {
      width: 100%; border: none; border-radius: 999px; padding: 15px 20px;
      font-size: 16px; font-weight: 900; letter-spacing: 0.6px; color: #fff;
      background: linear-gradient(90deg, #0ea5e9 0%, #3b82f6 45%, #8b5cf6 100%);
      box-shadow: 0 10px 26px rgba(59, 130, 246, 0.48);
      cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 9px;
      margin: 12px 0;
    }
    .btn-generate:disabled { opacity: 0.65; cursor: wait; }

    .btn-skill {
      width: 100%; border: none; border-radius: 12px; padding: 11px 14px;
      font-size: 13px; font-weight: 800; color: #0f172a;
      background: linear-gradient(90deg, #f5c84c, #fde047);
      cursor: pointer; margin-top: 10px;
    }
    .btn-skill:disabled { opacity: 0.6; }

    .quick-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; margin-bottom: 12px; }
    .quick-item {
      background: rgba(20, 32, 61, 0.85);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 12px; padding: 10px 4px; text-align: center; cursor: pointer;
    }
    .quick-item.active { border-color: var(--gold); background: rgba(245, 200, 76, 0.14); }
    .quick-item .qi-ico { font-size: 19px; display: block; margin-bottom: 3px; }
    .quick-item .qi-lbl { font-size: 10px; font-weight: 700; color: #e2e8f0; line-height: 1.2; }

    .skill-panel { display: none; }
    .skill-panel.open { display: block; }
    .hook-item {
      background: rgba(7, 13, 27, 0.72); border: 1px solid rgba(245,200,76,0.25);
      border-radius: 11px; padding: 10px; margin-top: 8px;
    }
    .hook-item strong { color: #fde68a; font-size: 13px; display: block; }
    .hook-item p { margin: 4px 0 6px; font-size: 12px; color: #cbd5e1; }
    .mini-use {
      background: #2563eb; color: #fff; border: none; border-radius: 7px;
      padding: 5px 10px; font-size: 11px; font-weight: 700; cursor: pointer;
    }

    .options-panel { display: none; margin-top: 10px; }
    .options-panel.open { display: block; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .mini-label {
      display: block; font-size: 11px; font-weight: 700; color: var(--gold);
      margin-bottom: 5px; margin-top: 8px; text-transform: uppercase;
    }

    .error { color: #f87171; font-size: 12.5px; margin-top: 8px; text-align: center; }
    .status { color: #67e8f9; font-size: 12.5px; font-weight: 700; text-align: center; margin-top: 8px; }
    canvas, video, img.thumb-prev { width: 100%; border-radius: 12px; background: #000; display: block; margin-top: 10px; }
    a.dl-btn {
      display: flex; align-items: center; justify-content: center; gap: 8px;
      padding: 13px; border-radius: 12px;
      background: linear-gradient(90deg, #059669, #10b981);
      color: #fff; font-weight: 800; text-decoration: none; margin-top: 10px; font-size: 14px;
    }

    .bottom-nav {
      position: fixed; bottom: 0; left: 50%; transform: translateX(-50%);
      width: 100%; max-width: 500px;
      background: rgba(9, 17, 36, 0.94); backdrop-filter: blur(16px);
      border-top: 1px solid rgba(255,255,255,0.1);
      display: grid; grid-template-columns: repeat(4, 1fr); padding: 8px 6px 10px; z-index: 50;
    }
    .nav-btn {
      background: none; border: none; color: #94a3b8;
      display: flex; flex-direction: column; align-items: center; gap: 3px;
      font-size: 10.5px; font-weight: 700; cursor: pointer; position: relative;
    }
    .nav-btn .ico { font-size: 18px; }
    .nav-btn.active { color: #38bdf8; }
    .nav-btn.active::after {
      content: ""; position: absolute; bottom: -8px; width: 30px; height: 3px;
      border-radius: 999px; background: linear-gradient(90deg, #22d3ee, #3b82f6);
    }
  </style>
</head>
<body>
  <div class="app-shell">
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
      </div>
    </header>

    <section class="hero">
      <div class="hero-tag">✦ 4 AI SKILLS AKTIF</div>
      <h2>Dari Ide Menjadi<br /><span>Video Tanpa Edit!</span></h2>
      <p>Suara ElevenLabs konsisten, musik latar bermelodi, plus 4 AI Skills siap pakai!</p>
    </section>

    <main class="content">
      <!-- 1. Ide Cerita Card -->
      <section class="card">
        <div class="card-head">
          <div class="card-title">💡 Ide Cerita Anda</div>
          <div class="char-count" id="charCount">0/200</div>
        </div>
        <input id="title" type="text" maxlength="200" placeholder="Misalnya: Kisah Nabi Musa dan laut merah..." />

        <div class="toggle-row">
          <div>
            <strong>🎵 Musik Latar Otomatis (BGM)</strong>
            <span>Melodi menyesuaikan horor, epik, atau cerita</span>
          </div>
          <label class="switch">
            <input id="useBgm" type="checkbox" checked />
            <span class="slider"></span>
          </label>
        </div>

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

      <!-- 2. Karakter Utama (TERPISAH) -->
      <section class="card">
        <div class="card-head">
          <div class="card-title">👤 Karakter Utama</div>
          <div class="char-count" id="charLabel">Otomatis</div>
        </div>
        <div class="char-grid">
          <div class="char-item active" data-peci="0" data-label="Otomatis">
            <span class="c-check">✓</span><span class="c-ico">✨</span>
            <div class="c-text"><strong>Otomatis</strong><span>Sesuai cerita</span></div>
          </div>
          <div class="char-item" data-peci="1" data-label="Si Peci Hitam">
            <span class="c-check">✓</span><span class="c-ico">🧒</span>
            <div class="c-text"><strong>Si Peci Hitam</strong><span>Suara anak ~10 th</span></div>
          </div>
        </div>
      </section>

      <!-- 3. Gaya Animasi Visual (TERPISAH) -->
      <section class="card">
        <div class="card-head">
          <div class="card-title">🎨 Gaya Animasi Visual</div>
          <div class="char-count" id="styleLabel">Animasi 3D</div>
        </div>
        <div class="style-grid">
          <div class="style-item bg-3d active" data-style="3D Pixar Cartoon Animation" data-label="Animasi 3D"><span class="check">✓</span><span class="emoji">🧊</span><span class="lbl">3D</span></div>
          <div class="style-item bg-anime" data-style="Anime 2D Cinematic Illustration" data-label="Anime 2D"><span class="check">✓</span><span class="emoji">✨</span><span class="lbl">Anime</span></div>
          <div class="style-item bg-cartoon" data-style="2D Colorful Cartoon Illustration" data-label="Kartun"><span class="check">✓</span><span class="emoji">😄</span><span class="lbl">Kartun</span></div>
          <div class="style-item bg-horror" data-style="3D Dark Cinematic Horror Animation" data-label="Horor"><span class="check">✓</span><span class="emoji">🌙</span><span class="lbl">Horor</span></div>
          <div class="style-item bg-action" data-style="3D Epic Action Cartoon Animation" data-label="Aksi"><span class="check">✓</span><span class="emoji">🔥</span><span class="lbl">Aksi</span></div>
        </div>
      </section>

      <!-- Tombol Generate Utama -->
      <button class="btn-generate" id="btnAuto" type="button">
        <span>⚡</span><span id="btnText">GENERATE VIDEO</span>
      </button>
      <div class="error" id="errBox"></div>
      <div class="status" id="statusBox"></div>

      <!-- 4 AI SKILLS MENU -->
      <div class="quick-grid" id="skillsMenu">
        <div class="quick-item" onclick="openSkill('hooks', this)"><span class="qi-ico">🔥</span><span class="qi-lbl">Hook Viral</span></div>
        <div class="quick-item" onclick="openSkill('translate', this)"><span class="qi-ico">🌐</span><span class="qi-lbl">Subtitle EN</span></div>
        <div class="quick-item" onclick="openSkill('thumb', this)"><span class="qi-ico">🖼️</span><span class="qi-lbl">Thumbnail</span></div>
        <div class="quick-item" onclick="toggleOptions()"><span class="qi-ico">⚙️</span><span class="qi-lbl">Durasi/Rasio</span></div>
      </div>

      <!-- Panel Skill 1: Riset Judul & Hook Viral -->
      <section class="card skill-panel" id="panel-hooks">
        <div class="card-head"><div class="card-title">🔥 Riset Judul & Hook Viral</div></div>
        <input id="hookTopic" type="text" placeholder="Ketik topik (kosongkan untuk pakai Ide Cerita di atas)" />
        <button class="btn-skill" id="btnHooks" type="button">✦ Cari 5 Judul & Hook Viral</button>
        <div id="hooksResult"></div>
      </section>

      <!-- Panel Skill 2: Terjemah & Subtitle -->
      <section class="card skill-panel" id="panel-translate">
        <div class="card-head"><div class="card-title">🌐 Rapikan Narasi & Subtitle EN</div></div>
        <textarea id="transInput" placeholder="Tempel narasi Bahasa Indonesia yang ingin dirapikan & diterjemahkan..."></textarea>
        <button class="btn-skill" id="btnTrans" type="button">✦ Rapikan & Terjemahkan</button>
        <div id="transResult" style="margin-top:10px;font-size:12.5px;color:#e2e8f0;"></div>
      </section>

      <!-- Panel Skill 3: Generator Thumbnail -->
      <section class="card skill-panel" id="panel-thumb">
        <div class="card-head"><div class="card-title">🖼️ Generator Thumbnail AI</div></div>
        <input id="thumbTopic" type="text" placeholder="Topik thumbnail (kosongkan untuk pakai Ide Cerita di atas)" />
        <button class="btn-skill" id="btnThumb" type="button">✦ Buat Thumbnail Sekarang</button>
        <img id="thumbImg" class="thumb-prev" style="display:none;" />
        <a id="thumbDl" class="dl-btn" style="display:none;" download="thumbnail-peci-ai.jpg">⬇ Unduh Thumbnail (.jpg)</a>
      </section>

      <!-- Hasil Video -->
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

    <nav class="bottom-nav">
      <button class="nav-btn active" type="button" onclick="window.scrollTo({top:0,behavior:'smooth'})"><span class="ico">🏠</span><span>Beranda</span></button>
      <button class="nav-btn" type="button" onclick="scrollToVideo()"><span class="ico">▶️</span><span>Video Saya</span></button>
      <button class="nav-btn" type="button" onclick="openSkill('hooks')"><span class="ico">🧰</span><span>AI Skills</span></button>
      <button class="nav-btn" type="button" onclick="toggleOptions()"><span class="ico">⚙️</span><span>Atur</span></button>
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
    const errBox = document.getElementById("errBox");
    const statusBox = document.getElementById("statusBox");
    const videoCard = document.getElementById("videoCard");
    const moodBadge = document.getElementById("moodBadge");
    const canvas = document.getElementById("canvas");
    const ctx = canvas.getContext("2d");
    const previewVideo = document.getElementById("previewVideo");
    const dlLink = document.getElementById("dlLink");

    titleInput.addEventListener("input", () => { charCount.textContent = titleInput.value.length + "/200"; });
    function toggleOptions() { optionsPanel.classList.toggle("open"); }
    function scrollToVideo() { if (videoCard.style.display !== "none") videoCard.scrollIntoView({ behavior: "smooth" }); }

    function openSkill(name, el) {
      document.querySelectorAll(".skill-panel").forEach(p => p.classList.remove("open"));
      document.querySelectorAll(".quick-item").forEach(q => q.classList.remove("active"));
      const target = document.getElementById("panel-" + name);
      if (target) {
        target.classList.add("open");
        if (el) el.classList.add("active");
        target.scrollIntoView({ behavior: "smooth", block: "nearest" });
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

    // SKILL #1: Hooks Viral
    document.getElementById("btnHooks").addEventListener("click", async () => {
      const topic = document.getElementById("hookTopic").value.trim() || titleInput.value.trim();
      const box = document.getElementById("hooksResult");
      if (!topic) return (box.innerHTML = '<div class="error">Isi topik atau Ide Cerita terlebih dahulu.</div>');
      const btn = document.getElementById("btnHooks");
      btn.disabled = true; btn.textContent = "⏳ Meriset hook viral...";
      try {
        const res = await fetch("/api/hooks", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic })
        });
        const data = await res.json();
        const hooks = data.hooks || [];
        box.innerHTML = hooks.map(h =>
          '<div class="hook-item"><strong>' + h.title + '</strong><p>Hook: "' + h.hook_2s + '"</p>' +
          '<button class="mini-use" onclick="useHookTitle(this)" data-t="' + (h.title || "").replace(/"/g, "&quot;") + '">Pakai Judul Ini</button></div>'
        ).join("");
      } catch (e) {
        box.innerHTML = '<div class="error">Gagal: ' + e.message + '</div>';
      }
      btn.disabled = false; btn.textContent = "✦ Cari 5 Judul & Hook Viral";
    });
    window.useHookTitle = (btn) => {
      titleInput.value = btn.getAttribute("data-t");
      charCount.textContent = titleInput.value.length + "/200";
      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // SKILL #2: Translate & Subtitle
    document.getElementById("btnTrans").addEventListener("click", async () => {
      const text = document.getElementById("transInput").value.trim();
      const box = document.getElementById("transResult");
      if (!text) return (box.innerHTML = '<div class="error">Teks narasi masih kosong.</div>');
      const btn = document.getElementById("btnTrans");
      btn.disabled = true; btn.textContent = "⏳ Merapikan & menerjemahkan...";
      try {
        const res = await fetch("/api/translate", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text })
        });
        const d = await res.json();
        box.innerHTML = '<div class="hook-item"><strong>🇮🇩 Narasi Rapi:</strong><p>' + (d.narration_id || "-") +
          '</p><strong>🇬🇧 Subtitle EN:</strong><p style="font-style:italic;">' + (d.subtitle_en || "-") + '</p></div>';
      } catch (e) {
        box.innerHTML = '<div class="error">Gagal: ' + e.message + '</div>';
      }
      btn.disabled = false; btn.textContent = "✦ Rapikan & Terjemahkan";
    });

    // SKILL #3: Thumbnail AI
    document.getElementById("btnThumb").addEventListener("click", async () => {
      const topic = document.getElementById("thumbTopic").value.trim() || titleInput.value.trim();
      const img = document.getElementById("thumbImg");
      const dl = document.getElementById("thumbDl");
      if (!topic) return alert("Isi topik atau Ide Cerita terlebih dahulu.");
      const btn = document.getElementById("btnThumb");
      btn.disabled = true; btn.textContent = "⏳ Membuat thumbnail AI...";
      img.style.display = "none"; dl.style.display = "none";
      try {
        const res = await fetch("/api/thumbnail", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic, style: selectedStyle, usePeciChar })
        });
        if (!res.ok) throw new Error(await res.text());
        const url = URL.createObjectURL(await res.blob());
        img.src = url; img.style.display = "block";
        dl.href = url; dl.style.display = "flex";
      } catch (e) {
        alert("Gagal membuat thumbnail: " + e.message);
      }
      btn.disabled = false; btn.textContent = "✦ Buat Thumbnail Sekarang";
    });

    // SKILL #4: BGM Synthesizer Bermelodi Otomatis (Lebih Jelas & Enak)
    function startAutoBgm(audioCtx, dest, mood) {
      const masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.18;
      masterGain.connect(dest);
      masterGain.connect(audioCtx.destination);

      let notes = [196, 246.94, 293.66, 246.94];
      let tempoMs = 520;
      let wave = "triangle";
      if (mood === "horror" || mood === "mystery") {
        notes = [110, 116.54, 155.56, 110];
        tempoMs = 700;
        wave = "sawtooth";
      } else if (mood === "fight" || mood === "epic") {
        notes = [146.83, 220, 293.66, 196];
        tempoMs = 340;
        wave = "sawtooth";
      } else if (mood === "happy") {
        notes = [261.63, 329.63, 392.0, 523.25];
        tempoMs = 380;
        wave = "triangle";
      }

      const filter = audioCtx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = (mood === "horror" || mood === "fight") ? 550 : 950;
      filter.connect(masterGain);

      let step = 0;
      const playNote = () => {
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const env = audioCtx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(notes[step % notes.length], now);
        env.gain.setValueAtTime(0.001, now);
        env.gain.exponentialRampToValueAtTime(0.45, now + 0.04);
        env.gain.exponentialRampToValueAtTime(0.001, now + (tempoMs / 1000) * 0.9);
        osc.connect(env);
        env.connect(filter);
        osc.start(now);
        osc.stop(now + (tempoMs / 1000));
        step++;
      };

      playNote();
      const timer = setInterval(playNote, tempoMs);
      return () => clearInterval(timer);
    }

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
      grad.addColorStop(0, colors[0]); grad.addColorStop(0.5, colors[1]); grad.addColorStop(1, colors[2]);
      ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
    }

    function drawSceneLayer(ctx, w, h, img, camera, mood, effect, p) {
      ctx.save();
      let scale = 1.06, offsetX = 0;
      if (camera === "zoom_in") scale = 1.0 + p * 0.12;
      else if (camera === "zoom_out") scale = 1.12 - p * 0.12;
      else if (camera === "pan_left") offsetX = (0.5 - p) * 32;
      else if (camera === "pan_right") offsetX = (p - 0.5) * 32;
      if (mood === "fight" || effect === "flicker") offsetX += (Math.random() - 0.5) * (mood === "fight" ? 3 : 1.5);
      if (img) {
        const dw = w * scale, dh = h * scale;
        ctx.drawImage(img, (w - dw) / 2 + offsetX, (h - dh) / 2, dw, dh);
      } else drawFallbackBg(ctx, w, h, mood);
      ctx.restore();
    }

    function drawAtmosphere(ctx, w, h, effect, mood, p, t) {
      const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.72);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, (mood === "horror" || mood === "mystery") ? "rgba(0,0,0,0.68)" : "rgba(0,0,0,0.35)");
      ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);

      if (effect === "fog" || mood === "horror") {
        ctx.fillStyle = "rgba(203, 213, 225, 0.12)";
        for (let f = 0; f < 3; f++) {
          const fx = ((t * 26 * (f + 1) + f * 190) % (w + 300)) - 150;
          ctx.beginPath(); ctx.ellipse(fx, h * (0.62 + f * 0.1), 200, 65, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (effect === "rain") {
        ctx.strokeStyle = "rgba(186, 230, 253, 0.35)"; ctx.lineWidth = 1.5; ctx.beginPath();
        for (let r = 0; r < 40; r++) {
          const rx = (r * 73 + t * 120) % w, ry = (r * 97 + t * 520) % h;
          ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 24);
        }
        ctx.stroke();
      } else if (effect === "sparks" || mood === "fight") {
        for (let k = 0; k < 14; k++) {
          ctx.fillStyle = k % 2 === 0 ? "rgba(251, 191, 36, 0.75)" : "rgba(239, 68, 68, 0.75)";
          ctx.beginPath(); ctx.arc((k * 89 + p * 180) % w, h - ((k * 71 + t * 160) % h), 2.5 + (k % 3), 0, Math.PI * 2); ctx.fill();
        }
      } else if (effect === "glow" || mood === "story" || mood === "happy") {
        for (let k = 0; k < 10; k++) {
          ctx.fillStyle = "rgba(254, 240, 138, 0.42)";
          ctx.beginPath(); ctx.arc((k * 97 + Math.sin(t + k) * 30 + w) % w, (k * 113 + Math.cos(t * 0.8 + k) * 25 + h) % h, 3, 0, Math.PI * 2); ctx.fill();
        }
      }
      const bg = ctx.createLinearGradient(0, h * 0.68, 0, h);
      bg.addColorStop(0, "rgba(0,0,0,0)"); bg.addColorStop(1, "rgba(0,0,0,0.85)");
      ctx.fillStyle = bg; ctx.fillRect(0, h * 0.68, w, h * 0.32);
    }

    function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
      const words = (text || "").split(" ");
      let line = "", lines = [];
      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + " ";
        if (ctx.measureText(testLine).width > maxWidth && n > 0) { lines.push(line.trim()); line = words[n] + " "; }
        else line = testLine;
      }
      lines.push(line.trim());
      const startY = y - ((lines.length - 1) * lineHeight) / 2;
      lines.forEach((l, i) => { ctx.strokeText(l, x, startY + i * lineHeight); ctx.fillText(l, x, startY + i * lineHeight); });
    }

    // GENERATE VIDEO (Gambar paralel + Suara TTS berurutan agar ElevenLabs konsisten!)
    btnAuto.addEventListener("click", async () => {
      errBox.textContent = ""; dlLink.style.display = "none"; previewVideo.style.display = "none";
      const title = titleInput.value.trim();
      if (!title) return (errBox.textContent = "Silakan isi Ide Cerita terlebih dahulu.");

      const customPrompt = document.getElementById("customPrompt").value.trim();
      const useBgm = document.getElementById("useBgm").checked;
      const format = document.getElementById("format").value;
      const isVertical = format === "9:16";
      canvas.width = isVertical ? 540 : 960;
      canvas.height = isVertical ? 960 : 540;

      btnAuto.disabled = true; btnText.textContent = "MEMPROSES...";
      statusBox.textContent = "1/3 Merancang naskah & adegan...";

      try {
        const genRes = await fetch("/api/generate", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, customPrompt, usePeciChar, style: selectedStyle, duration: document.getElementById("duration").value })
        });
        const data = await genRes.json();
        if (!genRes.ok) throw new Error(data.error || "Gagal membuat naskah.");

        const mood = data.mood || "story";
        const scenes = data.scenes || [];
        moodBadge.textContent = mood.toUpperCase();
        videoCard.style.display = "block"; canvas.style.display = "block";
        videoCard.scrollIntoView({ behavior: "smooth" });

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const audioCtx = new AudioCtx();
        const dest = audioCtx.createMediaStreamDestination();

        // Gambar tetap paralel (ngebut)
        statusBox.textContent = "2/3 Membuat semua gambar adegan secara paralel...";
        const sceneImages = await Promise.all(scenes.map(async (s) => {
          try {
            const r = await fetch("/api/image", {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ prompt: s.image_prompt || title, format })
            });
            return r.ok ? await loadImage(await r.blob()) : null;
          } catch (_) { return null; }
        }));

        // Suara TTS berurutan (agar ElevenLabs tidak kena limit & suara konsisten 100%)
        const audioItems = [];
        for (let i = 0; i < scenes.length; i++) {
          statusBox.textContent = "2/3 Mengisi suara adegan " + (i + 1) + "/" + scenes.length + "...";
          try {
            const r = await fetch("/api/tts", {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ text: scenes[i].narration_id || "", useKidVoice: usePeciChar })
            });
            if (!r.ok) { audioItems.push(null); continue; }
            const isNativeKid = r.headers.get("X-Kid-Voice-Native") === "1";
            const buf = await audioCtx.decodeAudioData(await r.arrayBuffer());
            audioItems.push({ buf, playbackRate: (usePeciChar && !isNativeKid) ? 1.18 : 1.0 });
          } catch (_) { audioItems.push(null); }
        }

        const stopBgm = useBgm ? startAutoBgm(audioCtx, dest, mood) : () => {};

        const canvasStream = canvas.captureStream(30);
        const combinedStream = new MediaStream([...canvasStream.getVideoTracks(), ...dest.stream.getAudioTracks()]);
        const recorder = new MediaRecorder(combinedStream, { mimeType: "video/webm" });
        const chunks = [];
        recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
        recorder.onstop = () => {
          stopBgm();
          const url = URL.createObjectURL(new Blob(chunks, { type: "video/webm" }));
          previewVideo.src = url; previewVideo.style.display = "block"; canvas.style.display = "none";
          dlLink.href = url; dlLink.style.display = "flex";
          statusBox.textContent = "✅ Selesai! Video + Musik Latar Bermelodi siap diunduh.";
          btnAuto.disabled = false; btnText.textContent = "GENERATE VIDEO";
        };

        recorder.start();
        const w = canvas.width, h = canvas.height, fadeMs = 450;

        for (let i = 0; i < scenes.length; i++) {
          const s = scenes[i], img = sceneImages[i];
          const prevImg = i > 0 ? sceneImages[i - 1] : null;
          const prevCam = i > 0 ? (scenes[i - 1].camera || "zoom_in") : "zoom_in";
          const audioItem = audioItems[i];
          const camera = s.camera || (i % 2 === 0 ? "zoom_in" : "pan_right");
          const effect = s.effect || (mood === "horror" ? "fog" : mood === "fight" ? "sparks" : "glow");
          const effectiveAudioDur = audioItem ? (audioItem.buf.duration / audioItem.playbackRate) : 4.25;
          const sceneDurationMs = Math.max(2.0, effectiveAudioDur + 0.25) * 1000;

          statusBox.textContent = "3/3 Merender adegan " + (i + 1) + "/" + scenes.length + "...";
          if (audioItem) {
            const src = audioCtx.createBufferSource();
            src.buffer = audioItem.buf; src.playbackRate.value = audioItem.playbackRate;
            src.connect(dest); src.connect(audioCtx.destination); src.start(0);
          }

          const startTime = performance.now();
          await new Promise(resolve => {
            function drawFrame() {
              const elapsedMs = performance.now() - startTime;
              const p = Math.min(1, elapsedMs / sceneDurationMs);
              const t = elapsedMs / 1000;
              ctx.clearRect(0, 0, w, h);
              if (prevImg && elapsedMs < fadeMs) {
                drawSceneLayer(ctx, w, h, prevImg, prevCam, mood, effect, 1);
                ctx.save(); ctx.globalAlpha = elapsedMs / fadeMs;
                drawSceneLayer(ctx, w, h, img, camera, mood, effect, p); ctx.restore();
              } else {
                drawSceneLayer(ctx, w, h, img, camera, mood, effect, p);
              }
              drawAtmosphere(ctx, w, h, effect, mood, p, t);
              ctx.textAlign = "center";
              ctx.font = "bold 23px sans-serif"; ctx.fillStyle = "#ffffff";
              ctx.strokeStyle = "rgba(0,0,0,0.95)"; ctx.lineWidth = 6;
              drawWrappedText(ctx, s.narration_id || "", w / 2, h - 108, w - 48, 30);
              ctx.font = "italic 16px sans-serif"; ctx.fillStyle = "#e2e8f0"; ctx.lineWidth = 4;
              drawWrappedText(ctx, s.subtitle_en || "", w / 2, h - 52, w - 48, 22);
              if (elapsedMs < sceneDurationMs) requestAnimationFrame(drawFrame);
              else resolve();
            }
            requestAnimationFrame(drawFrame);
          });
        }
        recorder.stop();
        audioCtx.close();
      } catch (e) {
        errBox.textContent = "Terjadi kesalahan: " + e.message;
        statusBox.textContent = "";
        btnAuto.disabled = false; btnText.textContent = "GENERATE VIDEO";
      }
    });
  </script>
</body>
</html>`;

    return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
};
