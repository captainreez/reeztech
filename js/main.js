/* ReezTech — interaksi umum */
(() => {
  'use strict';
  // ====== ISI DI SINI ======
  const EMAIL = 'reeztechcorp@gmail.com';
  // =========================
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;

  const L = window.ReezLang, pick = (en, id) => (L ? L.pick(en, id) : en);
  window.ReezMail = (msg, subject = pick('3D print order / consultation', 'Pesanan / konsultasi 3D print')) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(msg)}`;

  const WA='6287785977081';
  window.ReezWA = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  // Tautan WhatsApp (data-wa) dan email (data-mail); dipasang ulang saat bahasa berganti
  const linkContact = () => {
    const dflt = pick("Hello ReezTech, I'd like to ask a question.", 'Halo ReezTech, saya ingin bertanya.');
    $$('[data-wa]').forEach(a => {
      if (a.id !== 'lbWa') { a.href = ReezWA(a.dataset.msg || dflt); a.target = '_blank'; a.rel = 'noopener'; }
    });
    $$('[data-mail]').forEach(a => { if (a.id !== 'lbWa') a.href = ReezMail(a.dataset.msg || dflt); });
  };
  linkContact();

  // Loader
  const loader = $('#loader');
  const hideLoader = () => loader.classList.add('done');
  addEventListener('load', () => setTimeout(hideLoader, 600));
  setTimeout(hideLoader, 1800);

  // Navbar
  const nav = $('#nav'), toTop = $('#toTop');
  const onScroll = () => {
    nav.classList.toggle('scrolled', scrollY > 10);
    toTop.classList.toggle('show', scrollY > 700);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toTop.onclick = () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });

  const burger = $('#burger'), menu = $('#menu');
  const setMenu = (o) => { menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? pick('Close menu', 'Tutup menu') : pick('Open menu', 'Buka menu')); };
  burger.onclick = () => setMenu(!menu.classList.contains('open'));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Reveal saat scroll
  const io = new IntersectionObserver((es) => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12 });
  $$('.reveal').forEach(el => io.observe(el));

  // Timeline proses menyala berurutan
  const tio = new IntersectionObserver((es) => es.forEach(e => {
    if (e.isIntersecting) {
      const i = $$('.tl-i').indexOf(e.target);
      setTimeout(() => e.target.classList.add('on'), reduce ? 0 : i * 120);
      tio.unobserve(e.target);
    }
  }), { threshold: .3 });
  $$('.tl-i').forEach(el => tio.observe(el));

  // Counter (hanya jika data-count diisi)
  const cio = new IntersectionObserver((es) => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || '';
    cio.unobserve(el);
    if (reduce) { el.textContent = to + suf; return; }
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min((t - t0) / 1400, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + (p === 1 ? suf : '');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('.count[data-count]').forEach(el => cio.observe(el));

  // Carousel 3D hero
  const items = [
    ['kr260-case-depan', ['KR260 Case', 'Casing KR260'], ['Custom Kria KR260 case', 'Casing kustom Kria KR260']],
    ['biodetect-terakit', ['Custom Chassis Robot', 'Custom Chassis Robot'], ['Custom Chassis Robot', 'Custom Chassis Robot']],
    ['model-drone-mq9', ['Drone Miniature', 'Miniatur Drone'], ['Long-wing drone miniature with stand', 'Miniatur drone sayap panjang dengan stand']],
    ['topeng-hewan-hitam-1', ['Cosplay Mask', 'Topeng Cosplay'], ['Black animal head mask', 'Topeng kepala hewan hitam']],
    ['komponen-kipas-putih-1', ['Prototype Part', 'Prototipe Part'], ['Finned component housing prototype', 'Prototipe rumah komponen bersirip']],
  ];
  const ring = $('#ring'), stage = $('#stage'), ringName = $('#ringName');
  const N = items.length, STEP = 360 / N;
  const R = () => (innerWidth < 600 ? 125 : 225);
  items.forEach(([f, , alt], i) => {
    const d = document.createElement('div'); d.className = 'it';
    const im = new Image(); im.src = `./assets/img/cutout/${f}.webp`; im.alt = pick(...alt); im.draggable = false;
    if (i) im.loading = 'lazy'; d.appendChild(im); ring.appendChild(d);
  });
  const els = $$('.it', ring);
  let ry = 0, vel = reduce ? 0 : .18, drag = false, lx = 0, last = -1;
  const paint = () => {
    const r = R();
    els.forEach((el, i) => {
      const a = i * STEP;
      el.style.transform = `rotateY(${a}deg) translateZ(${r}px)`;
    });
    ring.style.transform = `rotateY(${ry}deg)`;
    let best = 0, bz = -2;
    els.forEach((el, i) => {
      const ang = ((i * STEP + ry) % 360 + 360) % 360;
      const z = Math.cos(ang * Math.PI / 180);
      el.style.opacity = (.25 + .75 * (z + 1) / 2).toFixed(2);
      el.style.zIndex = Math.round(z * 10) + 10;
      if (z > bz) { bz = z; best = i; }
    });
    if (best !== last) { last = best; ringName.textContent = pick(...items[best][1]); }
  };
  const loop = () => { if (!drag) ry += vel; paint(); requestAnimationFrame(loop); };
  stage.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', e => { if (!drag) return; ry += (e.clientX - lx) * .4; lx = e.clientX; });
  const end = () => { drag = false; };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  stage.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') ry += STEP; if (e.key === 'ArrowRight') ry -= STEP; });
  stage.tabIndex = 0;
  if (reduce) paint(); else requestAnimationFrame(loop);

  // Material
  const mats = [
    { n: 'PLA', en: { t: 'Easy, sharp detail', d: 'The most common choice for prototypes, miniatures, and displays. Easy to print with a smooth surface.', u: ['Visual prototypes & models', 'Miniatures and collectibles', 'Non-structural parts'], k: 'Brittle and not very heat resistant (softens around 55–60 °C).' },
      id: { t: 'Mudah, detail tajam', d: 'Pilihan paling umum untuk prototipe, miniatur, dan display. Mudah dicetak dengan permukaan halus.', u: ['Prototipe visual & maket', 'Miniatur dan koleksi', 'Part non-struktural'], k: 'Getas dan kurang tahan panas (melunak sekitar 55–60 °C).' }, b: [3, 1, 1, 5] },
    { n: 'PETG', en: { t: 'Strong & moisture resistant', d: 'A balance of strength, flexibility, and chemical resistance. Suited to parts used every day.', u: ['Electronics enclosures', 'Functional parts', 'Containers / parts exposed to water'], k: 'The surface is slightly glossier and can leave thin strings.' },
      id: { t: 'Kuat & tahan lembab', d: 'Seimbang antara kekuatan, kelenturan, dan ketahanan kimia. Cocok untuk part yang dipakai harian.', u: ['Casing elektronik', 'Part fungsional', 'Wadah / part terkena air'], k: 'Permukaan sedikit lebih licin dan bisa meninggalkan benang tipis.' }, b: [4, 3, 3, 4] },
    { n: 'TPU', en: { t: 'Flexible & elastic', d: 'A rubber-like material that absorbs impact and bends without breaking.', u: ['Bumpers & vibration dampers', 'Soles / grips / gaskets', 'Protective cases'], k: 'Prints slowly; very fine detail is harder to achieve.' },
      id: { t: 'Fleksibel & lentur', d: 'Material karet yang menyerap benturan dan bisa ditekuk tanpa patah.', u: ['Bumper & peredam getar', 'Sol / grip / gasket', 'Casing pelindung'], k: 'Dicetak lambat; detail sangat halus lebih sulit.' }, b: [2, 5, 2, 3] },
  ];
  const tabs = $('#matTabs'), body = $('#matBody');
  const labs = { en: ['Strength', 'Flexibility', 'Heat resistance', 'Detail'], id: ['Kekuatan', 'Kelenturan', 'Tahan panas', 'Detail'] };
  let matIdx = 0;
  const showMat = (i) => {
    matIdx = i;
    const lg = L ? L.lang : 'en', lab = labs[lg];
    $$('.tab', tabs).forEach((b, j) => b.setAttribute('aria-selected', j === i));
    const m = { n: mats[i].n, b: mats[i].b, ...mats[i][lg] };
    body.id = 'matBody'; body.setAttribute('aria-labelledby', 'tab' + i);
    body.innerHTML = `<div><h3>${m.n} <small style="font-weight:500;color:#555B63;font-size:.9rem">— ${m.t}</small></h3><p>${m.d}</p><ul>${m.u.map(x => `<li>${x}</li>`).join('')}</ul><p style="margin-top:.8rem;font-size:.88rem"><b>${lg === 'id' ? 'Catatan' : 'Note'}:</b> ${m.k}</p></div>
    <div class="bars">${m.b.map((v, k) => `<div class="bar"><label><span>${lab[k]}</span><span>${v}/5</span></label><div><i data-w="${v * 20}"></i></div></div>`).join('')}</div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => $$('.bar i', body).forEach(b => b.style.width = b.dataset.w + '%')));
  };
  mats.forEach((m, i) => {
    const b = document.createElement('button'); b.className = 'tab'; b.id = 'tab' + i; b.role = 'tab'; b.textContent = m.n;
    b.onclick = () => showMat(i); tabs.appendChild(b);
  });
  showMat(0);

  // Hotspot printer
  const tip = $('#hsTip');
  const showHs = (h) => {
    $$('.hs').forEach(x => x.classList.remove('on')); h.classList.add('on');
    tip.innerHTML = `<b>${h.dataset.t}</b><br>${h.dataset.d}`;
  };
  $$('.hs').forEach(h => {
    const show = () => showHs(h);
    h.addEventListener('click', show); h.addEventListener('mouseenter', () => canHover && show()); h.addEventListener('focus', show);
  });

  // Tampilan proyek (terurai / terakit)
  $$('[data-proj]').forEach(card => {
    const img = $('.proj-img', card);
    $$('.pv', card).forEach(b => b.addEventListener('click', () => {
      if (b.classList.contains('on')) return;
      $$('.pv', card).forEach(x => x.classList.toggle('on', x === b));
      img.classList.add('swap');
      setTimeout(() => {
        img.src = `./assets/img/cutout/${b.dataset.src}.webp`; img.alt = b.dataset.alt; card.dataset.swapped = '1';
        img.onload = () => img.classList.remove('swap');
      }, reduce ? 0 : 220);
    }));
  });

  // Form → email
  $('#orderForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target), g = (k) => (f.get(k) || '').toString().trim();
    const id = L && L.lang === 'id';
    const msg = (id ? [
      'Halo ReezTech, saya ingin minta estimasi cetak 3D.',
      g('nama') && `Nama: ${g('nama')}`,
      `Layanan: ${g('layanan')}`,
      `Material: ${g('material')}`,
      `Jumlah: ${g('jumlah') || 1}`,
      g('ukuran') && `Perkiraan ukuran: ${g('ukuran')}`,
      g('catatan') && `Catatan: ${g('catatan')}`,
      'Saya lampirkan file/referensi pada email ini.',
    ] : [
      'Hello ReezTech, I would like to request a 3D printing estimate.',
      g('nama') && `Name: ${g('nama')}`,
      `Service: ${g('layanan')}`,
      `Material: ${g('material')}`,
      `Quantity: ${g('jumlah') || 1}`,
      g('ukuran') && `Estimated size: ${g('ukuran')}`,
      g('catatan') && `Notes: ${g('catatan')}`,
      "I'll attach the file/reference to this email.",
    ]).filter(Boolean).join('\n');
    location.href = ReezMail(msg, `${id ? 'Estimasi' : 'Estimate'}: ${g('layanan')}`);
  });

  // Ganti bahasa: segarkan bagian yang dibuat lewat JS
  document.addEventListener('langchange', () => {
    linkContact();
    setMenu(menu.classList.contains('open'));
    last = -1; els.forEach((el, i) => { el.firstChild.alt = pick(...items[i][2]); });
    showMat(matIdx);
    const on = $('.hs.on'); if (on) showHs(on);
    $$('[data-proj]').forEach(card => { if (card.dataset.swapped) { const b = $('.pv.on', card); if (b) $('.proj-img', card).alt = b.dataset.alt; } });
  });

  $('#yr').textContent = new Date().getFullYear();
})();
