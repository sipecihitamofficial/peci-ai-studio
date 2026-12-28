const PAGE = String.raw`<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#10131c">
<title>PECI AI STUDIO V6</title>
<style>
:root{--bg:#10131c;--panel:#191e2b;--panel2:#222a39;--gold:#d7ae62;--text:#f5f2eb;--muted:#9ba5b5;--line:#30394a;--green:#67d6a0}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font-family:Inter,Arial,sans-serif}
button,input,textarea,select{font:inherit}button{cursor:pointer}.app{max-width:1120px;margin:auto;padding:20px}
header{display:flex;align-items:center;justify-content:space-between;padding:12px 0 25px;border-bottom:1px solid var(--line)}
.brand{display:flex;align-items:center;gap:12px;font-weight:900;letter-spacing:1px}.logo{width:42px;height:42px;background:linear-gradient(135deg,#f0d18b,#a97932);color:#171717;border-radius:13px;display:grid;place-items:center;font-size:21px}
.version{font-size:10px;color:var(--gold);letter-spacing:2px;margin-top:5px}.pill{border:1px solid #59634e;color:var(--green);padding:7px 11px;border-radius:30px;font-size:11px}
.hero{padding:38px 0 25px}.eyebrow{color:var(--gold);font-size:11px;letter-spacing:3px;font-weight:bold}
h1{font-size:clamp(30px,6vw,51px);line-height:1.08;margin:12px 0}.hero p{color:var(--muted);line-height:1.7;max-width:650px}
.section{margin:25px 0}.section-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:13px;gap:10px}h2{font-size:16px;margin:0}
.number{color:var(--gold);font-size:11px;letter-spacing:2px}.panel{background:var(--panel);border:1px solid var(--line);border-radius:17px;padding:17px;margin-bottom:15px}
label{display:block;font-size:12px;color:#c6ced9;margin-bottom:8px}input,textarea,select{width:100%;background:#111722;border:1px solid var(--line);border-radius:11px;color:var(--text);padding:13px;outline:none}
input:focus,textarea:focus,select:focus{border-color:var(--gold)}textarea{resize:vertical;line-height:1.6}
.field{margin-bottom:16px}.field:last-child{margin-bottom:0}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.choice{border:1px solid var(--line);background:#151b27;color:var(--text);border-radius:12px;padding:13px;text-align:left;min-height:75px}
.choice strong{display:block;font-size:13px;margin-bottom:5px}.choice small{display:block;color:var(--muted);font-size:11px;line-height:1.4}
.choice.active{border-color:var(--gold);background:#30291e}.template-icon{font-size:21px;margin-bottom:7px}
.primary{width:100%;border:0;border-radius:13px;padding:17px;background:linear-gradient(110deg,#f0d18b,#b9853e);color:#171717;font-weight:900;letter-spacing:1.5px;font-size:16px}
.secondary{border:1px solid var(--line);border-radius:10px;background:var(--panel2);color:var(--text);padding:11px 14px}.gold{color:var(--gold)}
.hint{font-size:11px;color:var(--muted);line-height:1.6;margin-top:8px}.scene{border:1px solid var(--line);background:#151b27;border-radius:13px;padding:14px;margin:12px 0}
.scene-title{display:flex;justify-content:space-between;align-items:center;margin-bottom:13px}.scene-title strong{color:var(--gold);font-size:12px}
.scene textarea{margin-bottom:9px;min-height:65px}.output{white-space:pre-wrap;line-height:1.65;font-size:12px;color:#dce3ed;background:#111722;padding:15px;border-radius:12px;max-height:500px;overflow:auto}
.actions{display:grid;grid-template-columns:repeat(2,1fr);gap:9px;margin-top:12px}footer{text-align:center;color:var(--muted);font-size:10px;padding:30px 0}.hidden{display:none}
.status{font-size:12px;line-height:1.5;margin-top:12px;color:var(--green)}.status.error{color:#ff9b9b}
@media(min-width:700px){.choices{grid-template-columns:repeat(4,minmax(0,1fr))}.templates{grid-template-columns:repeat(4,minmax(0,1fr))}.app{padding:28px}.grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:420px){.app{padding:14px}.panel{padding:13px}.choice{padding:10px}.actions{grid-template-columns:1fr 1fr}}
</style>
</head>
<body>
<div class="app">
<header><div class="brand"><div class="logo">✦</div><div>PECI AI STUDIO<div class="version">AI VIDEO CREATOR · V6</div></div></div><span class="pill">AI CONNECTED</span></header>
<section class="hero"><div class="eyebrow">YOUR STORY. YOUR WORLD.</div><h1>Ubah ide menjadi<br><span class="gold">dunia cerita.</span></h1><p>Tulis judul, pilih dunia cerita, tentukan karakter, lalu biarkan AI membantu menyusun rancangan produksimu.</p></section>
<section class="section"><div class="section-head"><h2><span class="number">01</span> IDE CERITA</h2></div><div class="panel">
<div class="field"><label>Judul atau ide cerita</label><textarea id="idea" rows="3" placeholder="Contoh: Seorang anak menemukan kerajaan tersembunyi di balik hutan misterius..."></textarea></div>
<div class="field"><label>Genre cerita</label><select id="genre"><option>Otomatis mengikuti ide cerita</option><option>Sejarah</option><option>Kerajaan dan istana</option><option>Drama China kerajaan</option><option>Drama China modern</option><option>Kehidupan modern</option><option>Romansa dan keluarga</option><option>Fantasi dan kultivasi</option><option>Reinkarnasi dan perjalanan waktu</option><option>Balas dendam dan pengkhianatan</option><option>Aksi dan petualangan</option><option>Horor dan misteri</option><option>Islami</option><option>Dongeng anak</option><option>Motivasi dan edukasi</option><option>Dokumenter</option><option>Fakta unik</option></select></div>
<div class="grid"><div class="field"><label>Durasi video</label><select id="duration"><option>15 detik</option><option>30 detik</option><option>1 menit</option><option>3 menit</option><option>5 menit</option><option>10 menit</option><option>15 menit</option><option>20 menit</option><option>30 menit</option></select></div>
<div class="field"><label>Format</label><select id="ratio"><option>9:16 Vertikal</option><option>16:9 Horizontal</option><option>1:1 Persegi</option></select></div>
<div class="field"><label>Target penonton</label><select id="audience"><option>Penonton umum</option><option>Anak-anak</option><option>Remaja</option><option>Dewasa</option><option>Keluarga</option></select></div></div></div></section>
<section class="section"><div class="section-head"><h2><span class="number">02</span> TEMPLATE DUNIA CERITA</h2></div><div class="choices templates" id="templates">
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
<button class="choice" data-value="Dokumenter"><div class="template-icon">🎥</div><strong>Dokumenter</strong><small>Fakta dan kejadian nyata</small></button></div></section>
