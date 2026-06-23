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

  /* ---------------------------------------------------------
     THREE.JS — "From idea to product"
     A 3D laptop emits an idea-spark; energy streams up and
     assembles a glowing app/website window in mid-air.
     --------------------------------------------------------- */
  function initWebGL() {
    if (reduceMotion || typeof THREE === 'undefined') return;
    const canvas = $('#webgl');
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 1.5, 9.6);

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(rect.width, 1), h = Math.max(rect.height, 1);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);
    window.addEventListener('resize', resize);

    const root = new THREE.Group();      // tilts with the mouse
    root.scale.setScalar(0.74);
    scene.add(root);

    /* ---- canvas-texture helpers ---- */
    const C = { blue: '#2a3fd0', violet: '#6a32c9', amber: '#f6a02a', orange: '#ff7a2f', ink: '#14132e' };
    const rr = (g, x, y, ww, hh, r) => {
      g.beginPath();
      g.moveTo(x + r, y);
      g.arcTo(x + ww, y, x + ww, y + hh, r); g.arcTo(x + ww, y + hh, x, y + hh, r);
      g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + ww, y, r); g.closePath();
    };
    const radial = (stops) => {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d');
      const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      stops.forEach(([o, col]) => grd.addColorStop(o, col));
      g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    };

    // the laptop screen UI ("the work")
    const screenTex = (() => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 320;
      const g = c.getContext('2d');
      g.fillStyle = '#14132e'; g.fillRect(0, 0, 512, 320);
      const lines = [[C.violet, 200], [C.amber, 120], [C.blue, 260], [C.orange, 90], [C.violet, 170], [C.blue, 220], [C.amber, 140]];
      lines.forEach((l, i) => { g.fillStyle = l[0]; rr(g, 28, 30 + i * 38, l[1], 14, 7); g.fill(); });
      return new THREE.CanvasTexture(c);
    })();

    // the assembled app / website window ("the product")
    const appTex = (() => {
      const c = document.createElement('canvas'); c.width = 512; c.height = 340;
      const g = c.getContext('2d');
      g.fillStyle = '#ffffff'; rr(g, 0, 0, 512, 340, 26); g.fill();
      g.fillStyle = '#eef0f8'; rr(g, 0, 0, 512, 52, 26); g.fill(); g.fillRect(0, 30, 512, 22);
      [C.orange, C.amber, C.violet].forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.arc(28 + i * 22, 26, 7, 0, 7); g.fill(); });
      const hero = g.createLinearGradient(28, 80, 484, 200); hero.addColorStop(0, C.blue); hero.addColorStop(1, C.violet);
      g.fillStyle = hero; rr(g, 28, 76, 456, 120, 16); g.fill();
      g.fillStyle = 'rgba(255,255,255,.9)'; rr(g, 50, 104, 220, 16, 8); g.fill();
      g.fillStyle = 'rgba(255,255,255,.6)'; rr(g, 50, 130, 300, 11, 6); g.fill(); rr(g, 50, 150, 250, 11, 6); g.fill();
      g.fillStyle = C.amber; rr(g, 50, 168, 90, 18, 9); g.fill();
      [0, 1, 2].forEach(i => { g.fillStyle = '#e9ebf4'; rr(g, 28 + i * 156, 214, 140, 96, 14); g.fill();
        g.fillStyle = i === 1 ? C.amber : C.blue; rr(g, 44 + i * 156, 230, 30, 30, 8); g.fill();
        g.fillStyle = '#cfd3e6'; rr(g, 44 + i * 156, 270, 108, 9, 5); g.fill(); rr(g, 44 + i * 156, 286, 80, 9, 5); g.fill(); });
      return new THREE.CanvasTexture(c);
    })();

    /* ---- lighting ---- */
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const key = new THREE.PointLight(0xffe6c4, 1.2, 60); key.position.set(4, 5, 6); scene.add(key);
    const rim = new THREE.PointLight(0x6a32c9, 1.1, 60); rim.position.set(-5, -2, 2); scene.add(rim);

    /* ---- LAPTOP ---- */
    const laptop = new THREE.Group(); root.add(laptop);
    const metal = new THREE.MeshStandardMaterial({ color: 0x3a3470, metalness: 0.7, roughness: 0.35 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(4, 0.16, 2.7), metal);
    laptop.add(base);
    // keyboard deck
    const deck = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 2.1),
      new THREE.MeshStandardMaterial({ color: 0x26224d, metalness: 0.4, roughness: 0.6 }));
    deck.rotation.x = -Math.PI / 2; deck.position.set(0, 0.085, 0.15); laptop.add(deck);
    const trackpad = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.7),
      new THREE.MeshStandardMaterial({ color: 0x322c5c }));
    trackpad.rotation.x = -Math.PI / 2; trackpad.position.set(0, 0.087, 0.95); laptop.add(trackpad);

    // hinged screen
    const hinge = new THREE.Group(); hinge.position.set(0, 0.08, -1.32); laptop.add(hinge);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(4, 2.5, 0.12), metal);
    lid.position.y = 1.25; hinge.add(lid);
    const display = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 2.25),
      new THREE.MeshBasicMaterial({ map: screenTex }));
    display.position.set(0, 1.25, 0.07); hinge.add(display);
    hinge.rotation.x = -1.42; // open the lid, screen facing the viewer

    /* ---- APP WINDOW (the product) hovering above ---- */
    const appGroup = new THREE.Group(); appGroup.position.set(0, 3.15, 0.5); root.add(appGroup);
    const appGlow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.4),
      new THREE.MeshBasicMaterial({ map: radial([[0, 'rgba(150,120,255,0.35)'], [0.5, 'rgba(150,120,255,0.12)'], [1, 'rgba(150,120,255,0)']]), transparent: true, depthWrite: false }));
    appGlow.position.z = -0.05; appGroup.add(appGlow);
    const app = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.19),
      new THREE.MeshBasicMaterial({ map: appTex, transparent: true }));
    appGroup.add(app);

    /* ---- floating component chips ---- */
    const chipMat = (col) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.92 });
    const chips = [];
    [[C.amber, -2.5, 1.6], [C.blue, 2.4, 2.2], [C.orange, -2.2, 3.4], [C.violet, 2.3, 3.7]].forEach(([col, x, y]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.08), chipMat(new THREE.Color(col)));
      m.position.set(x, y, 0.3); m.userData = { baseY: y, ph: Math.random() * 6 }; root.add(m); chips.push(m);
    });

    /* ---- idea spark above ---- */
    const spark = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 24),
      new THREE.MeshBasicMaterial({ color: 0xffd479 }));
    spark.position.set(0, 5.0, 0.5); root.add(spark);
    const sparkGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: radial([[0, 'rgba(255,200,90,0.9)'], [0.4, 'rgba(255,160,60,0.4)'], [1, 'rgba(255,160,60,0)']]),
      transparent: true, depthWrite: false
    }));
    sparkGlow.scale.set(1.6, 1.6, 1); spark.add(sparkGlow);

    /* ---- energy stream: screen -> app ---- */
    const SCOUNT = isTouch ? 90 : 220;
    const spos = new Float32Array(SCOUNT * 3), sprog = new Float32Array(SCOUNT);
    const scol = new Float32Array(SCOUNT * 3);
    const spal = [new THREE.Color(C.amber), new THREE.Color(C.orange), new THREE.Color(C.violet), new THREE.Color(C.blue)];
    for (let i = 0; i < SCOUNT; i++) {
      sprog[i] = Math.random();
      const c = spal[(Math.random() * spal.length) | 0];
      scol[i * 3] = c.r; scol[i * 3 + 1] = c.g; scol[i * 3 + 2] = c.b;
    }
    const sgeo = new THREE.BufferGeometry();
    sgeo.setAttribute('position', new THREE.BufferAttribute(spos, 3));
    sgeo.setAttribute('color', new THREE.BufferAttribute(scol, 3));
    const dot = radial([[0, 'rgba(255,255,255,1)'], [0.4, 'rgba(255,255,255,0.8)'], [1, 'rgba(255,255,255,0)']]);
    const stream = new THREE.Points(sgeo, new THREE.PointsMaterial({
      size: 0.16, map: dot, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    root.add(stream);
    const start = new THREE.Vector3(0, 1.0, 0.1), end = new THREE.Vector3(0, 2.9, 0.5);

    /* ---- ambient brand dust ---- */
    const DCOUNT = isTouch ? 70 : 150;
    const dpos = new Float32Array(DCOUNT * 3), dcol = new Float32Array(DCOUNT * 3);
    for (let i = 0; i < DCOUNT; i++) {
      dpos[i * 3] = (Math.random() - 0.5) * 11; dpos[i * 3 + 1] = (Math.random() - 0.5) * 9; dpos[i * 3 + 2] = (Math.random() - 0.5) * 5;
      const c = spal[(Math.random() * spal.length) | 0]; dcol[i * 3] = c.r; dcol[i * 3 + 1] = c.g; dcol[i * 3 + 2] = c.b;
    }
    const dgeo = new THREE.BufferGeometry();
    dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
    dgeo.setAttribute('color', new THREE.BufferAttribute(dcol, 3));
    const dust = new THREE.Points(dgeo, new THREE.PointsMaterial({ size: 0.08, map: dot, vertexColors: true, transparent: true, opacity: 0.7, depthWrite: false }));
    scene.add(dust);

    /* ---- one-time "build" intro ---- */
    let built = 0; // 0..1
    const startTime = performance.now();

    /* ---- interaction ---- */
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    window.addEventListener('pointermove', (e) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5);
      pointer.ty = (e.clientY / window.innerHeight - 0.5);
    });

    const clock = new THREE.Clock();
    (function render() {
      const t = clock.getElapsedTime();
      built = Math.min((performance.now() - startTime) / 1400, 1);
      const ease = 1 - Math.pow(1 - built, 3);

      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      root.rotation.y = Math.sin(t * 0.25) * 0.18 + pointer.x * 0.5;
      root.rotation.x = -0.04 + Math.sin(t * 0.3) * 0.04 + pointer.y * 0.18;

      // app window assembles in, then gently floats
      appGroup.scale.setScalar(ease);
      app.material.opacity = ease;
      appGlow.material.opacity = ease;
      appGroup.position.y = 3.15 + Math.sin(t * 1.1) * 0.07;
      appGroup.rotation.z = Math.sin(t * 0.6) * 0.02;

      // chips float + fade in
      chips.forEach((m, i) => {
        m.material.opacity = 0.92 * ease;
        m.position.y = m.userData.baseY + Math.sin(t * 1.2 + m.userData.ph) * 0.18;
        m.rotation.x = t * 0.6 + i; m.rotation.y = t * 0.5 + i;
      });

      // spark pulse
      const ps = 1 + Math.sin(t * 3) * 0.18;
      spark.scale.setScalar(ps);
      sparkGlow.material.opacity = 0.7 + Math.sin(t * 3) * 0.25;
      spark.position.y = 5.0 + Math.sin(t * 1.4) * 0.12;

      // energy stream screen -> app
      for (let i = 0; i < SCOUNT; i++) {
        sprog[i] += 0.006 + (i % 5) * 0.0006;
        if (sprog[i] > 1) sprog[i] -= 1;
        const p = sprog[i];
        const wob = Math.sin(p * Math.PI * 3 + i) * 0.18 * (1 - Math.abs(p - 0.5) * 1.2);
        spos[i * 3] = start.x + (end.x - start.x) * p + wob;
        spos[i * 3 + 1] = start.y + (end.y - start.y) * p;
        spos[i * 3 + 2] = start.z + (end.z - start.z) * p + Math.cos(p * Math.PI * 3 + i) * 0.12;
      }
      sgeo.attributes.position.needsUpdate = true;
      stream.material.opacity = 0.4 + 0.55 * Math.min(built * 1.5, 1);

      dust.rotation.y = t * 0.03;

      camera.position.x += (pointer.x * 0.7 - camera.position.x) * 0.05;
      camera.position.y += (1.5 - pointer.y * 0.5 - camera.position.y) * 0.05;
      camera.lookAt(0, 1.4, 0);

      renderer.render(scene, camera);
      requestAnimationFrame(render);
    })();
  }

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
    initWebGL();
    initNav();
    initMagnetic();
    initForm();
    initReveals();
    initPreloader(heroIntro);
  });
})();
