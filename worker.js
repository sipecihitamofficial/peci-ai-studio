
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
<meta name="theme-color" content="#0c0f17">
<title>Peci AI Studio V5</title>
<style>
:root{color-scheme:dark;--bg:#0c0f17;--panel:#151a27;--line:#303950;--gold:#e8bd69;--muted:#aab3c5;--white:#f7f8fb}
*{box-sizing:border-box}
body{margin:0;background:radial-gradient(circle at 80% 0,#29243b,#0c0f17 45%);color:var(--white);font:15px system-ui,Arial}
header{padding:20px max(16px,calc((100% - 1100px)/2));border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;gap:12px}
h1{font-size:21px;margin:0}header small{color:var(--gold)}
main{max-width:1100px;margin:auto;padding:20px 15px 50px}
.hero,.panel{border:1px solid var(--line);border-radius:16px;padding:17px;margin-bottom:14px;background:var(--panel)}
.hero{background:linear-gradient(120deg,#29243b,#171b29);border-color:#594b32;padding:23px}
.hero h2{margin:0 0 8px;font-size:25px}.hero p,.hint{color:var(--muted);font-size:13px}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.full{grid-column:1/-1}
label{display:block;font-weight:650;margin:0 0 7px}
input,select,textarea{width:100%;padding:12px;border:1px solid #354057;border-radius:10px;background:#0e1320;color:white;font:inherit;margin-bottom:12px}
textarea{min-height:90px;resize:vertical}
button{font:inherit;cursor:pointer}
.chips{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px}
.chip{background:#101625;border:1px solid #354057;border-radius:10px;padding:11px;color:white;text-align:left}
.chip.active{border-color:var(--gold);background:#342b20;color:#ffe1a2}
.btn{border:0;border-radius:10px;padding:12px 16px;font-weight:750}
.primary{background:linear-gradient(100deg,#f3d18b,#bd8c3d);color:#17130b}
.secondary{background:#293247;color:white}
.actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:12px}
.scene{border:1px solid var(--line);border-radius:12px;padding:13px;margin:10px 0;background:#101522}
.scene-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}
.scene textarea{margin:0;min-height:75px}
.out{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6;background:#0b101b;padding:14px;border:1px solid var(--line);border-radius:12px;min-height:100px}
.notice{border-left:3px solid var(--gold);padding:12px;background:#242131;border-radius:8px;color:#e8e3d8;font-size:13px;margin-bottom:14px}
.status{font-size:12px;color:var(--muted);margin-top:10px}
footer{text-align:center;color:var(--muted);font-size:12px;padding:24px}
@media(max-width:680px){.grid{grid-template-columns:1fr}.full{grid-column:auto}header{align-items:flex-start;flex-direction:column}.hero h2{font-size:21px}}
</style>
</head>
<body>
<header>
<div><h1>✦ PECI AI STUDIO</h1><small>CREATIVE VIDEO WORKSPACE · V5</small></div>
<div>PREMIUM STUDIO</div>
</header>
<main>
<section class="hero">
<h2>Ubah ide menjadi karya visual.</h2>
<p>Rancang cerita, karakter, gaya visual, dan adegan dalam satu ruang produksi.</p>
</section>

<div class="notice">
V5 adalah fondasi studio dan penyusun prompt lokal. Pembuatan gambar, suara, video bergerak, subtitle otomatis, dan MP4 membutuhkan integrasi layanan AI eksternal.
</div>

<section class="panel">
<label>Perangkat</label>
<div class="chips" id="devices">
<button class="chip active" data-value="ANDROID">ANDROID</button>
<button class="chip" data-value="KOMPUTER">KOMPUTER</button>
</div>
</section>

<div class="grid">
<section class="panel">
<label for="title">Judul atau ide cerita</label>
<input id="title" placeholder="Tuliskan ide cerita...">
<label for="genre">Genre cerita</label>
<select id="genre">
<option>Islami</option>
<option>Dracin kerajaan / istana</option>
<option>Dracin modern</option>
<option>Romansa dan keluarga</option>
<option>Fantasi / kultivasi</option>
<option>Reinkarnasi / perjalanan waktu</option>
<option>Balas dendam / pengkhianatan</option>
<option>Aksi / wuxia</option>
<option>Horor / misteri</option>
<option>Petualangan</option>
<option>Fakta unik</option>
<option>Dongeng anak</option>
<option>Sejarah</option>
<option>Drama kehidupan</option>
<option>Motivasi</option>
<option>Edukasi</option>
<option>Promosi produk</option>
<option>Dokumenter</option>
</select>
</section>

<section class="panel">
<label for="duration">Durasi video</label>
<select id="duration">
<option>15 detik</option><option>30 detik</option>
<option>1 menit</option><option>3 menit</option>
<option>5 menit</option><option>10 menit</option>
<option>15 menit</option><option>20 menit</option>
<option>30 menit</option>
</select>
<label for="ratio">Format video</label>
<select id="ratio">
<option>9:16 Vertikal</option>
<option>16:9 Horizontal</option>
<option>1:1 Persegi</option>
</select>
</section>

<section class="panel full">
<label>Gaya visual</label>
<div class="chips" id="styles">
<button class="chip active" data-value="Animasi 2D">Animasi 2D</button>
<button class="chip" data-value="Kartun 2D">Kartun 2D</button>
<button class="chip" data-value="Anime 2D">Anime 2D</button>
<button class="chip" data-value="Animasi 3D">Animasi 3D</button>
<button class="chip" data-value="Kartun 3D">Kartun 3D</button>
<button class="chip" data-value="Anime 3D">Anime 3D</button>
<button class="chip" data-value="3D realistis">3D realistis</button>
<button class="chip" data-value="Hybrid 2D dan 3D">Hybrid 2D + 3D</button>
<button class="chip" data-value="Hybrid Anime 2D dan 3D">Hybrid Anime 2D + 3D</button>
<button class="chip" data-value="Live action realistis">Live-action realistis</button>
<button class="chip" data-value="Dracin sinematik">Dracin sinematik</button>
<button class="chip" data-value="Ilustrasi buku cerita">Ilustrasi buku cerita</button>
<button class="chip" data-value="Komik bergerak">Komik bergerak</button>
<button class="chip" data-value="Clay animation">Clay animation</button>
<button class="chip" data-value="Stop motion">Stop motion</button>
<button class="chip" data-value="Dokumenter realistis">Dokumenter realistis</button>
<button class="chip" data-value="Gaya campuran lainnya">Gaya campuran lainnya</button>
</div>
</section>

<section class="panel">
<label for="character">Karakter utama</label>
<input id="character" placeholder="Nama karakter utama">
<label for="reference">Referensi karakter</label>
<input id="reference" placeholder="Nama atau keterangan gambar referensi">
<p class="hint">Gunakan gambar referensi saat layanan AI gambar sudah dihubungkan.</p>
</section>

<section class="panel">
<label for="support">Karakter pendukung</label>
<textarea id="support" placeholder="Nama dan ciri karakter pendukung..."></textarea>
<label for="voice">Suara narator</label>
<select id="voice">
<option>Narator anak laki-laki, hangat dan jelas</option>
<option>Narator laki-laki dewasa</option>
<option>Narator perempuan dewasa</option>
<option>Dokumenter profesional</option>
<option>Dialog antar karakter</option>
<option>Tanpa narasi</option>
</select>
</section>

<section class="panel">
<label for="subtitle">Subtitle</label>
<select id="subtitle">
<option>Bahasa Indonesia</option>
<option>Bahasa Inggris</option>
<option>Dua bahasa</option>
<option>Tanpa subtitle</option>
</select>
<label for="music">Musik latar</label>
<select id="music">
<option>Musik sesuai suasana cerita</option>
<option>Musik lembut</option>
<option>Musik dramatis</option>
<option>Tanpa musik</option>
</select>
</section>

<section class="panel">
<label for="camera">Gerakan kamera</label>
<select id="camera">
<option>Dinamis dan bervariasi</option>
<option>Lembut dan stabil</option>
<option>Sudut sinematik</option>
<option>Dokumenter</option>
</select>
<label for="notes">Arahan tambahan</label>
<textarea id="notes" placeholder="Aturan visual, alur cerita, larangan, dan detail lainnya..."></textarea>
</section>
</div>

<section class="panel">
<div class="scene-head">
<strong>EDITOR ADEGAN</strong>
<button class="btn secondary" id="add">+ Tambah adegan</button>
</div>
<div id="scenes"></div>
</section>

<section class="panel">
<label>Hasil rancangan produksi</label>
<div class="out" id="output">Masukkan ide cerita, lalu tekan GENERATE.</div>
<div class="actions">
<button class="btn primary" id="generate">GENERATE</button>
<button class="btn secondary" id="copy">SALIN</button>
<button class="btn secondary" id="download">UNDUH TXT</button>
<button class="btn secondary" id="save">SIMPAN PROYEK</button>
<button class="btn secondary" id="load">BUKA PROYEK</button>
</div>
<p class="status" id="status">Penyusun rancangan lokal · API AI belum terhubung.</p>
</section>
<footer>PECI AI STUDIO V5 · CREATIVE PRODUCTION WORKSPACE</footer>
</main>

<script>
const $ = id => document.getElementById(id);
let selectedStyle = "Animasi 2D";
let selectedDevice = "ANDROID";
let scenes = [];

function setupChoices(id, callback) {
  document.querySelectorAll("#" + id + " .chip").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll("#" + id + " .chip").forEach(item => item.classList.remove("active"));
      button.classList.add("active");
      callback(button.dataset.value);
    });
  });
}

setupChoices("styles", value => selectedStyle = value);
setupChoices("devices", value => selectedDevice = value);

function renderScenes() {
  const container = $("scenes");
  container.replaceChildren();

  scenes.forEach((scene, index) => {
    const card = document.createElement("div");
    card.className = "scene";

    const head = document.createElement("div");
    head.className = "scene-head";

    const name = document.createElement("strong");
    name.textContent = "Adegan " + (index + 1);

    const remove = document.createElement("button");
    remove.className = "btn secondary";
    remove.textContent = "Hapus";
    remove.addEventListener("click", () => {
      scenes.splice(index, 1);
      renderScenes();
    });

    const area = document.createElement("textarea");
    area.value = scene;
    area.setAttribute("aria-label", "Deskripsi adegan " + (index + 1));
    area.addEventListener("input", () => scenes[index] = area.value);

    head.append(name, remove);
    card.append(head, area);
    container.append(card);
  });
}

$("add").addEventListener("click", () => {
  scenes.push("Deskripsikan lokasi, aksi karakter, suasana, dan gerakan kamera.");
  renderScenes();
});

function generate() {
  const title = $("title").value.trim();

  if (!title) {
    $("output").textContent = "Masukkan judul atau ide cerita terlebih dahulu.";
    $("title").focus();
    return;
  }

  if (!scenes.length) {
    scenes = [
      "Pembuka: tampilkan hook visual yang langsung menarik perhatian.",
      "Perkembangan: perkenalkan tokoh dan situasi cerita.",
      "Konflik: tampilkan masalah dan tantangan utama.",
      "Puncak: hadirkan peristiwa paling penting.",
      "Penutup: selesaikan cerita dengan pesan yang kuat."
    ];
    renderScenes();
  }

  const sceneText = scenes.map((scene, index) =>
    (index + 1) + ". " + scene
  ).join("\\n");

  const result = [
    "PECI AI STUDIO V5",
    "JUDUL: " + title,
    "PERANGKAT: " + selectedDevice,
    "GENRE: " + $("genre").value,
    "GAYA VISUAL: " + selectedStyle,
    "DURASI: " + $("duration").value,
    "FORMAT: " + $("ratio").value,
    "KARAKTER UTAMA: " + ($("character").value || "Tentukan sesuai cerita"),
    "REFERENSI KARAKTER: " + ($("reference").value || "Belum ditentukan"),
    "KARAKTER PENDUKUNG: " + ($("support").value || "Sesuai kebutuhan cerita"),
    "NARATOR: " + $("voice").value,
    "SUBTITLE: " + $("subtitle").value,
    "MUSIK: " + $("music").value,
    "KAMERA: " + $("camera").value,
    "",
    "RANCANGAN ADEGAN:",
    sceneText,
    "",
    "ARAHAN TAMBAHAN:",
    $("notes").value || "Jaga kesinambungan karakter, lokasi, pencahayaan, dan alur.",
    "",
    "INSTRUKSI PRODUKSI:",
    "Kembangkan cerita dengan pembukaan menarik, konflik jelas, perkembangan karakter, puncak cerita, dan penutup yang memuaskan.",
    "Pertahankan wajah, pakaian, bentuk tubuh, warna, dan identitas karakter di seluruh adegan.",
    "Gunakan gaya visual yang dipilih secara konsisten.",
    "Sesuaikan gerakan kamera dengan aksi dan suasana setiap adegan.",
    "Buat kesinambungan antaradegan dan hindari pengulangan narasi.",
    "",
    "STATUS: Ini adalah rancangan dan prompt. Gambar, audio, video bergerak, subtitle otomatis, serta MP4 belum dibuat karena API belum terhubung."
  ].join("\\n");

  $("output").textContent = result;
  $("status").textContent = "Rancangan berhasil dibuat secara lokal.";
  return result;
}

$("generate").addEventListener("click", generate);

$("copy").addEventListener("click", async () => {
  const text = $("output").textContent;
  try {
    await navigator.clipboard.writeText(text);
    $("status").textContent = "Teks berhasil disalin.";
  } catch (error) {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
    $("status").textContent = "Proses salin selesai.";
  }
});

$("download").addEventListener("click", () => {
  const file = new Blob([$("output").textContent], {
    type: "text/plain;charset=utf-8"
  });
  const objectUrl = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = "peci-ai-studio-project.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
});

function getProject() {
  return {
    title: $("title").value,
    genre: $("genre").value,
    duration: $("duration").value,
    ratio: $("ratio").value,
    character: $("character").value,
    reference: $("reference").value,
    support: $("support").value,
    voice: $("voice").value,
    subtitle: $("subtitle").value,
    music: $("music").value,
    camera: $("camera").value,
    notes: $("notes").value,
    style: selectedStyle,
    device: selectedDevice,
    scenes: scenes,
    output: $("output").textContent
  };
}

$("save").addEventListener("click", () => {
  try {
    localStorage.setItem("peci-ai-studio-v5", JSON.stringify(getProject()));
    $("status").textContent = "Proyek tersimpan di perangkat ini.";
  } catch (error) {
    $("status").textContent = "Proyek gagal disimpan.";
  }
});

$("load").addEventListener("click", () => {
  try {
    const data = JSON.parse(localStorage.getItem("peci-ai-studio-v5") || "null");
    if (!data) {
      $("status").textContent = "Belum ada proyek tersimpan.";
      return;
    }

    [
      "title","genre","duration","ratio","character","reference",
      "support","voice","subtitle","music","camera","notes"
    ].forEach(key => {
      if (data[key] !== undefined) $(key).value = data[key];
    });

    selectedStyle = data.style || "Animasi 2D";
    selectedDevice = data.device || "ANDROID";
    scenes = Array.isArray(data.scenes) ? data.scenes : [];
    $("output").textContent = data.output || "";

    document.querySelectorAll("#styles .chip").forEach(button => {
      button.classList.toggle("active", button.dataset.value === selectedStyle);
    });

    document.querySelectorAll("#devices .chip").forEach(button => {
      button.classList.toggle("active", button.dataset.value === selectedDevice);
    });

    renderScenes();
    $("status").textContent = "Proyek berhasil dibuka.";
  } catch (error) {
    $("status").textContent = "Data proyek tidak dapat dibaca.";
  }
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
