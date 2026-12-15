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
});

/* ====== MUSIK ====== */
musicBtn.addEventListener("click", () => {
  if (bgm.paused) { bgm.play(); musicBtn.classList.add("playing"); }
  else { bgm.pause(); musicBtn.classList.remove("playing"); }
});

/* ====== ANIMASI TIAP SLIDE (fade-in + translateY) ====== */
function observeSlides() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.target.classList.toggle("in", e.isIntersecting));
  }, { root: slides, threshold: 0.55 });
  document.querySelectorAll(".slide").forEach((s) => io.observe(s));
}

/* ====== COUNTDOWN ====== */
function tick() {
  let diff = Math.max(0, WEDDING_DATE - new Date());
  const d = Math.floor(diff / 864e5); diff %= 864e5;
  const h = Math.floor(diff / 36e5); diff %= 36e5;
  const m = Math.floor(diff / 6e4);
  const s = Math.floor((diff % 6e4) / 1e3);
  $("cd-d").textContent = d; $("cd-h").textContent = h;
  $("cd-m").textContent = m; $("cd-s").textContent = s;
}
tick(); setInterval(tick, 1000);

/* ====== UCAPAN TAMU (localStorage) ====== */
const loadWishes = () => { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch { return []; } };

function renderWishes() {
  const list = loadWishes(), box = $("wishList");
  $("wishCount").textContent = list.length + " ucapan";
  box.innerHTML = "";
  if (!list.length) { box.innerHTML = '<p class="empty">Belum ada ucapan.</p>'; return; }
  list.slice().reverse().forEach((w) => {
    const item = document.createElement("div"); item.className = "wish";
    const name = document.createElement("b"); name.textContent = w.nama;
    const badge = document.createElement("span");
    badge.className = "badge" + (w.hadir === "Hadir" ? "" : " no"); badge.textContent = w.hadir;
    const msg = document.createElement("div"); msg.textContent = w.pesan;
    item.append(name, badge, msg); box.appendChild(item);
  });
}
renderWishes();

/* ====== RSVP -> GOOGLE SHEETS ====== */
$("rsvpForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = {
    nama: $("f-nama").value.trim(),
    hadir: $("f-hadir").value,
    jumlah: $("f-jumlah").value,
    pesan: $("f-pesan").value.trim(),
    waktu: new Date().toISOString()
  };
  const status = $("rsvpStatus");
  status.textContent = "Mengirim...";
  try {
    // text/plain + no-cors agar Apps Script menerima tanpa preflight CORS
    await fetch(SHEET_URL, {
      method: "POST", mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(data)
    });
    if (data.pesan) {
      const list = loadWishes(); list.push(data);
      localStorage.setItem(STORE_KEY, JSON.stringify(list));
      renderWishes();
    }
    status.textContent = "Terima kasih! RSVP kamu sudah terkirim.";
    e.target.reset();
  } catch (err) {
    status.textContent = "Gagal mengirim. Periksa koneksi lalu coba lagi.";
  }
});
