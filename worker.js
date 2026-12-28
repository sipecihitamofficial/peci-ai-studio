const PAGE = String.raw`<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Peci AI Studio</title>
<style>
:root{--bg:#090b12;--panel:#131722;--gold:#d8b56d;--muted:#9299a9;--line:#292f3d}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:#f5f5f7;font-family:Arial,sans-serif}
header{padding:25px 18px;text-align:center;border-bottom:1px solid var(--line);background:#10131c}
.logo{font-size:27px;font-weight:800;color:var(--gold);letter-spacing:1px}
header p{color:var(--muted);font-size:13px;margin:8px 0 0}
main{max-width:850px;margin:25px auto;padding:0 15px 50px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:19px;margin-bottom:16px}
h2{font-size:16px;margin:0 0 16px;color:var(--gold)}
label{display:block;font-size:13px;color:#c6cad4;margin:13px 0 7px}
input,textarea,select{width:100%;background:#0c1019;color:white;border:1px solid #303748;border-radius:9px;padding:12px;font-size:14px;outline:none}
textarea{min-height:85px;resize:vertical}
select{appearance:auto}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
button{border:0;border-radius:10px;padding:12px 16px;font-weight:700;cursor:pointer}
.primary{width:100%;background:linear-gradient(110deg,#f0d18c,#b68a3f);color:#17120a;font-size:16px;padding:16px;margin-top:17px}
.secondary{background:#242b3a;color:#eee}
.small{font-size:12px;color:var(--muted);line-height:1.6}
#status{font-size:13px;color:var(--gold);margin-top:12px;text-align:center}
#result{white-space:pre-wrap;line-height:1.65;font-size:14px;background:#0b0f18;border:1px solid var(--line);border-radius:10px;padding:15px;min-height:100px;overflow-wrap:anywhere}
.scene{border:1px solid var(--line);border-radius:12px;padding:13px;margin:12px 0;background:#0d111b}
.scenehead{display:flex;justify-content:space-between;align-items:center;color:var(--gold);font-size:13px}
.actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.actions button{flex:1}
@media(max-width:550px){.grid{grid-template-columns:1fr}main{margin-top:15px}.card{padding:15px}}
</style>
</head>
<body>
<header>
 <div class="logo">✦ PECI AI STUDIO</div>
 <p>Studio kreatif AI untuk membuat konsep video dengan mudah</p>
</header>
<main>
 <section class="card">
  <h2>01 · IDE VIDEO</h2>
  <label>Judul atau ide cerita *</label>
  <textarea id="idea" placeholder="Contoh: Kisah anak yang tidak pernah menyerah dalam berdoa..."></textarea>
  <div class="grid">
   <div><label>Genre</label>
    <select id="genre">
     <option>Islami dan edukasi</option><option>Petualangan</option><option>Drama keluarga</option><option>Motivasi</option><option>Komedi</option><option>Fantasi</option><option>Sejarah</option><option>Horor ringan</option>
    </select>
   </div>
   <div><label>Durasi video</label>
    <select id="duration"><option>15 detik</option><option>30 detik</option><option>1 menit</option><option>3 menit</option><option>5 menit</option><option>10 menit</option></select>
   </div>
   <div><label>Rasio video</label>
    <select id="ratio"><option>9:16 Vertikal</option><option>16:9 Horizontal</option><option>1:1 Persegi</option></select>
   </div>
   <div><label>Target penonton</label>
    <select id="audience"><option>Anak-anak dan keluarga</option><option>Remaja</option><option>Dewasa</option><option>Semua usia</option></select>
   </div>
  </div>
 </section>

 <section class="card">
  <h2>02 · GAYA VISUAL</h2>
  <label>Template cerita</label>
  <select id="template">
   <option>Storytelling langsung tanpa storyboard</option>
   <option>Storyboard per adegan</option>
   <option>Film pendek dengan alur cerita</option>
   <option>Video edukasi</option>
   <option>Video motivasi</option>
   <option>Dokumenter naratif</option>
   <option>Video promosi</option>
  </select>
  <label>Gaya visual</label>
  <select id="visual">
   <option>Animasi 3D</option>
   <option>Kartun 3D</option>
   <option>3D realistis</option>
   <option>Animasi 2D</option>
   <option>Kartun 2D</option>
   <option>Anime 2D</option>
   <option>Anime 3D</option>
   <option>Hybrid 2D dan 3D</option>
   <option>Hybrid anime 2D dan 3D</option>
   <option>Live action realistis</option>
   <option>Gaya campuran lainnya</option>
  </select>
  <label>Karakter utama</label>
  <input id="character" placeholder="Contoh: Si Peci Hitam, anak laki-laki memakai peci hitam">
  <label>Referensi karakter atau visual (opsional)</label>
  <textarea id="reference" placeholder="Jelaskan ciri karakter atau gambar referensi yang ingin dipertahankan."></textarea>
  <label>Detail visual tambahan (opsional)</label>
  <textarea id="visualExtra" placeholder="Contoh: warna hangat, latar desa, gerakan kamera bervariasi..."></textarea>
 </section>

 <section class="card">
  <h2>03 · AUDIO DAN TEKS</h2>
  <div class="grid">
   <div><label>Karakter suara</label>
    <select id="voice"><option>Narator anak laki-laki</option><option>Narator laki-laki dewasa</option><option>Narator perempuan dewasa</option><option>Suara lembut dan tenang</option><option>Suara tegas dan bersemangat</option><option>Tanpa narasi</option></select>
   </div>
   <div><label>Subtitle</label>
    <select id="subtitle"><option>Bahasa Indonesia</option><option>Bahasa Inggris</option><option>Dua bahasa</option><option>Tanpa subtitle</option></select>
   </div>
  </div>
  <label>Musik latar</label>
  <select id="music"><option>Musik lembut dan menyentuh</option><option>Musik dramatis</option><option>Musik ceria</option><option>Musik petualangan</option><option>Tanpa musik</option></select>
 </section>

 <section class="card">
  <h2>04 · EDITOR ADEGAN</h2>
  <p class="small">Kamu bisa menambahkan atau mengubah adegan. AI juga akan membuat rancangan adegan dari ide ceritamu.</p>
  <div id="scenes"></div>
  <button class="secondary" id="addScene" type="button">＋ Tambah adegan</button>
 </section>

 <section class="card">
  <h2>05 · GENERATE</h2>
  <p class="small">AI akan menyusun cerita, narasi, urutan adegan, arahan visual, dan prompt produksi berdasarkan ide yang kamu masukkan.</p>
  <button class="primary" id="generate">✦ GENERATE</button>
  <div id="status"></div>
 </section>

 <section class="card">
  <h2>HASIL GENERATE</h2>
  <div id="result">Hasil rancangan video akan tampil di sini.</div>
  <div class="actions">
   <button class="secondary" id="copy">Salin hasil</button>
   <button class="secondary" id="download">Unduh TXT</button>
   <button class="secondary" id="save">Simpan proyek</button>
   <button class="secondary" id="load">Buka proyek</button>
  </div>
 </section>
</main>
<script>
const $=id=>document.getElementById(id);
let sceneCount=0;
function addScene(data={}){
 sceneCount++;
 const box=document.createElement("div");
 box.className="scene";
 box.innerHTML='<div class="scenehead"><b>ADEGAN '+sceneCount+'</b><button class="secondary remove" type="button">Hapus</button></div>'+
 '<label>Deskripsi adegan</label><textarea class="svisual" placeholder="Apa yang terlihat?">'+(data.visual||"")+'</textarea>'+
 '<label>Aksi atau gerakan</label><textarea class="saction" placeholder="Apa yang terjadi dalam adegan?">'+(data.action||"")+'</textarea>'+
 '<label>Narasi</label><textarea class="snarration" placeholder="Kalimat narator...">'+(data.narration||"")+'</textarea>'+
 '<label>Gerakan kamera</label><input class="scamera" placeholder="Contoh: close-up, wide shot, kamera mengikuti karakter" value="'+(data.camera||"")+'">';
 box.querySelector(".remove").onclick=()=>box.remove();
 $("scenes").appendChild(box);
}
$("addScene").onclick=()=>addScene();
function getScenes(){
 return [...document.querySelectorAll(".scene")].map((s,i)=>({
  nomor:i+1,
  visual:s.querySelector(".svisual").value,
  aksi:s.querySelector(".saction").value,
  narasi:s.querySelector(".snarration").value,
  kamera:s.querySelector(".scamera").value
 }));
}
function collect(){
 return {
  idea:$("idea").value.trim(),
  genre:$("genre").value,
  duration:$("duration").value,
  ratio:$("ratio").value,
  audience:$("audience").value,
  template:$("template").value,
  visual:$("visual").value,
  character:$("character").value,
  reference:$("reference").value,
  visualExtra:$("visualExtra").value,
  voice:$("voice").value,
  subtitle:$("subtitle").value,
  music:$("music").value,
  scenes:getScenes()
 };
}
$("generate").onclick=async()=>{
 const data=collect();
 if(!data.idea){$("status").textContent="Masukkan judul atau ide cerita terlebih dahulu.";return}
 $("generate").disabled=true;
 $("generate").textContent="SEDANG MEMBUAT...";
 $("status").textContent="AI sedang menyusun rancangan videomu. Mohon tunggu...";
 try{
  const res=await fetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});
  const json=await res.json();
  if(!res.ok)throw new Error(json.error||"Gagal menghubungi AI.");
  $("result").textContent=json.output||"AI tidak memberikan hasil.";
  $("status").textContent="Selesai! Rancangan video berhasil dibuat.";
 }catch(e){$("status").textContent="Terjadi kesalahan: "+e.message}
 finally{$("generate").disabled=false;$("generate").textContent="✦ GENERATE"}
};
$("copy").onclick=async()=>{
 const t=$("result").textContent;
 try{await navigator.clipboard.writeText(t);$("status").textContent="Hasil berhasil disalin."}
 catch(e){$("status").textContent="Tidak bisa menyalin otomatis. Pilih dan salin teks hasil."}
};
$("download").onclick=()=>{
 const blob=new Blob([$("result").textContent],{type:"text/plain;charset=utf-8"});
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="hasil-peci-ai-studio.txt";a.click();URL.revokeObjectURL(a.href);
};
$("save").onclick=()=>{
 localStorage.setItem("peci_ai_project",JSON.stringify(collect()));
 $("status").textContent="Proyek tersimpan di perangkat ini.";
};
$("load").onclick=()=>{
 const raw=localStorage.getItem("peci_ai_project");
 if(!raw){$("status").textContent="Belum ada proyek tersimpan di perangkat ini.";return}
 const d=JSON.parse(raw);
 for(const k of ["idea","genre","duration","ratio","audience","template","visual","character","reference","visualExtra","voice","subtitle","music"])if(d[k]!==undefined)$(k).value=d[k];
 $("scenes").innerHTML="";sceneCount=0;(d.scenes||[]).forEach(addScene);
 $("status").textContent="Proyek berhasil dibuka.";
};
addScene();
</script>
</body>
</html>`;

