/* ReezTech — galeri, filter, tilt 3D, lightbox + pembanding foto asli/studio */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const grid = $('#gGrid'), filters = $('#filters');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;
  const L = window.ReezLang, pick = (en, id) => (L ? L.pick(en, id) : en);
  const CAT = { Semua: ['All', 'Semua'], Miniatur: ['Miniature', 'Miniatur'], Enclosure: ['Enclosure', 'Enclosure'], Cosplay: ['Cosplay', 'Cosplay'], Prototipe: ['Prototype', 'Prototipe'], Custom: ['Custom', 'Custom'] };
  const catL = (c) => (CAT[c] ? pick(...CAT[c]) : c);
  const tx = (d) => (L && L.lang === 'id' ? d : { ...d, ...d.en });
  let data = [], view = [], cur = 0, cat = 'Semua', lastFocus = null;

  fetch('./assets/data/gallery.json').then(r => r.json()).then(j => { data = j; build(); })
    .catch(() => { grid.innerHTML = `<p class="g-err">${pick('The gallery could not be loaded. If opened from a local file, run <code>python -m http.server</code> and open localhost.', 'Galeri tidak dapat dimuat. Jika dibuka dari file lokal, jalankan <code>python -m http.server</code> lalu buka localhost.')}</p>`; });

  function build() {
    const cats = ['Semua', ...new Set(data.map(d => d.kategori))];
    filters.innerHTML = '';
    cats.forEach(c => {
      const b = document.createElement('button'); b.className = 'fbtn' + (c === cat ? ' on' : ''); b.textContent = catL(c); b.setAttribute('aria-pressed', c === cat);
      b.onclick = () => { cat = c; [...filters.children].forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); render(true); };
      filters.appendChild(b);
    });
    render(false);
  }

  function render(animate) {
    const draw = () => {
      view = data.filter(d => cat === 'Semua' || d.kategori === cat);
      grid.innerHTML = '';
      view.forEach((d0, i) => {
        const d = tx(d0);
        const c = document.createElement('button'); c.className = 'g-card'; c.type = 'button';
        c.setAttribute('aria-label', pick(`View details of ${d.nama}`, `Lihat detail ${d.nama}`));
        c.innerHTML = `<div class="g-vis"><img src="./assets/img/cutout/${d.cutout}.webp" alt="${d.nama}" loading="lazy"></div>
          <div class="g-meta"><small>${catL(d0.kategori)}</small><h3>${d.nama}</h3><span>${d.material}</span></div>`;
        c.onclick = () => openLb(i);
        if (canHover && !reduce) tilt(c);
        if (animate) { c.classList.add('out'); requestAnimationFrame(() => requestAnimationFrame(() => c.classList.remove('out'))); }
        grid.appendChild(c);
      });
      if (cat === 'Semua') { // kartu penutup: menandakan masih banyak proyek lain
        const m = document.createElement('a'); m.className = 'g-card g-more'; m.href = '#kontak';
        m.innerHTML = `<div class="gm-in"><span class="gm-dots" aria-hidden="true"><i></i><i></i><i></i></span><h3>and many more</h3><p>${pick("Plenty of other projects we've worked on. Tell us your idea.", 'Masih banyak proyek lain yang sudah kami kerjakan. Ceritakan ide Anda.')}</p><b>${pick('Discuss a project →', 'Diskusikan proyek →')}</b></div>`;
        if (animate) { m.classList.add('out'); requestAnimationFrame(() => requestAnimationFrame(() => m.classList.remove('out'))); }
        grid.appendChild(m);
      }
    };
    if (animate && !reduce) { [...grid.children].forEach(c => c.classList.add('out')); setTimeout(draw, 250); } else draw();
  }

  document.addEventListener('langchange', () => {
    if (!data.length) return;
    build();
    if (!lb.hidden) fill(true);
  });

  function tilt(el) {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(700px) rotateX(${(-y * 10).toFixed(1)}deg) rotateY(${(x * 12).toFixed(1)}deg) translateY(-4px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  }

  // Lightbox
  const lb = $('#lb'), setP = (v) => { $('#cmp').style.setProperty('--p', v + '%'); $('#cmpBWrap').style.setProperty('--p', v + '%'); };
  const cmpR = $('#cmpR');
  cmpR.addEventListener('input', () => setP(100 - cmpR.value));

  function fill(keep) {
    const d0 = view[cur], d = tx(d0);
    $('#cmpA').src = `./assets/img/original-web/${d.original}.webp`; $('#cmpA').alt = pick(`Original photo of ${d.nama}`, `Foto asli ${d.nama}`);
    $('#cmpB').src = `./assets/img/cutout/${d.cutout}.webp`; $('#cmpB').alt = pick(`${d.nama}, studio view`, `${d.nama} tampilan studio`);
    $('#lbCat').textContent = catL(d0.kategori); $('#lbTitle').textContent = d.nama; $('#lbDesc').textContent = d.deskripsi;
    [['lbMat', d.material], ['lbSize', d.ukuran], ['lbTime', d.waktu]].forEach(([id, v]) => {
      const el = $('#' + id); el.textContent = v || ''; el.parentElement.hidden = !v;
    });
    $('#lbWa').href = ReezWA(pick(`Hello ReezTech, I'm interested in "${d.nama}" and would like to order something similar.`, `Halo ReezTech, saya tertarik dengan karya "${d.nama}" dan ingin pesan yang serupa.`)); $('#lbWa').target = '_blank'; $('#lbWa').rel = 'noopener';
    if (!keep) { cmpR.value = 100; setP(0); } // mulai dari tampilan studio
  }
  function openLb(i) { cur = i; lastFocus = document.activeElement; fill(); lb.hidden = false; document.body.style.overflow = 'hidden'; $('#lbX').focus(); }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ''; lastFocus && lastFocus.focus(); }
  const go = (d) => { cur = (cur + d + view.length) % view.length; fill(); };
  $('#lbX').onclick = closeLb; $('#lbPrev').onclick = () => go(-1); $('#lbNext').onclick = () => go(1);
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'Tab') { // jebak fokus di dalam dialog
      const f = [...lb.querySelectorAll('button,a,input')].filter(x => x.offsetParent !== null);
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
})();
