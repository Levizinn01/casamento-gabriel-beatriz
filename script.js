(() => {
  'use strict';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WHATSAPP = '5575992438439'; // (75) 99243-8439 com DDI do Brasil
  const TARGET = new Date('2027-07-17T16:00:00-03:00').getTime(); // 16h de Brasília (UTC-3)

  /* Menu translúcido ao rolar */
  const nav = document.getElementById('nav');
  const cover = document.getElementById('capa');
  const onScrollNav = () => nav.classList.toggle('is-solid', scrollY > cover.offsetHeight - 120);

  /* Rolagem suave */
  document.querySelectorAll('[data-scroll], .nav a').forEach(a =>
    a.addEventListener('click', e => {
      const t = document.querySelector(a.getAttribute('href'));
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); }
    }));

  /* Efeito de digitação */
  const typedEl = document.getElementById('typed');
  const phrase = 'O início de uma vida inteira juntos.';
  function startTyping() {
  if (reduceMotion) typedEl.textContent = phrase;
  else setTimeout(() => {
    let i = 0;
    const t = setInterval(() => {
      typedEl.textContent = phrase.slice(0, ++i);
      if (i >= phrase.length) clearInterval(t);
    }, 70);
  }, 4000);
  }

  /* Abertura do convite */
  const intro = document.getElementById('intro');
  document.body.classList.add('locked');
  document.getElementById('openInvite').addEventListener('click', () => {
    intro.classList.add('out');
    document.body.classList.remove('locked');
    startTyping();
    setTimeout(() => intro.remove(), 1300);
  });

  /* Contagem regressiva real */
  const units = {};
  document.querySelectorAll('[data-unit]').forEach(el => units[el.dataset.unit] = el);
  const grid = document.getElementById('countGrid');
  const done = document.getElementById('countDone');
  const pad = (n, l) => String(n).padStart(l, '0');
  function setUnit(k, val) {
    const el = units[k];
    if (el.textContent === val) return;
    el.textContent = val;
    el.classList.remove('tick');
    void el.offsetWidth;
    el.classList.add('tick');
  }
  function updateCount() {
    const diff = TARGET - Date.now();
    if (diff <= 0) {
      grid.hidden = true; done.hidden = false;
      clearInterval(timer);
      return;
    }
    const s = Math.floor(diff / 1000);
    setUnit('d', pad(Math.floor(s / 86400), 3));
    setUnit('h', pad(Math.floor(s % 86400 / 3600), 2));
    setUnit('m', pad(Math.floor(s % 3600 / 60), 2));
    setUnit('s', pad(s % 60, 2));
  }
  const timer = setInterval(updateCount, 1000);
  updateCount();

  /* Revelação ao rolar */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .15 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* Parallax nas fotos da galeria */
  const pimgs = [...document.querySelectorAll('[data-parallax]')];
  function parallax() {
    if (reduceMotion) return;
    const vh = innerHeight;
    pimgs.forEach(img => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = (r.top + r.height / 2 - vh / 2) / vh; // -1..1
      img.style.translate = `0 ${(-p * 8).toFixed(2)}%`;
    });
  }
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScrollNav(); parallax(); ticking = false; });
  }, { passive: true });
  onScrollNav(); parallax();

  /* Lightbox */
  const lb = document.getElementById('lightbox');
  const lbImg = lb.querySelector('img');
  const closeLb = () => { lb.hidden = true; document.body.style.overflow = ''; };
  document.querySelectorAll('.ph').forEach(f => f.addEventListener('click', () => {
    const img = f.querySelector('img');
    if (!img) return;
    lbImg.src = f.dataset.full; lbImg.alt = img.alt;
    lb.hidden = false; document.body.style.overflow = 'hidden';
  }));
  lb.addEventListener('click', e => { if (e.target !== lbImg) closeLb(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

  /* Formulário de presença → WhatsApp */
  const form = document.getElementById('rsvpForm');
  const sent = document.getElementById('sent');
  const waBtn = document.getElementById('waBtn');
  const setInvalid = (name, bad) => {
    const err = form.querySelector(`.err[data-for="${name}"]`);
    err.parentElement.classList.toggle('invalid', bad);
  };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const nome = form.nome.value.trim();
    const presenca = form.presenca.value;
    const mensagem = form.mensagem.value.trim();
    setInvalid('nome', !nome);
    setInvalid('presenca', !presenca);
    if (!nome || !presenca) return;

    const resposta = presenca === 'sim'
      ? 'confirmo minha presença no casamento'
      : 'infelizmente não poderei comparecer ao casamento';
    let texto = `Olá, Gabriel & Beatriz! Aqui é ${nome} e ${resposta}, no dia 17/07/2027 às 16h.`;
    if (mensagem) texto += `\n\nMensagem: ${mensagem}`;

    waBtn.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
    form.hidden = true;
    sent.hidden = false;
    sent.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  });
  form.addEventListener('input', () => form.querySelectorAll('.invalid').forEach(f => f.classList.remove('invalid')));
  document.getElementById('editBtn').addEventListener('click', () => {
    sent.hidden = true; form.hidden = false;
  });

  /* Partículas luminosas e pétalas de lavanda */
  const cv = document.getElementById('particles');
  const ctx = cv.getContext('2d');
  let W, H, dots = [], petals = [];
  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * d; cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const mkDot = () => ({ x: rnd(0, W), y: rnd(0, H), r: rnd(.8, 2.6), vy: rnd(.1, .4), ph: rnd(0, 6.28), sp: rnd(.01, .03) });
  const mkPetal = (top) => ({
    x: rnd(0, W), y: top ? rnd(-H * .2, -10) : rnd(0, H), s: rnd(5, 11),
    vy: rnd(.5, 1.3), vx: rnd(-.3, .5), rot: rnd(0, 6.28), vr: rnd(-.025, .025),
    ph: rnd(0, 6.28), c: Math.random() > .5 ? '#C8B6E2' : '#b49bd6'
  });
  function init() {
    resize();
    const area = W * H;
    dots = Array.from({ length: Math.round(area / 16000) }, mkDot);
    petals = Array.from({ length: Math.round(area / 45000) + 8 }, () => mkPetal(false));
  }
  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    for (const d of dots) {
      d.y -= d.vy; d.ph += d.sp;
      if (d.y < -5) { d.y = H + 5; d.x = rnd(0, W); }
      const a = .35 + Math.sin(d.ph) * .35;
      const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 4);
      g.addColorStop(0, `rgba(255,248,225,${a})`);
      g.addColorStop(1, 'rgba(255,248,225,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 4, 0, 6.28); ctx.fill();
    }
    for (const p of petals) {
      p.y += p.vy; p.ph += .02; p.rot += p.vr;
      p.x += p.vx + Math.sin(p.ph) * .6;
      if (p.y > H + 20 || p.x > W + 30) Object.assign(p, mkPetal(true));
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.scale(1, .55 + Math.abs(Math.sin(p.ph)) * .45);
      ctx.globalAlpha = .85; ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.ellipse(0, 0, p.s * .45, p.s, 0, 0, 6.28); ctx.fill();
      ctx.restore();
    }
    if (!document.hidden) raf = requestAnimationFrame(frame);
  }
  let raf;
  if (!reduceMotion) {
    init();
    raf = requestAnimationFrame(frame);
    addEventListener('resize', init);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) raf = requestAnimationFrame(frame); });
  }
})();
