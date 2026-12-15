/* ====== KONFIGURASI ====== */
const SHEET_URL = "GANTI_DENGAN_URL_APPS_SCRIPT"; // URL Web App Google Apps Script
const WEDDING_DATE = new Date("2027-02-14T08:00:00+07:00"); // ganti sesuai tanggal akad
const STORE_KEY = "ucapan-icha-ryan";

const $ = (id) => document.getElementById(id);
const cover = $("cover"), slides = $("slides"), bgm = $("bgm"), musicBtn = $("musicBtn");

/* ====== BUKA UNDANGAN ====== */
$("openBtn").addEventListener("click", () => {
  slides.hidden = false;
  cover.classList.add("hide");
  musicBtn.hidden = false;
  bgm.play().then(() => musicBtn.classList.add("playing")).catch(() => {});
  setTimeout(() => cover.remove(), 1500);
  observeSlides();


/* ===== GANTI DATA DI SINI ===== */
const SHEET_URL = ""; // tempel URL Web App Apps Script
const DATA = {
  pasangan:"Aisyah & Fadlan",
  wanita:"Aisyah Putri", ortuWanita:"Putri dari Bapak Ahmad & Ibu Siti",
  pria:"Fadlan Ramadhan", ortuPria:"Putra dari Bapak Hasan & Ibu Aminah",
  tanggal:"Minggu, 14 Februari 2027",
  jamAkad:"08.00 – 10.00 WIB", tempatAkad:"Masjid Agung Depok",
  jamResepsi:"11.00 – 14.00 WIB", tempatResepsi:"Nama Gedung, Depok",
  rekening:"Bank BCA 1234567890 a.n. Aisyah Putri"
};
const WAKTU_ACARA = "2027-02-14T08:00:00+07:00";
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
$$('[data-k]').forEach(e => e.textContent = DATA[e.dataset.k]);
$$('[data-map]').forEach(a => a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(DATA[a.dataset.map]));
const to = new URLSearchParams(location.search).get('to');
if (to) { $('#guest').textContent = to; $('#nama').value = to; }

// musik
const audio = $('#audio'), mb = $('#music');
const ikon = () => { mb.textContent = audio.paused ? '▶' : '❚❚'; mb.setAttribute('aria-label', audio.paused ? 'Putar musik' : 'Jeda musik'); };
audio.onplay = audio.onpause = ikon;
mb.onclick = () => audio.paused ? audio.play().catch(ikon) : audio.pause();

// animasi slide
const io = new IntersectionObserver(list => list.forEach(x => x.target.classList.toggle('in', x.isIntersecting)), {threshold:.15});
$$('section').forEach(s => s.querySelectorAll('.r').forEach((e,i) => e.style.transitionDelay = i * .15 + 's'));

$('#open').onclick = () => {
  $('#open').disabled = true;
  audio.play().catch(ikon); mb.hidden = false;
  scrollTo(0,0);
  $('#cover').classList.add('open');
  setTimeout(() => { $('#cover').hidden = true; document.body.classList.remove('lock'); }, 2400);
  setTimeout(() => $$('.r').forEach(e => io.observe(e)), 900);
};

// countdown
function tick(){
  let t = Math.max(0, Math.floor((new Date(WAKTU_ACARA) - Date.now()) / 1000));
  $('#d').textContent = Math.floor(t/86400);
  $('#h').textContent = Math.floor(t/3600)%24;
  $('#m').textContent = Math.floor(t/60)%60;
  $('#s').textContent = t%60;
}
tick(); setInterval(tick, 1000);

$('#copy').onclick = async e => {
  try { await navigator.clipboard.writeText(DATA.rekening.match(/\d{6,}/)[0]); e.target.textContent = 'Nomor tersalin'; }
  catch { e.target.textContent = 'Salin manual dari teks di atas'; }
};

// ucapan
let ucapan = [];
try { ucapan = JSON.parse(localStorage.getItem('ucapan')) || []; } catch {}
function render(){
  $('#total').textContent = ucapan.length + ' ucapan';
  $('#list').replaceChildren(...ucapan.map(u => {
    const li = document.createElement('li'), b = document.createElement('strong'), k = document.createElement('small'), p = document.createElement('p');
    b.textContent = u.nama; k.textContent = u.hadir; p.textContent = u.pesan;
    li.append(b, k, p); return li;
  }));
}
render();

$('#rsvp').onsubmit = async e => {
  e.preventDefault();
  const f = e.target, st = $('#status'), btn = $('#send');
  const data = {...Object.fromEntries(new FormData(f)), waktu:new Date().toLocaleString('id-ID')};
  data.nama = data.nama.trim(); data.pesan = data.pesan.trim();
  if (!data.nama) { st.textContent = 'Isi nama terlebih dahulu.'; return; }
  btn.disabled = true; st.textContent = 'Mengirim…';
  try {
    if (SHEET_URL) await fetch(SHEET_URL, {method:'POST', mode:'no-cors', headers:{'Content-Type':'text/plain;charset=utf-8'}, body:JSON.stringify(data)});
    ucapan.unshift(data); render();
    try { localStorage.setItem('ucapan', JSON.stringify(ucapan)); } catch {}
    st.textContent = SHEET_URL ? 'Terima kasih! RSVP kamu sudah terkirim.' : 'Tersimpan di perangkat ini saja (SHEET_URL belum diisi).';
    f.reset();
  } catch {
    st.textContent = 'Gagal terkirim. Periksa koneksi lalu coba lagi.';
  }
  btn.disabled = false;
};
