export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (request.method === "GET") {
      return new Response(`<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#111827">
<title>Peci AI Studio</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0b1220;color:#f8fafc;font-family:system-ui,-apple-system,Segoe UI,sans-serif}
main{width:min(720px,100%);margin:auto;padding:20px 16px 40px}
header{text-align:center;padding:18px 8px 22px}h1{margin:0 0 8px;font-size:28px}header p{margin:0;color:#aab6ca;font-size:14px}
.card{background:#151f32;border:1px solid #26344d;border-radius:16px;padding:16px;margin:12px 0}
label{display:block;font-weight:650;margin:0 0 8px}
input,textarea,select{width:100%;background:#0c1526;color:#fff;border:1px solid #34445f;border-radius:10px;padding:13px;font:inherit;margin-bottom:14px}
textarea{min-height:92px;resize:vertical}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
button{width:100%;border:0;border-radius:11px;padding:14px;background:#f4b942;color:#171717;font-weight:750;font-size:16px}
#hasil{white-space:pre-wrap;overflow-wrap:anywhere;color:#e5edf9;line-height:1.55}
.small{font-size:12px;color:#9eabc0;margin-top:12px}
@media(max-width:420px){.grid{grid-template-columns:1fr}}
</style>
</head>
<body><main>
<header><h1>🎬 Peci AI Studio</h1><p>Ruang sederhana untuk menyiapkan prompt video AI dari HP Android.</p></header>
<section class="card">
<label for="ide">1. Ide atau judul video</label>
<input id="ide" placeholder="Contoh: Kisah Nabi Musa dan laut terbelah">
<label for="arahan">2. Prompt tambahan (opsional)</label>
<textarea id="arahan" placeholder="Tuliskan detail adegan, gaya visual, tokoh, atau narasi..."></textarea>
<div class="grid">
<div><label for="durasi">Durasi</label><select id="durasi"><option>5 detik</option><option selected>10 detik</option><option>15 detik</option><option>20 detik</option><option>25 detik</option><option>30 detik</option></select></div>
<div><label for="rasio">Rasio video</label><select id="rasio"><option selected>9:16 Vertikal</option><option>16:9 Horizontal</option><option>1:1 Persegi</option></select></div>
</div>
<label for="resolusi">Resolusi target</label>
<select id="resolusi"><option>144p</option><option>240p</option><option>360p</option><option>480p</option><option selected>720p</option><option>1080p</option></select>
<button id="buat">Buat prompt video</button>
</section>
<section class="card"><label>Hasil prompt</label><div id="hasil">Prompt yang dibuat akan tampil di sini.</div><button id="salin" style="margin-top:14px;background:#334766;color:white">Salin prompt</button><p class="small">Catatan: versi awal ini menyusun prompt teks, belum menghasilkan atau mengekspor MP4. Pembuatan video memerlukan layanan AI video dan integrasi API tersendiri.</p></section>
</main>
<script>
const $=id=>document.getElementById(id);
$("buat").addEventListener("click",()=>{
 const ide=$("ide").value.trim(), arahan=$("arahan").value.trim();
 if(!ide){$("ide").focus();$("hasil").textContent="Isi ide atau judul video terlebih dahulu.";return}
 $("hasil").textContent=[
 "Buat video berdasarkan ide: "+ide,
 arahan ? "Arahan tambahan: "+arahan : "",
 "Durasi: "+$("durasi").value,
 "Rasio: "+$("rasio").value,
 "Resolusi target: "+$("resolusi").value,
 "Visual harus jelas, konsisten, menarik, dan sesuai durasi. Susun adegan dengan alur yang mudah dipahami."
 ].filter(Boolean).join("\\n\\n");
});
$("salin").addEventListener("click",async()=>{
 const t=$("hasil").textContent;
 try{await navigator.clipboard.writeText(t);$("salin").textContent="Tersalin!";setTimeout(()=>$("salin").textContent="Salin prompt",1600)}
 catch(e){$("salin").textContent="Tidak bisa menyalin";}
});
</script></body></html>`, {
        headers: { "content-type": "text/html; charset=utf-8" }
      });
    }

    return new Response("Metode tidak didukung.", { status: 405 });
  }
};
