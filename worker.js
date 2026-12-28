const PAGE = String.raw`<!DOCTYPE html>

<html lang="id">  
<head>  
<meta charset="UTF-8">  
<meta name="viewport" content="width=device-width,initial-scale=1">  
<meta name="theme-color" content="#10131c">  
<title>PECI AI STUDIO V5</title>  
<style>  
:root{--bg:#10131c;--panel:#191e2b;--panel2:#222a39;--gold:#d7ae62;--text:#f5f2eb;--muted:#9ba5b5;--line:#30394a;--green:#67d6a0}  
*{box-sizing:border-box}  
body{margin:0;background:var(--bg);color:var(--text);font-family:Inter,Arial,sans-serif}  
button,input,textarea,select{font:inherit}  
button{cursor:pointer}  
.app{max-width:1120px;margin:auto;padding:20px}  
header{display:flex;align-items:center;justify-content:space-between;padding:12px 0 25px;border-bottom:1px solid var(--line)}  
.brand{display:flex;align-items:center;gap:12px;font-weight:900;letter-spacing:1px}  
.logo{width:42px;height:42px;background:linear-gradient(135deg,#f0d18b,#a97932);color:#171717;border-radius:13px;display:grid;place-items:center;font-size:21px}  
.version{font-size:10px;color:var(--gold);letter-spacing:2px;margin-top:5px}  
.pill{border:1px solid #59634e;color:var(--green);padding:7px 11px;border-radius:30px;font-size:11px}  
.hero{padding:38px 0 25px}  
.eyebrow{color:var(--gold);font-size:11px;letter-spacing:3px;font-weight:bold}  
h1{font-size:clamp(30px,6vw,51px);line-height:1.08;margin:12px 0}  
.hero p{color:var(--muted);line-height:1.7;max-width:650px}  
.section{margin:25px 0}  
.section-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:13px;gap:10px}  
h2{font-size:16px;margin:0}  
.number{color:var(--gold);font-size:11px;letter-spacing:2px}  
.panel{background:var(--panel);border:1px solid var(--line);border-radius:17px;padding:17px;margin-bottom:15px}  
label{display:block;font-size:12px;color:#c6ced9;margin-bottom:8px}  
input,textarea,select{width:100%;background:#111722;border:1px solid var(--line);border-radius:11px;color:var(--text);padding:13px;outline:none}  
input:focus,textarea:focus,select:focus{border-color:var(--gold)}  
textarea{resize:vertical;line-height:1.6}  
.field{margin-bottom:16px}  
.field:last-child{margin-bottom:0}  
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}  
.choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}  
.choice{border:1px solid var(--line);background:#151b27;color:var(--text);border-radius:12px;padding:13px;text-align:left;min-height:75px}  
.choice strong{display:block;font-size:13px;margin-bottom:5px}  
.choice small{display:block;color:var(--muted);font-size:11px;line-height:1.4}  
.choice.active{border-color:var(--gold);background:#30291e}  
.template-icon{font-size:21px;margin-bottom:7px}  
.row{display:flex;gap:10px;align-items:center}  
.row>*{flex:1}  
.primary{width:100%;border:0;border-radius:13px;padding:17px;background:linear-gradient(110deg,#f0d18b,#b9853e);color:#171717;font-weight:900;letter-spacing:1.5px;font-size:16px}  
.secondary{border:1px solid var(--line);border-radius:10px;background:var(--panel2);color:var(--text);padding:11px 14px}  
.gold{color:var(--gold)}  
.hint{font-size:11px;color:var(--muted);line-height:1.6;margin-top:8px}  
.scene{border:1px solid var(--line);background:#151b27;border-radius:13px;padding:14px;margin:12px 0}  
.scene-title{display:flex;justify-content:space-between;align-items:center;margin-bottom:13px}  
.scene-title strong{color:var(--gold);font-size:12px}  
.scene textarea{margin-bottom:9px;min-height:65px}  
.output{white-space:pre-wrap;line-height:1.65;font-size:12px;color:#dce3ed;background:#111722;padding:15px;border-radius:12px;max-height:500px;overflow:auto}  
.actions{display:grid;grid-template-columns:repeat(2,1fr);gap:9px;margin-top:12px}  
footer{text-align:center;color:var(--muted);font-size:10px;padding:30px 0}  
.hidden{display:none}  
@media(min-width:700px){.choices{grid-template-columns:repeat(4,minmax(0,1fr))}.templates{grid-template-columns:repeat(4,minmax(0,1fr))}.app{padding:28px}.grid{grid-template-columns:repeat(3,minmax(0,1fr))}}  
@media(max-width:420px){.app{padding:14px}.panel{padding:13px}.choice{padding:10px}.actions{grid-template-columns:1fr 1fr}}  
</style>  
</head>  
<body>  
<div class="app">  
<header>  
 <div class="brand"><div class="logo">✦</div><div>PECI AI STUDIO<div class="version">AI VIDEO CREATOR · V5</div></div></div>  
 <span class="pill">CREATOR WORKSPACE</span>  
</header>  <section class="hero">  
 <div class="eyebrow">YOUR STORY. YOUR WORLD.</div>  
 <h1>Ubah ide menjadi<br><span class="gold">dunia cerita.</span></h1>  
 <p>Tulis judul, pilih dunia cerita, tentukan karakter, lalu biarkan AI membantu menyusun rancangan produksimu.</p>  
</section>  <section class="section">  
 <div class="section-head"><h2><span class="number">01</span> IDE CERITA</h2></div>  
 <div class="panel">  
  <div class="field">  
   <label>Judul atau ide cerita</label>  
   <textarea id="idea" rows="3" placeholder="Contoh: Seorang anak menemukan kerajaan tersembunyi di balik hutan misterius..."></textarea>  
  </div>  
  <div class="field">  
   <label>Genre cerita</label>  
   <select id="genre">  
    <option>Otomatis mengikuti ide cerita</option>  
    <option>Sejarah</option><option>Kerajaan dan istana</option>  
    <option>Drama China kerajaan</option><option>Drama China modern</option>  
    <option>Kehidupan modern</option><option>Romansa dan keluarga</option>  
    <option>Fantasi dan kultivasi</option><option>Reinkarnasi dan perjalanan waktu</option>  
    <option>Balas dendam dan pengkhianatan</option>  
    <option>Aksi dan petualangan</option><option>Horor dan misteri</option>  
    <option>Islami</option><option>Dongeng anak</option>  
    <option>Motivasi dan edukasi</option><option>Dokumenter</option>  
    <option>Fakta unik</option>  
   </select>  
  </div>  
  <div class="grid">  
   <div class="field"><label>Durasi video</label><select id="duration"><option>15 detik</option><option>30 detik</option><option>1 menit</option><option>3 menit</option><option>5 menit</option><option>10 menit</option><option>15 menit</option><option>20 menit</option><option>30 menit</option></select></div>  
   <div class="field"><label>Format</label><select id="ratio"><option>9:16 Vertikal</option><option>16:9 Horizontal</option><option>1:1 Persegi</option></select></div>  
   <div class="field"><label>Target penonton</label><select id="audience"><option>Penonton umum</option><option>Anak-anak</option><option>Remaja</option><option>Dewasa</option><option>Keluarga</option></select></div>  
  </div>  
 </div>  
</section>  <section class="section">  
 <div class="section-head"><h2><span class="number">02</span> TEMPLATE DUNIA CERITA</h2></div>  
 <div class="choices templates" id="templates">  
  <button class="choice active" data-value="Sejarah dan peradaban"><div class="template-icon">🏛️</div><strong>Sejarah</strong><small>Peradaban dan tokoh masa lampau</small></button>  
  <button class="choice" data-value="Kerajaan dan istana"><div class="template-icon">👑</div><strong>Kerajaan</strong><small>Istana, raja dan perebutan takhta</small></button>  
  <button class="choice" data-value="Drama China kerajaan"><div class="template-icon">🏯</div><strong>Dracin kerajaan</strong><small>Kostum dan dunia kekaisaran</small></button>  
  <button class="choice" data-value="Drama China modern"><div class="template-icon">🌆</div><strong>Dracin modern</strong><small>Kehidupan kota dan keluarga</small></button>  
  <button class="choice" data-value="Kehidupan masa kini"><div class="template-icon">🏙️</div><strong>Masa kini</strong><small>Kehidupan sehari-hari</small></button>  
  <button class="choice" data-value="Fantasi dan kultivasi"><div class="template-icon">🐉</div><strong>Fantasi</strong><small>Sihir, kultivasi dan dunia lain</small></button>  
  <button class="choice" data-value="Masa depan futuristik"><div class="template-icon">🚀</div><strong>Masa depan</strong><small>Robot dan teknologi canggih</small></button>  
  <button class="choice" data-value="Horor dan misteri"><div class="template-icon">🌑</div><strong>Horor</strong><small>Misteri dan ketegangan</small></button>  
  <button class="choice" data-value="Dongeng anak"><div class="template-icon">🧸</div><strong>Dongeng</strong><small>Petualangan ramah anak</small></button>  
  <button class="choice" data-value="Petualangan"><div class="template-icon">🧭</div><strong>Petualangan</strong><small>Perjalanan dan penemuan</small></button>  
  <button class="choice" data-value="Anime"><div class="template-icon">🌸</div><strong>Anime</strong><small>Dunia anime dan karakter unik</small></button>  
  <button class="choice" data-value="Dokumenter"><div class="template-icon">🎥</div><strong>Dokumenter</strong><small>Fakta dan kejadian nyata</small></button>  
 </div>  
</section>  <section class="section">  
 <div class="section-head"><h2><span class="number">03</span> KARAKTER DAN GAYA VISUAL</h2></div>  
 <div class="panel">  
  <div class="field"><label>Karakter utama</label><select id="character"><option>AI menentukan sesuai cerita</option><option>Anak laki-laki</option><option>Anak perempuan</option><option>Remaja laki-laki</option><option>Remaja perempuan</option><option>Laki-laki dewasa</option><option>Perempuan dewasa</option><option>Raja atau bangsawan</option><option>Pendekar atau prajurit</option><option>Karakter hewan</option><option>Karakter buatan sendiri</option></select></div>  
  <div class="field"><label>Referensi karakter / ciri khusus</label><textarea id="reference" rows="2" placeholder="Deskripsikan karakter atau gunakan gambar referensi pada tahap produksi..."></textarea></div>  
  <div class="field"><label>Gaya visual</label><select id="visual"><option>Kartun 3D</option><option>Animasi 3D</option><option>3D realistis</option><option>Animasi 2D</option><option>Kartun 2D</option><option>Anime 2D</option><option>Anime 3D</option><option>Hybrid 2D + 3D</option><option>Hybrid Anime 2D + 3D</option><option>Live-action realistis</option><option>Drama China realistis</option><option>Buku cerita</option><option>Komik bergerak</option><option>Clay animation</option><option>Stop motion</option><option>Dokumenter realistis</option><option>Gaya campuran</option></select></div>  
  <div class="grid">  
   <div class="field"><label>Suara narator</label><select id="voice"><option>Narator anak laki-laki</option><option>Narator laki-laki dewasa</option><option>Narator perempuan dewasa</option><option>Dokumenter profesional</option><option>Dialog antar karakter</option><option>Tanpa narasi</option></select></div>  
   <div class="field"><label>Subtitle</label><select id="subtitle"><option>Bahasa Indonesia</option><option>Bahasa Inggris</option><option>Dua bahasa</option><option>Tanpa subtitle</option></select></div>  
   <div class="field"><label>Musik</label><select id="music"><option>Musik sesuai suasana</option><option>Musik lembut</option><option>Musik dramatis</option><option>Musik petualangan</option><option>Tanpa musik</option></select></div>  
  </div>  
 </div>  
</section>  <section class="section">  
 <div class="section-head"><h2><span class="number">04</span> PROMPT VISUAL TAMBAHAN</h2><span class="pill">OPSIONAL</span></div>  
 <div class="panel">  
  <label>Arahan visual khusus untuk AI</label>  
  <textarea id="extra" rows="4" placeholder="Contoh: Tampilkan istana megah di atas pegunungan, kabut bergerak, ribuan lentera menyala, kamera mendekat perlahan ke gerbang istana..."></textarea>  
  <div class="hint">Tuliskan lokasi, pakaian, ekspresi, suasana, pencahayaan, gerakan kamera, detail karakter, atau adegan khusus yang kamu inginkan.</div>  
 </div>  
</section>  <section class="section">  
 <div class="section-head"><h2><span class="number">05</span> EDITOR ADEGAN</h2><button class="secondary" id="addScene">＋ Tambah adegan</button></div>  
 <div class="hint">Kamu boleh menggunakan rancangan otomatis atau mengedit setiap adegan secara terpisah.</div>  
 <div id="scenes"></div>  
</section>  <section class="section">  
 <div class="section-head"><h2><span class="number">06</span> HASIL RANCANGAN</h2></div>  
 <div class="panel">  
  <div class="hint" style="margin-bottom:12px">Prompt produksi yang disusun dari pengaturan dan arahanmu.</div>  
  <button class="primary" id="generate">✦ GENERATE</button>  
  <div id="outputArea" class="hidden" style="margin-top:17px">  
   <div class="output" id="output"></div>  
   <div class="actions">  
    <button class="secondary" id="copy">SALIN PROMPT</button>  
    <button class="secondary" id="download">UNDUH TXT</button>  
    <button class="secondary" id="save">SIMPAN PROYEK</button>  
    <button class="secondary" id="load">BUKA PROYEK</button>  
   </div>  
  </div>  
 </div>  
</section>  
<footer>PECI AI STUDIO V5 · YOUR STORY, YOUR VISUAL WORLD</footer>  
</div>  <script>  
const $=id=>document.getElementById(id);  
let selectedTemplate="Sejarah dan peradaban";  
let sceneCount=0;  
let scenes=[];  
let lastPrompt="";  
  
document.querySelectorAll("#templates .choice").forEach(btn=>{  
 btn.addEventListener("click",()=>{  
  document.querySelectorAll("#templates .choice").forEach(x=>x.classList.remove("active"));  
  btn.classList.add("active");  
  selectedTemplate=btn.dataset.value;  
 });  
});  
  
function addScene(data={}){  
 sceneCount++;  
 const id=sceneCount;  
 const div=document.createElement("div");  
 div.className="scene";  
 div.dataset.id=id;  
 div.innerHTML='<div class="scene-title"><strong>ADEGAN '+id+'</strong><button class="secondary remove">HAPUS</button></div>'+  
 '<label>Visual / lokasi</label><textarea class="sv" placeholder="Gambarkan lokasi dan suasana..."></textarea>'+  '<label>Aksi karakter</label><textarea class="sa" placeholder="Apa yang dilakukan karakter..."></textarea>'+
'<label>Narasi / dialog</label><textarea class="sn" placeholder="Tuliskan narasi atau dialog..."></textarea>'+
'<label>Arahan kamera</label><textarea class="sc" placeholder="Sudut kamera dan gerakannya..."></textarea>';
div.querySelector(".sv").value=data.visual||"";
div.querySelector(".sa").value=data.action||"";
div.querySelector(".sn").value=data.narration||"";
div.querySelector(".sc").value=data.camera||"";
div.querySelector(".remove").onclick=()=>{div.remove();collectScenes()};
$("scenes").appendChild(div);
collectScenes();
}
function collectScenes(){
scenes=[...document.querySelectorAll(".scene")].map((el,i)=>({
title:"Adegan "+(i+1),
visual:el.querySelector(".sv").value,
action:el.querySelector(".sa").value,
narration:el.querySelector(".sn").value,
camera:el.querySelector(".sc").value
}));
}
$("addScene").onclick=()=>addScene();
addScene();addScene();

function val(id){return $(id).value.trim()}
function generate(){
const idea=val("idea");
if(!idea){alert("Masukkan judul atau ide cerita terlebih dahulu.");$("idea").focus();return}
collectScenes();
let p=[];
p.push("PECI AI STUDIO V5 — RANCANGAN PRODUKSI VIDEO");
p.push("JUDUL / IDE: "+idea);
p.push("GENRE: "+val("genre"));
p.push("TEMPLATE DUNIA: "+selectedTemplate);
p.push("DURASI: "+val("duration"));
p.push("FORMAT: "+val("ratio"));
p.push("PENONTON: "+val("audience"));
p.push("KARAKTER UTAMA: "+val("character"));
p.push("REFERENSI KARAKTER: "+(val("reference")||"AI menentukan berdasarkan cerita"));
p.push("GAYA VISUAL: "+val("visual"));
p.push("SUARA: "+val("voice"));
p.push("SUBTITLE: "+val("subtitle"));
p.push("MUSIK: "+val("music"));
p.push("");
p.push("TUGAS AI:");
p.push("Kembangkan ide menjadi cerita utuh yang menarik dan runtut. Buat pembukaan yang kuat, konflik yang jelas, perkembangan cerita, klimaks, dan akhir yang memuaskan sesuai durasi.");
p.push("Buat karakter dengan ciri visual yang konsisten di seluruh adegan. Susun pembagian adegan secara otomatis berdasarkan durasi.");
p.push("Setiap adegan harus memiliki deskripsi visual, lokasi, aksi karakter, narasi atau dialog, serta arahan kamera dan gerakan.");
p.push("Pertahankan kesinambungan pakaian, wajah, usia, properti, lokasi, dan suasana antaradegan.");
p.push("Gunakan gerakan visual yang wajar, komposisi gambar yang menarik, dan jangan mengulang adegan tanpa alasan.");
if(val("extra")){p.push("");p.push("PROMPT VISUAL TAMBAHAN:");p.push(val("extra"))}
if(scenes.length){
p.push("");p.push("ADEGAN YANG DIATUR PENGGUNA:");
scenes.forEach((s,i)=>{
p.push("");p.push("ADEGAN "+(i+1));
if(s.visual)p.push("Visual: "+s.visual);
if(s.action)p.push("Aksi: "+s.action);
if(s.narration)p.push("Narasi/dialog: "+s.narration);
if(s.camera)p.push("Kamera: "+s.camera);
});
}
p.push("");p.push("INSTRUKSI AKHIR: Hasilkan rancangan produksi yang siap diproses oleh layanan AI gambar, video, dan audio. Jangan mengubah inti cerita atau arahan khusus pengguna.");
lastPrompt=p.join("\n");
$("output").textContent=lastPrompt;
$("outputArea").classList.remove("hidden");
$("outputArea").scrollIntoView({behavior:"smooth",block:"start"});
}
$("generate").onclick=generate;
$("copy").onclick=async()=>{
if(!lastPrompt)return;
try{await navigator.clipboard.writeText(lastPrompt);alert("Prompt berhasil disalin.");}
catch(e){alert("Salin prompt secara manual dari kotak hasil.");}
};
$("download").onclick=()=>{
if(!lastPrompt)return;
const a=document.createElement("a");
a.href=URL.createObjectURL(new Blob([lastPrompt],{type:"text/plain;charset=utf-8"}));
a.download="peci-ai-studio-v5.txt";a.click();URL.revokeObjectURL(a.href);
};
function getProject(){
collectScenes();
const ids=["idea","genre","duration","ratio","audience","character","reference","visual","voice","subtitle","music","extra"];
const fields={};
ids.forEach(id=>fields[id]=val(id));
return {version:"V5",fields,selectedTemplate,scenes};
}
$("save").onclick=()=>{
const data=getProject();
localStorage.setItem("peci_ai_v5_project",JSON.stringify(data));
alert("Proyek berhasil disimpan di perangkat ini.");
};
$("load").onclick=()=>{
const raw=localStorage.getItem("peci_ai_v5_project");
if(!raw){alert("Belum ada proyek tersimpan di perangkat ini.");return}
try{
const data=JSON.parse(raw);
Object.entries(data.fields||{}).forEach(([id,value])=>{if($(id))$(id).value=value});
selectedTemplate=data.selectedTemplate||"Sejarah dan peradaban";
document.querySelectorAll("#templates .choice").forEach(btn=>{
btn.classList.toggle("active",btn.dataset.value===selectedTemplate);
});
$("scenes").innerHTML="";sceneCount=0;scenes=[];
(data.scenes||[]).forEach(s=>addScene(s));
alert("Proyek berhasil dibuka.");
}catch(e){alert("Proyek tidak dapat dibaca.");}
};
</script>

</body>  
</html>`;  export default {
async fetch(request, env, ctx) {
return new Response(PAGE, {
headers: {
"content-type": "text/html;charset=UTF-8",
"cache-control": "no-store"
}
});
}
};
