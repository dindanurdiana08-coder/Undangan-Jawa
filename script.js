(() => {
  const openBtn = document.getElementById('openBtn');
  const cover = document.getElementById('cover');
  const slidesWrap = document.getElementById('slides');
  const slides = slidesWrap ? Array.from(slidesWrap.querySelectorAll('.slide')) : [];
  const musicBtn = document.getElementById('musicBtn');
  const bgm = document.getElementById('bgm');

  const rsvpForm = document.getElementById('rsvpForm');
  const rsvpStatus = document.getElementById('rsvpStatus');
  const wishList = document.getElementById('wishList');
  const wishCount = document.getElementById('wishCount');

  const STORAGE_KEY = 'icha_ryan_wishes_v1';
  // Target waktu acara: Minggu, 14 Februari 2027 pukul 08:00 WIB (+07:00)
  const targetDate = new Date('2027-02-14T08:00:00+07:00').getTime();

  let isPlaying = false;

  // Reveal animasi pada slide aktif
  function triggerReveals(slideEl) {
    if (!slideEl) return;
    const items = slideEl.querySelectorAll('.reveal');
    items.forEach((el) => {
      el.classList.remove('is-visible');
      void el.offsetWidth;
      el.classList.add('is-visible');
    });
  }

  // Kontrol musik
  async function playMusic() {
    if (!bgm || !musicBtn) return;
    try {
      await bgm.play();
      isPlaying = true;
      musicBtn.classList.add('playing');
      musicBtn.textContent = '❚❚';
    } catch (_) {
      isPlaying = false;
      musicBtn.classList.remove('playing');
      musicBtn.textContent = '♪';
    }
  }

  function pauseMusic() {
    if (!bgm || !musicBtn) return;
    bgm.pause();
    isPlaying = false;
    musicBtn.classList.remove('playing');
    musicBtn.textContent = '♪';
  }

  // Tombol buka undangan
  if (openBtn) {
    openBtn.addEventListener('click', () => {
      if (cover) cover.classList.add('is-opened');
      if (slidesWrap) slidesWrap.hidden = false;
      if (musicBtn) musicBtn.hidden = false;

      setTimeout(() => {
        if (cover) cover.style.display = 'none';
        if (slides[0]) {
          slides[0].scrollIntoView({ behavior: 'smooth' });
          triggerReveals(slides[0]);
        }
      }, 350);

      playMusic();
    });
  }

  // Tombol musik pojok
  if (musicBtn) {
    musicBtn.addEventListener('click', () => {
      if (isPlaying) {
        pauseMusic();
      } else {
        playMusic();
      }
    });
  }

  // Tombol navigasi antar slide
  document.querySelectorAll('[data-go-slide]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-go-slide'));
      const targetSlide = slides[idx];
      if (targetSlide) {
        targetSlide.scrollIntoView({ behavior: 'smooth' });
        triggerReveals(targetSlide);
      }
    });
  });

  // Observer agar animasi reveal muncul saat slide digulir
  if ('IntersectionObserver' in window && slides.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            triggerReveals(entry.target);
          }
        });
      },
      { threshold: 0.45 }
    );
    slides.forEach((s) => observer.observe(s));
  }

  // Tombol salin alamat / rekening
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy') || '';
      const originalLabel = btn.textContent;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Tersalin ✓';
      } catch (_) {
        const temp = document.createElement('textarea');
        temp.value = text;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        btn.textContent = 'Tersalin ✓';
      }
      setTimeout(() => {
        btn.textContent = originalLabel;
      }, 1800);
    });
  });

  // Hitung mundur waktu acara
  function updateCountdown() {
    const elD = document.getElementById('cd-d');
    const elH = document.getElementById('cd-h');
    const elM = document.getElementById('cd-m');
    const elS = document.getElementById('cd-s');
    if (!elD || !elH || !elM || !elS) return;

    const now = Date.now();
    const diff = Math.max(0, targetDate - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    elD.textContent = String(days).padStart(2, '0');
    elH.textContent = String(hours).padStart(2, '0');
    elM.textContent = String(minutes).padStart(2, '0');
    elS.textContent = String(seconds).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Penyimpanan & render ucapan RSVP
  function getWishes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function saveWishes(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function renderWishes() {
    const list = getWishes();
    if (wishCount) {
      wishCount.textContent = `${list.length} ucapan`;
    }
    if (!wishList) return;

    if (list.length === 0) {
      wishList.innerHTML = '<p class="small">Belum ada ucapan. Jadilah yang pertama mengirimkan doa restu.</p>';
      return;
    }

    wishList.innerHTML = list
      .map(
        (item) => `
        <article class="wish-card">
          <div class="wish-head">
            <b>${escapeHTML(item.nama)}</b>
            <span>${escapeHTML(item.hadir)} • ${escapeHTML(item.jumlah)} Tamu</span>
          </div>
          ${item.pesan ? `<p class="wish-msg">${escapeHTML(item.pesan)}</p>` : ''}
        </article>
      `
      )
      .join('');
  }

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nama = document.getElementById('f-nama')?.value.trim() || '';
      const hadir = document.getElementById('f-hadir')?.value || '';
      const jumlah = document.getElementById('f-jumlah')?.value || '0';
      const pesan = document.getElementById('f-pesan')?.value.trim() || '';

      if (!nama || !hadir) return;

      const current = getWishes();
      current.unshift({
        nama,
        hadir,
        jumlah,
        pesan,
        createdAt: new Date().toISOString()
      });
      saveWishes(current);
      renderWishes();

      rsvpForm.reset();
      if (rsvpStatus) {
        rsvpStatus.textContent = 'Terima kasih! Konfirmasi & ucapan Anda telah tersimpan.';
      }
    });
  }

  renderWishes();
})();