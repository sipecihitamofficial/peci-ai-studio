
export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (request.method !== "GET") {
      return new Response("Metode tidak didukung.", { status: 405 });
    }

    if (url.pathname !== "/") {
      return new Response("Halaman tidak ditemukan.", { status: 404 });
    }

    const html = String.raw`<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#101827">
<title>Peci AI Studio V2</title>
<style>
:root {
  --bg:#0b1220;
  --panel:#151f32;
  --panel2:#1c2940;
  --line:#30415c;
  --gold:#f2bd55;
  --text:#f8fafc;
  --muted:#a8b5ca;
}
*{box-sizing:border-box}
body{
  margin:0;background:var(--bg);color:var(--text);
  font-family:system-ui,-apple-system,Segoe UI,sans-serif;
}
button,input,select,textarea{font:inherit}
header{
  padding:25px 18px 22px;
  background:linear-gradient(140deg,#1d2b45,#101827 70%);
  border-bottom:1px solid var(--line);
}
.head{
  max-width:850px;margin:auto;
  display:flex;align-items:center;gap:13px;
}
.logo{
  width:48px;height:48px;border-radius:15px;
  display:grid;place-items:center;
  background:#35445e;font-size:25px;
}
h1{font-size:22px;margin:0}
header p{margin:5px 0 0;color:var(--muted);font-size:12px}
.version{
  margin-left:auto;background:#3b3322;color:var(--gold);
  padding:6px 10px;border-radius:20px;font-size:11px;
}
main{max-width:850px;margin:auto;padding:18px 14px 45px}
.intro{margin:4px 2px 18px}
.intro h2{font-size:21px;margin:0 0 6px}
.intro p{font-size:13px;color:var(--muted);margin:0}
.card{
  background:var(--panel);border:1px solid var(--line);
  border-radius:17px;padding:17px;margin:13px 0;
}
.card h3{font-size:15px;margin:0 0 15px}
label{
  display:block;font-size:13px;font-weight:650;
  margin:0 0 7px;
}
input,select,textarea{
  width:100%;background:#0c1526;color:white;
  border:1px solid var(--line);border-radius:10px;
  padding:12px;margin:0 0 14px;outline:none;
}
input:focus,select:focus,textarea:focus{
  border-color:var(--gold);
}
textarea{min-height:85px;resize:vertical}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.thirds{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
.choice{
  border:1px solid var(--line);border-radius:11px;
  padding:12px 5px;text-align:center;
  background:#101a2c;cursor:pointer;font-size:12px;
}
.choice input{width:auto;margin:0 5px 0 0}
.choice:has(input:checked){
  border-color:var(--gold);background:#302a20;
}
button{
  border:0;border-radius:11px;padding:14px;
  font-weight:750;cursor:pointer;
}
.primary{
  width:100%;background:linear-gradient(100deg,#f5ca70,#e9a934);
  color:#201707;font-size:15px;
}
.secondary{
  background:#344766;color:white;width:100%;
}
.actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#hasil{
  white-space:pre-wrap;overflow-wrap:anywhere;
  line-height:1.65;font-size:13px;color:#e5edf9;
  background:#0b1423;border:1px solid var(--line);
  border-radius:11px;padding:14px;min-height:120px;
}
.note{
  color:var(--muted);font-size:11px;line-height:1.6;
  margin:12px 2px 0;
}
.status{
  display:flex;align-items:center;gap:8px;
  color:#b9c7db;font-size:12px;margin:12px 0;
}
.dot{width:8px;height:8px;background:#e6ad45;border-radius:50%}
footer{text-align:center;color:#78869c;font-size:11px;padding:15px}
@media(max-width:520px){
  .grid{grid-template-columns:1fr}
  .thirds{grid-template-columns:1fr 1fr}
  header{padding-top:20px}
  .card{padding:14px}
}
</style>
</head>
<body>
<header>
  <div class="head">
    <div class="logo">🎬</div>
    <div>
      <h1>PECI AI STUDIO</h1>
      <p>AI VIDEO PRODUCTION WORKSPACE</p>
    </div>
    <div class="version">VERSION 2.0</div>
  </div>
</header>

<main>
  <div class="intro">
    <h2>Studio Produksi Video</h2>
    <p>Siapkan cerita, karakter, adegan, dan kebutuhan produksi dalam satu tempat.</p>
  </div>

  <section class="card">
    <h3>01 · Ide dan Cerita</h3>
    <label for="judul">Judul video atau ide cerita</label>
    <input id="judul" placeholder="Contoh: Kisah Nabi Musa">

    <label for="ringkasan">Gambaran cerita</label>
    <textarea id="ringkasan" placeholder="Tuliskan gambaran cerita atau pesan yang ingin disampaikan..."></textarea>

    <label for="jenis">Jenis konten</label>
    <select id="jenis">
      <option>Cerita Islami</option>
      <option>Dongeng edukasi</option>
      <option>Sejarah</option>
      <option>Motivasi</option>
      <option>Drama kehidupan</option>
      <option>Konten edukasi</option>
      <option>Lainnya</option>
    </select>
  </section>

  <section class="card">
    <h3>02 · Gaya Visual</h3>
    <label>Pilih gaya gambar</label>
    <div class="thirds">
      <label class="choice"><input type="radio" name="visual" value="2D Kartun">2D Kartun</label>
      <label class="choice"><input type="radio" name="visual" value="3D Kartun" checked>3D Kartun</label>
      <label class="choice"><input type="radio" name="visual" value="3D Realistis">3D Realistis</label>
    </div>
    <br>
    <label for="rasio">Format video</label>
    <select id="rasio">
      <option>9:16 Vertikal (Shorts/Reels)</option>
      <option>16:9 Horizontal (YouTube)</option>
      <option>1:1 Persegi</option>
    </select>
    <label for="resolusi">Resolusi target</label>
    <select id="resolusi">
      <option>720p HD</option>
      <option selected>1080p Full HD</option>
      <option>1440p 2K</option>
      <option>2160p 4K</option>
    </select>
  </section>

  <section class="card">
    <h3>03 · Durasi dan Adegan</h3>
    <label for="durasi">Durasi video</label>
    <select id="durasi">
      <option value="15 detik">15 detik</option>
      <option value="30 detik">30 detik</option>
      <option value="1 menit">1 menit</option>
      <option value="3 menit">3 menit</option>
      <option value="5 menit">5 menit</option>
      <option value="10 menit">10 menit</option>
      <option value="15 menit">15 menit</option>
      <option value="20 menit">20 menit</option>
      <option value="30 menit">30 menit</option>
    </select>
    <label for="adegan">Jumlah adegan yang direncanakan</label>
    <select id="adegan">
      <option>Otomatis sesuai durasi</option>
      <option>5 adegan</option>
      <option>10 adegan</option>
      <option>15 adegan</option>
      <option>20 adegan</option>
      <option>30 adegan</option>
      <option>40 adegan</option>
    </select>
    <label for="kamera">Gerakan kamera</label>
    <select id="kamera">
      <option>Dinamis dan bervariasi</option>
      <option>Gerakan lembut dan stabil</option>
      <option>Sudut sinematik</option>
      <option>Dokumenter</option>
    </select>
  </section>

  <section class="card">
    <h3>04 · Karakter dan Suara</h3>
    <label for="utama">Karakter utama</label>
    <input id="utama" placeholder="Contoh: Si Peci Hitam">

    <label for="pendukung">Karakter pendukung</label>
    <textarea id="pendukung" placeholder="Nama dan ciri karakter pendukung..."></textarea>

    <label for="konsistensi">Konsistensi karakter</label>
    <select id="konsistensi">
      <option>Wajib konsisten di seluruh adegan</option>
      <option>Gunakan gambar referensi karakter</option>
      <option>Karakter baru sesuai cerita</option>
    </select>

    <label for="narator">Gaya suara narator</label>
    <select id="narator">
      <option>Suara anak laki-laki, ceria dan jelas</option>
      <option>Suara laki-laki dewasa, tenang</option>
      <option>Suara perempuan, lembut</option>
      <option>Suara dokumenter profesional</option>
      <option>Tanpa narator</option>
    </select>

    <label for="dialog">Dialog karakter</label>
    <select id="dialog">
      <option>Dialog sesuai karakter masing-masing</option>
      <option>Narator saja, tanpa dialog tokoh</option>
      <option>Tanpa dialog dan tanpa narator</option>
    </select>
  </section>

  <section class="card">
    <h3>05 · Audio dan Hasil Produksi</h3>
    <label for="subtitle">Subtitle</label>
    <select id="subtitle">
      <option>Bahasa Indonesia</option>
      <option>Bahasa Inggris</option>
      <option>Dua bahasa</option>
      <option>Tanpa subtitle</option>
    </select>
    <label for="musik">Musik latar</label>
    <select id="musik">
      <option>Musik sesuai suasana cerita</option>
      <option>Musik lembut</option>
      <option>Musik dramatis</option>
      <option>Tanpa musik</option>
    </select>
    <label for="tambahan">Instruksi tambahan</label>
    <textarea id="tambahan" placeholder="Detail khusus, aturan visual, larangan, atau kebutuhan lainnya..."></textarea>
  </section>

  <button class="primary" id="buat">✨ SUSUN PROMPT PRODUKSI</button>

  <div class="status"><span class="dot"></span>Mode penyusunan prompt lokal · API generator belum terhubung</div>

  <section class="card">
    <h3>06 · Hasil Produksi</h3>
    <div id="hasil">Hasil prompt akan tampil di sini setelah kamu menekan tombol Susun Prompt Produksi.</div>
    <br>
    <div class="actions">
      <button class="secondary" id="salin">Salin Prompt</button>
      <button class="secondary" id="unduh">Unduh TXT</button>
    </div>
    <p class="note">V2 ini menyusun brief dan prompt produksi. Pembuatan gambar, suara, video bergerak, serta ekspor MP4 otomatis membutuhkan integrasi API penyedia layanan AI.</p>
  </section>

  <footer>PECI AI STUDIO · CREATIVE PRODUCTION WORKSPACE</footer>
</main>

<script>
const el = id => document.getElementById(id);
let hasil = "";

function nilai(id) {
  return el(id).value.trim();
}

el("buat").addEventListener("click", () => {
  const judul = nilai("judul");
  if (!judul) {
    alert("Masukkan judul atau ide cerita terlebih dahulu.");
    el("judul").focus();
    return;
  }

  const visual = document.querySelector('input[name="visual"]:checked').value;
  const ringkasan = nilai("ringkasan") || "Kembangkan cerita berdasarkan judul.";
  const utama = nilai("utama") || "Tentukan karakter utama sesuai cerita.";
  const adegan = nilai("adegan");
  
  hasil = [
    "PECI AI STUDIO V2 — BRIEF PRODUKSI VIDEO",
    "",
    "JUDUL: " + judul,
    "JENIS KONTEN: " + nilai("jenis"),
    "GAMBARAN CERITA: " + ringkasan,
    "",
    "GAYA VISUAL: " + visual,
    "FORMAT: " + nilai("rasio"),
    "RESOLUSI: " + nilai("resolusi"),
    "DURASI: " + nilai("durasi"),
    "JUMLAH ADEGAN: " + adegan,
    "KAMERA: " + nilai("kamera"),
    "",
    "KARAKTER UTAMA: " + utama,
    "KARAKTER PENDUKUNG: " + (nilai("pendukung") || "Sesuai kebutuhan cerita"),
    "KONSISTENSI: " + nilai("konsistensi"),
    "NARATOR: " + nilai("narator"),
    "DIALOG: " + nilai("dialog"),
    "",
    "SUBTITLE: " + nilai("subtitle"),
    "MUSIK: " + nilai("musik"),
    "INSTRUKSI TAMBAHAN: " + (nilai("tambahan") || "Tidak ada"),
    "",
    "INSTRUKSI KEPADA AI:",
    "Buat cerita dengan alur yang kuat, pembukaan menarik, perkembangan yang jelas, dan penutup yang memuaskan.",
    "Bagi cerita menjadi adegan sesuai durasi. Setiap adegan harus memiliki deskripsi visual, aksi karakter, gerakan kamera, dan kebutuhan audio.",
    "Jaga konsistensi wajah, pakaian, bentuk tubuh, warna, dan identitas semua karakter di seluruh adegan.",
    "Pastikan transisi antaradegan halus dan tidak mengulang narasi.",
    "Sesuaikan dialog dan narasi dengan durasi. Jangan memotong kalimat di akhir adegan.",
    "Gunakan gaya visual yang dipilih secara konsisten.",
    "Buat hasil produksi terstruktur dan siap digunakan sebagai panduan untuk layanan AI gambar, suara, dan video.",
    "",
    "CATATAN: Brief ini belum menghasilkan file video MP4. Hubungkan penyedia AI dan API untuk menjalankan produksi otomatis."
  ].join("\n");

  el("hasil").textContent = hasil;
  el("hasil").scrollIntoView({behavior:"smooth",block:"center"});
});

el("salin").addEventListener("click", async () => {
  if (!hasil) {
    alert("Buat prompt terlebih dahulu.");
    return;
  }
  try {
    await navigator.clipboard.writeText(hasil);
    el("salin").textContent = "Berhasil disalin!";
    setTimeout(() => el("salin").textContent = "Salin Prompt", 1800);
  } catch (e) {
    const area = document.createElement("textarea");
    area.value = hasil;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
    el("salin").textContent = "Berhasil disalin!";
    setTimeout(() => el("salin").textContent = "Salin Prompt", 1800);
  }
});

el("unduh").addEventListener("click", () => {
  if (!hasil) {
    alert("Buat prompt terlebih dahulu.");
    return;
  }
  const file = new Blob([hasil], {type:"text/plain;charset=utf-8"});
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "peci-ai-studio-brief.txt";
  link.click();
  URL.revokeObjectURL(link.href);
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