const ACCOUNT_ID = "62e14a76bdb5a1e50f02700e073e4b1a";
const MODEL = "@cf/zai-org/glm-4.7-flash";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/generate") {
      if (request.method !== "POST") {
        return json({ error: "Metode tidak diizinkan." }, 405);
      }

      if (!env.CLOUDFLARE_AI_TOKEN) {
        return json({
          error: "Token AI belum terpasang. Periksa rahasia CLOUDFLARE_AI_TOKEN di Cloudflare Worker."
        }, 500);
      }

      let data;
      try {
        const raw = await request.text();
        if (raw.length > 30000) {
          return json({ error: "Data terlalu besar. Kurangi teks yang dimasukkan." }, 413);
        }
        data = JSON.parse(raw);
      } catch {
        return json({ error: "Data yang dikirim tidak valid." }, 400);
      }

      if (!data.idea || !String(data.idea).trim()) {
        return json({ error: "Judul atau ide cerita wajib diisi." }, 400);
      }

      const systemPrompt = `
Kamu adalah Peci AI Studio, asisten kreatif profesional untuk membuat rancangan video.
Tugasmu adalah mengubah ide sederhana pengguna menjadi rancangan produksi video yang jelas, menarik, runtut, dan siap digunakan di aplikasi pembuat video AI.

Gunakan bahasa Indonesia yang alami.
Jangan mengaku telah membuat gambar, suara, video, atau file MP4. Kamu hanya membuat rancangan teks dan prompt produksi.
Perhatikan durasi yang diminta. Buat jumlah adegan yang masuk akal dan narasi yang sesuai durasi.
Jangan membuat dialog karakter jika pengguna meminta hanya satu narator.
Jika tema kisah nabi atau tokoh suci, jangan menggambarkan wajah nabi secara langsung. Hormati konteks keagamaan.
Pertahankan konsistensi karakter, pakaian, bentuk tubuh, warna, dan lingkungan pada seluruh adegan.
Setiap adegan harus punya deskripsi visual, aksi, gerakan kamera, narasi, dan prompt visual yang rinci.
Hindari pengulangan adegan dan narasi.
Akhiri dengan kesimpulan atau pesan yang sesuai cerita jika cocok.

Susun hasil dengan format:
JUDUL VIDEO
KONSEP CERITA
HOOK PEMBUKA
DESKRIPSI KARAKTER
ARAHAN GAYA VISUAL
NASKAH NARASI LENGKAP
DAFTAR ADEGAN (nomor, durasi perkiraan, visual, aksi, kamera, narasi, prompt visual)
ARAHAN AUDIO DAN MUSIK
ARAHAN SUBTITLE
PENUTUP
`;

      const userPrompt = `
Buat rancangan video berdasarkan data berikut:

IDE/JUDUL: ${data.idea}
GENRE: ${data.genre || "Bebas"}
DURASI: ${data.duration || "1 menit"}
RASIO: ${data.ratio || "9:16 Vertikal"}
TARGET PENONTON: ${data.audience || "Semua usia"}
TEMPLATE: ${data.template || "Storytelling"}
GAYA VISUAL: ${data.visual || "Animasi 3D"}
KARAKTER UTAMA: ${data.character || "Tentukan sesuai cerita"}
REFERENSI KARAKTER: ${data.reference || "Tidak ada"}
DETAIL VISUAL TAMBAHAN: ${data.visualExtra || "Tidak ada"}
KARAKTER SUARA: ${data.voice || "Narator"}
SUBTITLE: ${data.subtitle || "Bahasa Indonesia"}
MUSIK: ${data.music || "Sesuai suasana cerita"}

ADEGAN YANG SUDAH DIISI PENGGUNA:
${JSON.stringify(data.scenes || [], null, 2)}

Gunakan adegan yang diberikan sebagai arahan awal. Kembangkan dan rapikan agar menjadi cerita yang utuh.
`;

      try {
        const response = await fetch(
          "https://api.cloudflare.com/client/v4/accounts/" +
          ACCOUNT_ID + "/ai/run/" + MODEL,
          {
            method: "POST",
            headers: {
              "Authorization": "Bearer " + env.CLOUDFLARE_AI_TOKEN,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userPrompt }
              ],
              max_tokens: 7000,
              temperature: 0.7
            })
          }
        );

        const result = await response.json();

        if (!response.ok || result.success === false) {
          const message = result.errors?.[0]?.message || "Layanan AI sedang bermasalah.";
          return json({ error: message }, response.status || 502);
        }

        const output =
          result.result?.response ||
          result.result?.choices?.[0]?.message?.content ||
          result.choices?.[0]?.message?.content ||
          result.output_text ||
          "";

        if (!output) {
          return json({ error: "AI tidak mengembalikan teks. Silakan coba lagi." }, 502);
        }

        return json({ output });
      } catch (error) {
        return json({
          error: "Gagal menghubungi Cloudflare AI: " + error.message
        }, 502);
      }
    }

    if (url.pathname === "/" || url.pathname === "/index.html") {
      return new Response(PAGE, {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store"
        }
      });
    }

    return new Response("Peci AI Studio - Halaman tidak ditemukan", { status: 404 });
  }
};
