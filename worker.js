export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method !== "GET") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    if (url.pathname !== "/") {
      return new Response("Not Found", { status: 404 });
    }

    const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0b0e16">
<title>Peci AI Studio V4</title>
<style>
:root{color-scheme:dark;--bg:#0b0e16;--panel:#141a28;--panel2:#101624;--line:#30394e;--gold:#e7bd70;--muted:#a8b2c7;--white:#f7f8fc;--green:#8bd5ad}
*{box-sizing:border-box}
body{margin:0;background:radial-gradient(ellipse at 78% -10%,#38304a 0,#0b0e16 48%);color:var(--white);font:15px system-ui,-apple-system,Arial}
header{padding:17px max(16px,calc((100% - 1160px)/2));border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;gap:14px;background:#0b0e16cc}
.brand{display:flex;align-items:center;gap:12px}.mark{width:40px;height:40px;border:1px solid #8c7144;border-radius:13px;display:grid;place-items:center;color:var(--gold);font-size:22px;background:#282235}
h1{font-size:19px;letter-spacing:1.5px;margin:0}.brand small{color:var(--gold);font-size:10px;letter-spacing:2px}
.header-tag{font-size:11px;color:#e9d6b2;border:1px solid #665337;padding:7px 10px;border-radius:30px;letter-spacing:1px}
main{max-width:1160px;margin:auto;padding:22px 15px 55px}
.hero{border:1px solid #5b4b35;border-radius:19px;padding:25px;background:linear-gradient(115deg,#29243a,#171b2a 70%);margin-bottom:15px;position:relative;overflow:hidden}
.hero:after{content:"✦";position:absolute;right:28px;top:4px;font-size:100px;color:#e7bd70;opacity:.08}
.eyebrow{color:var(--gold);font-size:11px;letter-spacing:2px;font-weight:750}
.hero h2{font-size:27px;margin:8px 0}.hero p{max-width:700px;color:#c0c5d1;line-height:1.6;margin:0}
.notice{border:1px solid #655438;border-left:4px solid var(--gold);padding:12px 14px;background:#211f29;border-radius:10px;color:#e7dfd1;font-size:12px;line-height:1.55;margin-bottom:15px}
.section-title{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:22px 2px 10px}.section-title h3{font-size:13px;letter-spacing:1.4px;margin:0}.section-title span{font-size:11px;color:var(--muted)}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
.panel{border:1px solid var(--line);border-radius:15px;padding:16px;background:linear-gradient(145deg,#171d2c,#121725)}
.full{grid-column:1/-1}
label{display:block;font-weight:650;font-size:13px;margin:0 0 7px}
input,select,textarea{width:100%;padding:11px 12px;border:1px solid #374158;border-radius:9px;background:#0d1320;color:white;font:inherit;margin:0 0 13px;outline:none}
input:focus,select:focus,textarea:focus{border-color:var(--gold);box-shadow:0 0 0 2px #e7bd7020}
textarea{min-height:82px;resize:vertical;line-height:1.5}
.hint{font-size:11px;color:var(--muted);line-height:1.5;margin:-5px 0 10px}
.choice-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:9px}
.choice{border:1px solid #374158;border-radius:10px;padding:11px;background:#0e1421;color:white;text-align:left;min-height:65px;cursor:pointer}
.choice strong{display:block;font-size:12px;margin-bottom:4px}.choice small{display:block;color:var(--muted);font-size:10px;line-height:1.35}
.choice.active{border-color:var(--gold);background:linear-gradient(135deg,#3a3023,#211e22);box-shadow:inset 0 0 0 1px #e7bd7030}
.btn{border:0;border-radius:9px;padding:11px 15px;font:inherit;font-size:12px;font-weight:800;letter-spacing:.4px;cursor:pointer}
.primary{background:linear-gradient(100deg,#f2d394,#bd8b3d);color:#19140c}.secondary{background:#2a3449;color:#fff;border:1px solid #3d4961}.danger{background:#422832;color:#ffd9df;border:1px solid #75434f}
.actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:12px}
.scene{border:1px solid #354057;border-radius:12px;padding:13px;margin:10px 0;background:#0e1421}
.scene-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px}
.scene-head strong{font-size:13px;color:#f0d49d}
.scene-fields{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.scene textarea{margin-bottom:8px;min-height:70px}
.scene .wide{grid-column:1/-1}
.out{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.65;background:#090e18;padding:15px;border:1px solid var(--line);border-radius:11px;min-height:130px;font-size:13px}
.status{font-size:11px;color:var(--muted);margin-top:10px;line-height:1.5}
.status.good{color:var(--green)}
footer{text-align:center;color:#7f899d;font-size:11px;padding:28px 10px;letter-spacing:1px}
@media(max-width:700px){.grid{grid-template-columns:1fr}.full{grid-column:auto}.hero h2{font-size:22px}.scene-fields{grid-template-columns:1fr}.scene .wide{grid-column:auto}header{align-items:flex-start}.header-tag{font-size:9px}}
</style>
</head>
<body>
<header>
  <div class="brand"><div class="mark">✦</div><div><h1>PECI AI STUDIO</h1><small>CREATIVE PRODUCTION WORKSPACE · V4</small></div></div>
  <div class="header-tag">PREMIUM WORKSPACE</div>
</header>
<main>
  <section class="hero">
    <div class="eyebrow">YOUR STORY. YOUR VISUAL WORLD.</div>
    <h2>Bangun cerita menjadi rancangan produksi.</h2>
    <p>Susun ide, karakter, gaya visual, suara, dan setiap adegan dalam satu ruang kerja. Atur detail tiap adegan sebelum meneruskan prompt ke layanan produksi AI pilihanmu.</p>
  </section>

  <div class="notice"><strong>Informasi V4:</strong> Versi ini menyediakan workspace penyusunan cerita, prompt, editor adegan, dan penyimpanan proyek pada perangkat. Pembuatan gambar, suara, video bergerak, subtitle otomatis, dan ekspor MP4 memerlukan integrasi API layanan AI eksternal yang belum dipasang.</div>

  <div class="section-title"><h3>01 · PENGATURAN PROYEK</h3><span>Identitas dan format produksi</span></div>
  <div class="grid">
    <section class="panel">
      <label for="title">Judul atau ide cerita</label>
      <input id="title" placeholder="Contoh: Perjalanan seorang anak menemukan keberanian">
      <label for="genre">Genre cerita</label>
      <select id="genre">
        <option>Islami</option><option>Dracin kerajaan / istana</option><option>Dracin modern</option>
        <option>Romansa dan keluarga</option><option>Fantasi / kultivasi</option><option>Reinkarnasi / perjalanan waktu</option>
        <option>Balas dendam / pengkhianatan</option><option>Aksi / wuxia</option><option>Horor / misteri</option>
        <option>Petualangan</option><option>Fakta unik</option><option>Dongeng anak</option><option>Sejarah</option>
        <option>Drama kehidupan</option><option>Motivasi</option><option>Edukasi</option><option>Promosi produk</option><option>Dokumenter</option>
      </select>
      <label for="audience">Target penonton</label>
      <select id="audience"><option>Anak-anak</option><option>Remaja</option><option>Dewasa</option><option>Keluarga / semua umur</option><option>Penonton umum</option></select>
    </section>
    <section class="panel">
      <label for="duration">Durasi video</label>
      <select id="duration"><option>15 detik</option><option>30 detik</option><option>1 menit</option><option>3 menit</option><option>5 menit</option><option>10 menit</option><option>15 menit</option><option>20 menit</option><option>30 menit</option></select>
      <label for="ratio">Format video</label>
      <select id="ratio"><option>9:16 Vertikal</option><option>16:9 Horizontal</option><option>1:1 Persegi</option></select>
      <label for="device">Perangkat kerja</label>
      <select id="device"><option>ANDROID</option><option>KOMPUTER</option></select>
    </section>
  </div>

  <div class="section-title"><h3>02 · GAYA VISUAL</h3><span>Pilih tampilan utama proyek</span></div>
  <section class="panel">
    <div class="choice-grid" id="styles">
      <button class="choice active" data-value="Animasi 2D"><strong>Animasi 2D</strong><small>Gerak ilustrasi dua dimensi.</small></button>
      <button class="choice" data-value="Kartun 2D"><strong>Kartun 2D</strong><small>Karakter kartun sederhana dan ekspresif.</small></button>
      <button class="choice" data-value="Anime 2D"><strong>Anime 2D</strong><small>Gaya anime dengan ilustrasi dua dimensi.</small></button>
      <button class="choice" data-value="Anime 3D"><strong>Anime 3D</strong><small>Karakter anime dengan volume tiga dimensi.</small></button>
      <button class="choice" data-value="Animasi 3D"><strong>Animasi 3D</strong><small>Animasi tiga dimensi bergaya film keluarga.</small></button>
      <button class="choice" data-value="Kartun 3D"><strong>Kartun 3D</strong><small>Kartun tiga dimensi dengan bentuk stylized.</small></button>
      <button class="choice" data-value="3D realistis"><strong>3D Realistis</strong><small>Detail material, tekstur, dan pencahayaan realistis.</small></button>
      <button class="choice" data-value="Hybrid 2D dan 3D"><strong>Hybrid 2D + 3D</strong><small>Perpaduan ilustrasi 2D dan objek 3D.</small></button>
      <button class="choice" data-value="Hybrid Anime 2D dan 3D"><strong>Hybrid Anime 2D + 3D</strong><small>Anime ilustratif dengan kedalaman 3D.</small></button>
      <button class="choice" data-value="Live-action realistis"><strong>Live-action realistis</strong><small>Drama dengan tampilan seperti rekaman nyata.</small></button>
      <button class="choice" data-value="Dracin kerajaan / istana"><strong>Drama China kerajaan</strong><small>Kostum, istana, dan atmosfer drama sejarah Tiongkok.</small></button>
      <button class="choice" data-value="Dracin modern"><strong>Drama China modern</strong><small>Drama urban dengan visual kontemporer.</small></button>
      <button class="choice" data-value="Ilustrasi buku cerita"><strong>Buku cerita</strong><small>Ilustrasi lembut seperti halaman dongeng.</small></button>
      <button class="choice" data-value="Komik bergerak"><strong>Komik bergerak</strong><small>Panel komik dengan gerakan kamera dan elemen.</small></button>
      <button class="choice" data-value="Clay animation"><strong>Clay animation</strong><small>Karakter seperti tanah liat yang dibentuk tangan.</small></button>
      <button class="choice" data-value="Stop motion"><strong>Stop motion</strong><small>Gerakan bertahap dengan nuansa miniatur.</small></button>
      <button class="choice" data-value="Dokumenter realistis"><strong>Dokumenter realistis</strong><small>Gaya observasional dan informatif.</small></button>
      <button class="choice" data-value="Gaya campuran lainnya"><strong>Gaya campuran lainnya</strong><small>Eksplorasi visual di luar kategori yang tersedia.</small></button>
    </div>
  </section>

  <div class="section-title"><h3>03 · KARAKTER DAN AUDIO</h3><span>Jaga konsistensi dunia cerita</span></div>
  <div class="grid">
    <section class="panel">
      <label for="character">Karakter utama</label>
      <input id="character" placeholder="Nama dan ciri karakter utama">
      <label for="reference">Referensi karakter</label>
      <textarea id="reference" placeholder="Jelaskan gambar referensi, pakaian, wajah, warna, bentuk tubuh, dan ciri yang tidak boleh berubah."></textarea>
      <p class="hint">Gunakan gambar referensi asli pada layanan AI gambar/video yang mendukung unggahan referensi.</p>
      <label for="support">Karakter pendukung</label>
      <textarea id="support" placeholder="Nama, hubungan, dan ciri setiap karakter pendukung."></textarea>
    </section>
    <section class="panel">
      <label for="voice">Suara / narasi</label>
      <select id="voice"><option>Narator anak laki-laki, hangat dan jelas</option><option>Narator laki-laki dewasa</option><option>Narator perempuan dewasa</option><option>Dokumenter profesional</option><option>Dialog antar karakter</option><option>Tanpa narasi</option></select>
      <label for="subtitle">Subtitle</label>
      <select id="subtitle"><option>Bahasa Indonesia</option><option>Bahasa Inggris</option><option>Dua bahasa</option><option>Tanpa subtitle</option></select>
      <label for="music">Musik latar</label>
      <select id="music"><option>Musik sesuai suasana cerita</option><option>Musik lembut</option><option>Musik dramatis</option><option>Musik petualangan</option><option>Tanpa musik</option></select>
      <label for="camera">Gerakan kamera</label>
      <select id="camera"><option>Dinamis dan bervariasi</option><option>Lembut dan stabil</option><option>Sudut sinematik</option><option>Dokumenter</option><option>Gerakan sederhana</option></select>
    </section>
  </div>

  <div class="section-title"><h3>04 · EDITOR ADEGAN</h3><span>Setiap adegan dapat diedit sendiri</span></div>
  <section class="panel">
    <div class="scene-head"><strong>URUTAN ADEGAN PROYEK</strong><button class="btn secondary" id="add">＋ TAMBAH ADEGAN</button></div>
    <p class="hint">Isi deskripsi visual, aksi, narasi, dan arahan kamera secara terpisah. Kamu dapat mengubah atau menghapus setiap kartu adegan.</p>
    <div id="scenes"></div>
  </section>

  <div class="section-title"><h3>05 · ARAHAN PRODUKSI</h3><span>Aturan khusus proyek</span></div>
  <section class="panel">
    <label for="notes">Arahan tambahan, aturan, dan larangan</label>
    <textarea id="notes" placeholder="Contoh: pertahankan desain karakter di semua adegan, jangan tampilkan wajah tokoh tertentu, jangan mengubah kostum, dan jaga kesinambungan lokasi."></textarea>
  </section>

  <div class="section-title"><h3>06 · HASIL RANCANGAN</h3><span>Prompt produksi siap disalin</span></div>
  <section class="panel">
    <div class="out" id="output">Masukkan ide cerita, atur karakter dan adegan, lalu tekan GENERATE.</div>
    <div class="actions">
      <button class="btn primary" id="generate">GENERATE</button>
      <button class="btn secondary" id="copy">SALIN PROMPT</button>
      <button class="btn secondary" id="download">UNDUH TXT</button>
      <button class="btn secondary" id="save">SIMPAN PROYEK</button>
      <button class="btn secondary" id="load">BUKA PROYEK</button>
      <button class="btn danger" id="clear">RESET FORM</button>
    </div>
    <p class="status" id="status">Workspace V4 siap digunakan · Penyimpanan proyek berada di perangkat ini.</p>
  </section>
</main>
<footer>PECI AI STUDIO V4 · CREATIVE PRODUCTION WORKSPACE</footer>

<script>
const $ = function(id){ return document.getElementById(id); };
let selectedStyle = "Animasi 2D";
let scenes = [];
let sceneCounter = 0;

document.querySelectorAll("#styles .choice").forEach(function(button){
  button.addEventListener("click", function(){
    document.querySelectorAll("#styles .choice").forEach(function(item){item.classList.remove("active");});
    button.classList.add("active");
    selectedStyle = button.dataset.value;
  });
});

function makeScene(data){
  sceneCounter += 1;
  return {
    id: sceneCounter,
    visual: data && data.visual ? data.visual : "",
    action: data && data.action ? data.action : "",
    narration: data && data.narration ? data.narration : "",
    camera: data && data.camera ? data.camera : "Menyesuaikan aksi adegan"
  };
}

function renderScenes(){
  const container = $("scenes");
  container.replaceChildren();
  scenes.forEach(function(scene,index){
    const card = document.createElement("div");
    card.className = "scene";
    const head = document.createElement("div");
    head.className = "scene-head";
    const name = document.createElement("strong");
    name.textContent = "ADEGAN " + (index + 1);
    const remove = document.createElement("button");
    remove.className = "btn danger";
    remove.textContent = "HAPUS";
    remove.addEventListener("click",function(){
      scenes = scenes.filter(function(item){return item.id !== scene.id;});
      renderScenes();
    });
    head.append(name,remove);

    const fields = document.createElement("div");
    fields.className = "scene-fields";
    const definitions = [
      ["visual","Visual / lokasi","Jelaskan tempat, waktu, pencahayaan, dan komposisi gambar.",true],
      ["action","Aksi karakter","Apa yang dilakukan karakter dan bagaimana ekspresinya?",false],
      ["narration","Narasi / dialog","Tulis narasi atau dialog untuk adegan ini.",false],
      ["camera","Kamera","Gerakan kamera dan sudut pengambilan gambar.",false]
    ];
    definitions.forEach(function(def){
      const wrap = document.createElement("div");
      if(def[3]) wrap.className = "wide";
      const label = document.createElement("label");
      label.textContent = def[1];
      const area = document.createElement("textarea");
      area.placeholder = def[2];
      area.value = scene[def[0]] || "";
      area.setAttribute("aria-label",def[1] + " adegan " + (index + 1));
      area.addEventListener("input",function(){scene[def[0]] = area.value;});
      wrap.append(label,area);
      fields.append(wrap);
    });
    card.append(head,fields);
    container.append(card);
  });
}

$("add").addEventListener("click",function(){
  scenes.push(makeScene({
    visual:"Lokasi dan suasana adegan.",
    action:"Aksi karakter utama.",
    narration:"Narasi untuk adegan ini.",
    camera:"Kamera dinamis mengikuti aksi."
  }));
  renderScenes();
});

function generate(){
  const title = $("title").value.trim();
  if(!title){
    $("output").textContent = "Masukkan judul atau ide cerita terlebih dahulu.";
    $("title").focus();
    return "";
  }
  if(!scenes.length){
    scenes = [
      makeScene({visual:"Pembuka dengan visual yang langsung menarik perhatian.",action:"Perkenalkan situasi utama cerita.",narration:"Narasi pembuka yang menarik.",camera:"Close-up atau wide shot sesuai kebutuhan."}),
      makeScene({visual:"Lokasi dan suasana perkembangan cerita.",action:"Tokoh menghadapi situasi awal.",narration:"Jelaskan perkembangan cerita secara ringkas.",camera:"Gerakan kamera mengikuti aksi."}),
      makeScene({visual:"Tempat terjadinya konflik utama.",action:"Tampilkan tantangan atau masalah.",narration:"Narasi konflik yang jelas.",camera:"Sudut kamera yang memperkuat ketegangan."}),
      makeScene({visual:"Visual puncak cerita.",action:"Tampilkan keputusan atau peristiwa terpenting.",narration:"Narasi menuju penyelesaian.",camera:"Gerakan kamera dinamis."}),
      makeScene({visual:"Visual penutup yang kuat.",action:"Selesaikan perjalanan tokoh.",narration:"Pesan akhir atau hikmah cerita.",camera:"Kamera tenang untuk penutup."})
    ];
    renderScenes();
  }

  const sceneText = scenes.map(function(scene,index){
    return [
      "ADEGAN " + (index + 1),
      "Visual/lokasi: " + (scene.visual || "-"),
      "Aksi karakter: " + (scene.action || "-"),
      "Narasi/dialog: " + (scene.narration || "-"),
      "Kamera: " + (scene.camera || "-")
    ].join("\\n");
  }).join("\\n\\n");

  const result = [
    "PECI AI STUDIO V4 — RANCANGAN PRODUKSI",
    "JUDUL: " + title,
    "GENRE: " + $("genre").value,
    "TARGET PENONTON: " + $("audience").value,
    "PERANGKAT: " + $("device").value,
    "DURASI: " + $("duration").value,
    "FORMAT: " + $("ratio").value,
    "GAYA VISUAL: " + selectedStyle,
    "",
    "KARAKTER UTAMA:",
    $("character").value || "Tentukan sesuai kebutuhan cerita.",
    "",
    "REFERENSI DAN KUNCI KONSISTENSI KARAKTER:",
    $("reference").value || "Gunakan desain karakter yang telah ditentukan dan pertahankan secara konsisten.",
    "",
    "KARAKTER PENDUKUNG:",
    $("support").value || "Sesuai kebutuhan cerita.",
    "",
    "SUARA/NARASI: " + $("voice").value,
    "SUBTITLE: " + $("subtitle").value,
    "MUSIK: " + $("music").value,
    "ARAHAN KAMERA UMUM: " + $("camera").value,
    "",
    "RINCIAN ADEGAN:",
    sceneText,
    "",
    "ARAHAN TAMBAHAN:",
    $("notes").value || "Jaga kesinambungan karakter, kostum, properti, lokasi, pencahayaan, dan alur.",
    "",
    "INSTRUKSI PRODUKSI:",
    "Kembangkan cerita sesuai genre, target penonton, dan durasi yang dipilih. Buat alur yang memiliki pembuka, perkembangan, konflik, puncak, dan penutup.",
    "Pertahankan identitas visual setiap karakter di seluruh adegan: wajah, rambut, pakaian, proporsi tubuh, warna, aksesori, dan ciri khas tidak boleh berubah.",
    "Pertahankan kesinambungan lokasi, waktu, properti, arah gerak, dan pencahayaan antaradegan.",
    "Gunakan gaya visual yang dipilih secara konsisten. Jangan mencampur gaya tanpa instruksi.",
    "Sesuaikan gerakan kamera dengan aksi dan emosi adegan. Hindari pengulangan komposisi yang membosankan.",
    "Jaga narasi tetap sesuai adegan dan jangan mengulang kalimat pada sambungan antaradegan.",
    "Hormati seluruh arahan tambahan dan larangan visual yang ditulis pengguna.",
    "",
    "STATUS: Rancangan prompt berhasil dibuat. Pembuatan aset gambar, audio, video, subtitle otomatis, dan MP4 memerlukan integrasi layanan AI eksternal."
  ].join("\\n");

  $("output").textContent = result;
  $("status").textContent = "Rancangan produksi berhasil dibuat.";
  $("status").className = "status good";
  return result;
}
$("generate").addEventListener("click",generate);

$("copy").addEventListener("click",async function(){
  const value = $("output").textContent;
  try{
    await navigator.clipboard.writeText(value);
    $("status").textContent = "Prompt berhasil disalin.";
  }catch(error){
    const area = document.createElement("textarea");
    area.value = value;
    document.body.append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
    $("status").textContent = "Proses salin selesai.";
  }
});

$("download").addEventListener("click",function(){
  const file = new Blob([$("output").textContent],{type:"text/plain;charset=utf-8"});
  const objectUrl = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = "peci-ai-studio-v4-project.txt";
  link.click();
  setTimeout(function(){URL.revokeObjectURL(objectUrl);},1000);
});

function getProject(){
  return {
    version:"V4",
    title:$("title").value,genre:$("genre").value,audience:$("audience").value,
    duration:$("duration").value,ratio:$("ratio").value,device:$("device").value,
    character:$("character").value,reference:$("reference").value,support:$("support").value,
    voice:$("voice").value,subtitle:$("subtitle").value,music:$("music").value,
    camera:$("camera").value,notes:$("notes").value,style:selectedStyle,
    scenes:scenes,output:$("output").textContent
  };
}
$("save").addEventListener("click",function(){
  try{
    localStorage.setItem("peci-ai-studio-v4",JSON.stringify(getProject()));
    $("status").textContent = "Proyek V4 tersimpan di perangkat ini.";
    $("status").className = "status good";
  }catch(error){
    $("status").textContent = "Proyek gagal disimpan pada perangkat ini.";
  }
});
$("load").addEventListener("click",function(){
  try{
    const data = JSON.parse(localStorage.getItem("peci-ai-studio-v4") || "null");
    if(!data){$("status").textContent = "Belum ada proyek V4 yang tersimpan.";return;}
    ["title","genre","audience","duration","ratio","device","character","reference","support","voice","subtitle","music","camera","notes"].forEach(function(key){
      if(data[key] !== undefined) $(key).value = data[key];
    });
    selectedStyle = data.style || "Animasi 2D";
    document.querySelectorAll("#styles .choice").forEach(function(button){
      button.classList.toggle("active",button.dataset.value === selectedStyle);
    });
    scenes = Array.isArray(data.scenes) ? data.scenes.map(function(scene){return makeScene(scene);}) : [];
    $("output").textContent = data.output || "";
    renderScenes();
    $("status").textContent = "Proyek V4 berhasil dibuka.";
    $("status").className = "status good";
  }catch(error){
    $("status").textContent = "Data proyek tidak dapat dibaca.";
  }
});
$("clear").addEventListener("click",function(){
  if(!confirm("Reset semua isian pada formulir ini? Proyek tersimpan tidak akan dihapus.")) return;
  document.querySelectorAll("input,textarea").forEach(function(field){field.value = "";});
  $("genre").selectedIndex = 0;$("audience").selectedIndex = 0;$("duration").selectedIndex = 0;
  $("ratio").selectedIndex = 0;$("device").selectedIndex = 0;$("voice").selectedIndex = 0;
  $("subtitle").selectedIndex = 0;$("music").selectedIndex = 0;$("camera").selectedIndex = 0;
  selectedStyle = "Animasi 2D";
  document.querySelectorAll("#styles .choice").forEach(function(button){button.classList.toggle("active",button.dataset.value === selectedStyle);});
  scenes = [];sceneCounter = 0;renderScenes();
  $("output").textContent = "Masukkan ide cerita, atur karakter dan adegan, lalu tekan GENERATE.";
  $("status").textContent = "Formulir berhasil direset.";
});
</script>
</body>
</html>`;

    return new Response(html, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "x-content-type-options": "nosniff"
      }
    });
  }
};
