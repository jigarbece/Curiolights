/* =========================================================
   CURIO LIGHTS — main.js (elegant, lightweight)
   ========================================================= */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(max-width: 720px)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  $('#year').textContent = new Date().getFullYear();

  /* ---------- Preloader ---------- */
  function initPreloader(done) {
    const pre = $('#preloader');
    const finish = () => { pre.classList.add('done'); done && done(); };
    // small, graceful delay so the brand mark registers
    setTimeout(finish, 900);
  }

  /* ---------- Hero intro ---------- */
  function heroIntro() {
    const hero = $('.hero');
    if (!hero) return;
    requestAnimationFrame(() => hero.querySelectorAll('.reveal, .reveal-line').forEach((el, i) => {
      setTimeout(() => el.closest('.hero') && (el.classList.contains('reveal')
        ? el.classList.add('is-in')
        : el.classList.add('is-in')), reduceMotion ? 0 : 80 + i * 90);
    }));
    // ensure hero block toggles is-in for reveal-line children
    hero.classList.add('is-in');
  }

  /* ---------- Scroll reveals + counters ---------- */
  function initReveals() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -7% 0px' });
    $$('.reveal').forEach(el => { if (!el.closest('.hero')) io.observe(el); });

    const cio = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = +el.dataset.count;
        const suffix = el.dataset.suffix || '';
        const dur = 1500, start = performance.now();
        (function step(now) {
          const k = Math.min((now - start) / dur, 1);
          el.textContent = Math.floor((1 - Math.pow(1 - k, 3)) * target) + suffix;
          if (k < 1) requestAnimationFrame(step);
        })(start);
        cio.unobserve(el);
      });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach(el => cio.observe(el));
  }

  /* ---------- Nav ---------- */
  function initNav() {
    const nav = $('#nav');
    const bar = $('#scrollProgress');
    const onScroll = () => {
      nav.classList.toggle('scrolled', window.scrollY > 40);
      const h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (window.scrollY / h * 100) + '%';
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const burger = $('#burger'), links = $('#navLinks');
    burger.addEventListener('click', () => {
      links.classList.toggle('open');
      burger.classList.toggle('active');
    });
    $$('#navLinks a').forEach(a => a.addEventListener('click', () => {
      links.classList.remove('open'); burger.classList.remove('active');
    }));
  }

  /* ---------- Magnetic buttons ---------- */
  function initMagnetic() {
    if (isTouch || reduceMotion) return;
    $$('.magnetic').forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.2}px, ${y * 0.3}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Contact form (client-side demo) ---------- */
  function initForm() {
    const form = $('#contactForm'), status = $('#formStatus');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.name.value.trim(), email = form.email.value.trim(), msg = form.message.value.trim();
      if (!name || !email || !msg) { status.style.color = '#ff7a2f'; status.textContent = 'Please fill in all fields.'; return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { status.style.color = '#ff7a2f'; status.textContent = 'Please enter a valid email.'; return; }
      status.style.color = '#6a32c9';
      status.textContent = 'Sending…';
      setTimeout(() => {
        status.textContent = `Thanks, ${name.split(' ')[0]}! We'll be in touch within one business day. ✦`;
        form.reset();
      }, 800);
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    initNav();
    initMagnetic();
    initForm();
    initReveals();
    initPreloader(heroIntro);
  });
})();
