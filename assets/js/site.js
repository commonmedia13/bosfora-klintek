(() => {
  const d = document, az = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ac = d.querySelector('.acilis,.ic-acilis');
  requestAnimationFrame(() => setTimeout(() => ac && ac.classList.add('hazir'), 60));

  const ust = d.querySelector('.ust');
  const kaydirma = [];
  let bekle = false;
  addEventListener('scroll', () => { if (!bekle) { bekle = true; requestAnimationFrame(() => { kaydirma.forEach(f => f()); bekle = false; }); } }, { passive: true });
  kaydirma.push(() => ust.classList.toggle('dolu', scrollY > 10));

  // mobil menü
  const mm = d.querySelector('.mobil-menu');
  d.querySelectorAll('[data-menu]').forEach(b => b.addEventListener('click', () => {
    const a = b.dataset.menu === 'ac'; mm.classList.toggle('acik', a); d.body.style.overflow = a ? 'hidden' : '';
  }));

  // görünür olma
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('gorunur'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  d.querySelectorAll('.gir,.vurgu,[data-gor]').forEach(el => io.observe(el));

  // beyan: kelimeler kaydırdıkça koyulaşır
  const beyan = [...d.querySelectorAll('.beyan')];
  beyan.forEach(h => { h.innerHTML = h.textContent.trim().split(/\s+/).map(w => `<span class="k">${w}</span>`).join(' '); });
  const beyanG = () => beyan.forEach(h => {
    const r = h.getBoundingClientRect(), vh = innerHeight; if (r.bottom < 0 || r.top > vh) return;
    const ks = h.querySelectorAll('.k'), p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .3)));
    ks.forEach((k, i) => k.classList.toggle('on', i < Math.round(p * ks.length)));
  });
  if (az) beyan.forEach(h => h.querySelectorAll('.k').forEach(k => k.classList.add('on'))); else { kaydirma.push(beyanG); beyanG(); }

  // videolar
  const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { const p = v.play(); p && p.catch(() => {}); } else v.pause(); }), { threshold: .05 });
  d.querySelectorAll('video[data-oto]').forEach(v => { v.muted = true; vio.observe(v); });

  // açılıştaki istek kutusu → iletişim formu
  d.querySelectorAll('form.istek').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault(); const m = f.querySelector('input').value.trim();
    location.href = 'iletisim.html' + (m ? '?mesaj=' + encodeURIComponent(m) : '') + '#form';
  }));
  const q = new URLSearchParams(location.search);
  const ta = d.querySelector('textarea[name="mesaj"]'); if (ta && q.get('mesaj')) ta.value = q.get('mesaj');
  const sel = d.querySelector('select[name="konu"]'); if (sel && q.get('konu')) sel.value = q.get('konu');

  // alan listesi: üstüne gelince / kaydırınca görsel değişir
  d.querySelectorAll('.alan').forEach(a => {
    const li = [...a.querySelectorAll('ol li')], im = [...a.querySelectorAll('.alan-gorsel img')], rz = a.querySelector('.rozet');
    const sec = i => { li.forEach((x, j) => x.classList.toggle('on', i === j)); im.forEach((x, j) => x.classList.toggle('on', i === j)); if (rz) rz.textContent = li[i].dataset.ad; };
    li.forEach((x, i) => x.addEventListener('mouseenter', () => sec(i)));
    sec(0);
    if (matchMedia('(hover:none)').matches) kaydirma.push(() => {
      const m = innerHeight * .55; let en = 0, fark = 1e9;
      li.forEach((x, i) => { const r = x.getBoundingClientRect(), f = Math.abs(r.top + r.height / 2 - m); if (f < fark) { fark = f; en = i; } });
      if (!li[en].classList.contains('on')) sec(en);
    });
  });

  // sekmeler (Geliştir / Yatır / İşlet)
  d.querySelectorAll('[data-sekme]').forEach(s => {
    const b = [...s.querySelectorAll('.sekme button')], p = [...s.querySelectorAll('.panel>div')], g = s.querySelector('.gosterge'),
      im = [...s.querySelectorAll('.kanat-gorsel>img')], amb = s.querySelector('.amblem-don img');
    let i = 0, zam;
    const sec = (j, elle) => {
      i = j; b.forEach((x, k) => x.classList.toggle('on', k === j)); p.forEach((x, k) => x.classList.toggle('on', k === j)); im.forEach((x, k) => x.classList.toggle('on', k === j));
      g.style.left = b[j].offsetLeft + 'px'; g.style.width = b[j].offsetWidth + 'px';
      if (amb) amb.style.transform = `rotate(${j * 120}deg)`;
      clearTimeout(zam); if (!elle && !az) zam = setTimeout(() => sec((i + 1) % b.length), 6500);
    };
    b.forEach((x, k) => x.addEventListener('click', () => sec(k, true)));
    new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? sec(i) : clearTimeout(zam)), { threshold: .4 }).observe(s);
    addEventListener('resize', () => sec(i, true));
    sec(0, true);
  });

  // yaşam döngüsü kartı: bölüm kaydırıldıkça adımlar tamamlanır
  d.querySelectorAll('[data-dongu]').forEach(s => {
    const li = [...s.querySelectorAll('.dk li')], bar = s.querySelector('.dk-cubuk i'), yz = s.querySelector('[data-yuzde]'), ol = s.querySelector('.dk ol');
    const g = () => {
      const r = s.getBoundingClientRect(), vh = innerHeight;
      const p = az ? 1 : Math.min(1, Math.max(0, (vh * .8 - r.top) / (r.height * .9)));
      const n = Math.round(p * li.length);
      li.forEach((x, i) => x.classList.toggle('bitti', i < n));
      bar.style.width = (p * 100) + '%'; yz.textContent = Math.round(p * 100) + '% tamamlandı';
      const hedef = li[Math.max(0, n - 3)]; if (hedef) ol.scrollTop = hedef.offsetTop - li[0].offsetTop;
    };
    kaydirma.push(g); g();
  });

  // alt gezinti: görünür bölümü işaretler
  const ag = [...d.querySelectorAll('.alt-gezinti a')];
  if (ag.length) kaydirma.push(() => {
    let on = ag[0];
    ag.forEach(a => { const h = d.querySelector(a.getAttribute('href')); if (h && h.getBoundingClientRect().top < innerHeight * .4) on = a; });
    ag.forEach(a => a.classList.toggle('on', a === on));
  });

  // iletişim formu → e-posta
  const f = d.querySelector('form[data-eposta]');
  f && f.addEventListener('submit', e => {
    e.preventDefault(); const v = Object.fromEntries(new FormData(f)); delete v.onay;
    const konu = encodeURIComponent('Web sitesi · ' + (v.konu || 'Genel bilgi') + ' · ' + (v.ad || '') + ' ' + (v.soyad || ''));
    const govde = encodeURIComponent(Object.entries(v).map(([a, b]) => a + ': ' + b).join('\n'));
    location.href = `mailto:${f.dataset.eposta}?subject=${konu}&body=${govde}`;
  });
  kaydirma.forEach(f => f());
})();
