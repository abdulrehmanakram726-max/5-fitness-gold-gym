document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Sticky nav background on scroll ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => {
    if (window.scrollY > 40) nav.classList.add('is-scrolled');
    else nav.classList.remove('is-scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Scroll-reveal for [data-reveal] elements ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = (i % 6) * 70; // slight stagger within a batch
          setTimeout(() => el.classList.add('is-visible'), delay);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- Smooth in-page scrolling for nav links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ---------- Live Shift Dial ----------
     Highlights whichever of the 3 real gym shifts is currently
     running, using the visitor's local clock, and slides the
     "now" marker along the rail to match. Shifts (24h, with the
     evening one crossing midnight represented as 17–25):
       06–10  General Floor
       10–17  Ladies Only
       17–25  General Floor (till 1AM)
  -------------------------------------------------------------- */
  const shiftEls = Array.from(document.querySelectorAll('.shift'));
  const nowDot = document.getElementById('shiftNow');
  const clockEl = document.getElementById('liveClock');

  function currentHourFloat() {
    const d = new Date();
    let h = d.getHours() + d.getMinutes() / 60;
    if (h < 6) h += 24; // treat 12am-6am as continuation of previous night (still in 17-25 shift)
    return h;
  }

  function updateShiftBoard() {
    const h = currentHourFloat();
    let activeIndex = -1;

    shiftEls.forEach((el, i) => {
      const start = parseFloat(el.dataset.start);
      const end = parseFloat(el.dataset.end);
      const active = h >= start && h < end;
      el.classList.toggle('is-active', active);
      if (active) activeIndex = i;
    });

    // Position the "now" dot along the rail: map 6..25 hour range to 0-100%
    const railStart = 6, railEnd = 25;
    const pct = Math.min(100, Math.max(0, ((h - railStart) / (railEnd - railStart)) * 100));
    if (nowDot) nowDot.style.left = pct + '%';

    if (clockEl) {
      const d = new Date();
      const timeStr = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const label = activeIndex === -1
        ? `${timeStr} local — floor currently closed`
        : `${timeStr} local — ${shiftEls[activeIndex].querySelector('.shift__who').textContent} shift is live now`;
      clockEl.textContent = label;
    }
  }

  updateShiftBoard();
  setInterval(updateShiftBoard, 30000);

  /* ---------- Hero sweep replay on repeat visits to top ---------- */
  const heroSweep = document.getElementById('heroSweep');
  const hero = document.querySelector('.hero');
  if (heroSweep && hero && 'IntersectionObserver' in window) {
    const heroIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          heroSweep.style.animation = 'none';
          void heroSweep.offsetWidth; // reflow to restart animation
          heroSweep.style.animation = '';
        }
      });
    }, { threshold: 0.6 });
    heroIO.observe(hero);
  }

});
