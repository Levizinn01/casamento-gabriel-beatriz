(() => {
  'use strict';

  const WHATSAPP = '5575992438439';                                   // (75) 99243-8439, com DDI 55
  const TARGET = new Date('2027-07-17T16:00:00-03:00').getTime();     // 16h, horário de Brasília (UTC-3)
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const body = document.body;

  /* ── Abertura do envelope ─────────────────── */
  const intro = $('#intro');
  const openInvite = () => {
    if (intro.classList.contains('is-open')) return;
    intro.classList.add('is-open');
    const wait = reduceMotion ? 0 : 1900;
    setTimeout(() => {
      intro.classList.add('is-gone');
      body.classList.remove('locked');
      body.classList.add('opened');
      startTyping();
      petals.boost();
      setTimeout(() => intro.remove(), 1300);
    }, wait);
  };
  $('#openInvite').addEventListener('click', openInvite);
  $('#envelope').addEventListener('click', openInvite);
  scrollTo(0, 0);

  /* ── Frase com efeito de digitação ────────── */
  const typed = $('#typed');
  const phrase = 'O início de uma vida inteira juntos.';
  function startTyping() {
    if (reduceMotion) { typed.textContent = phrase; return; }
    setTimeout(() => {
      let i = 0;
      const step = () => {
        typed.textContent = phrase.slice(0, ++i);
        if (i < phrase.length) setTimeout(step, phrase[i - 1] === ' ' ? 110 : 55 + Math.random() * 45);
      };
      step();
    }, 4900);
  }

  /* ── Menu ─────────────────────────────────── */
  const nav = $('#nav');
  const toggle = $('#navToggle');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('menu-open');
    toggle.setAttribute('aria-expanded', open);
    body.style.overflow = open ? 'hidden' : '';
  });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    nav.classList.remove('menu-open');
    toggle.setAttribute('aria-expanded', false);
    body.style.overflow = '';
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }));

  /* ── Contagem regressiva ──────────────────── */
  const units = Object.fromEntries($$('[data-unit]').map(el => [el.dataset.unit, el]));
  const pad = (n, l = 2) => String(n).padStart(l, '0');
  function setUnit(key, value) {
    const box = units[key];
    const current = box.querySelector('span:not(.out)');
    if (current && current.textContent === value) return;
    if (!current || reduceMotion) { box.innerHTML = `<span>${value}</span>`; return; }
    current.className = 'out';
    const next = document.createElement('span');
    next.className = 'in';
    next.textContent = value;
    box.appendChild(next);
    setTimeout(() => current.remove(), 600);
  }
  let timer;
  function tick() {
    const diff = TARGET - Date.now();
    if (diff <= 0) {
      $('#countGrid').hidden = true;
      $('#countDone').hidden = false;
      clearInterval(timer);
      return;
    }
    const s = Math.floor(diff / 1000);
    setUnit('d', pad(Math.floor(s / 86400), 3));
    setUnit('h', pad(Math.floor(s % 86400 / 3600)));
    setUnit('m', pad(Math.floor(s % 3600 / 60)));
    setUnit('s', pad(s % 60));
  }
  $$('[data-unit]').forEach(el => el.innerHTML = '<span></span>');
  tick();
  timer = setInterval(tick, 1000);

  /* ── Revelação ao rolar ───────────────────── */
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }), { threshold: .18, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal, .reveal-img').forEach(el => io.observe(el));

  /* ── Rolagem: menu, progresso, linha do tempo, parallax ── */
  const cover = $('#capa');
  const progress = $('#progress');
  const timeline = $('#timeline');
  const fill = $('#timelineFill');
  const parallaxImgs = $$('[data-parallax]');
  const navLinks = $$('.nav__links a');
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href')));
  function onScroll() {
    const y = scrollY, vh = innerHeight;
    nav.classList.toggle('is-solid', y > cover.offsetHeight - 90);
    const max = document.documentElement.scrollHeight - vh;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    const r = timeline.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (vh * .65 - r.top) / r.height));
    fill.style.transform = `scaleY(${p})`;

    let active = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < vh * .4) active = i; });
    navLinks.forEach((a, i) => a.classList.toggle('active', i === active));

    if (reduceMotion) return;
    parallaxImgs.forEach(img => {
      if (!img.isConnected) return;
      const b = img.parentElement.getBoundingClientRect();
      if (b.bottom < 0 || b.top > vh) return;
      const k = (b.top + b.height / 2 - vh / 2) / vh;
      img.style.translate = `0 ${(-k * 7).toFixed(2)}%`;
    });
  }
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); ticking = false; });
  }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ── Galeria: visualização ampliada ───────── */
  const figures = $$('.ph');
  const lb = $('#lightbox');
  const lbImg = $('img', lb);
  const lbCap = $('figcaption', lb);
  let lbIndex = 0;
  const available = () => figures.filter(f => f.querySelector('img'));
  function showLb(i) {
    const list = available();
    if (!list.length) return;
    lbIndex = (i + list.length) % list.length;
    const img = list[lbIndex].querySelector('img');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = list[lbIndex].querySelector('figcaption').textContent;
    lbImg.style.animation = 'none'; void lbImg.offsetWidth; lbImg.style.animation = '';
  }
  const closeLb = () => { lb.hidden = true; body.style.overflow = ''; };
  figures.forEach(f => f.addEventListener('click', () => {
    const list = available();
    const i = list.indexOf(f);
    if (i < 0) return;
    showLb(i);
    lb.hidden = false;
    body.style.overflow = 'hidden';
  }));
  lb.addEventListener('click', e => {
    const act = e.target.closest('[data-lb]')?.dataset.lb;
    if (act === 'prev') showLb(lbIndex - 1);
    else if (act === 'next') showLb(lbIndex + 1);
    else if (act === 'close' || e.target === lb) closeLb();
  });
  addEventListener('keydown', e => {
    if (!lb.hidden) {
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') showLb(lbIndex - 1);
      if (e.key === 'ArrowRight') showLb(lbIndex + 1);
    } else if (intro.isConnected && (e.key === 'Enter' || e.key === ' ') && document.activeElement === body) {
      openInvite();
    }
  });
  let touchX = null;
  lb.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) showLb(lbIndex + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ── Confirmação de presença → WhatsApp ───── */
  const form = $('#rsvpForm');
  const sent = $('#sent');
  const waBtn = $('#waBtn');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const nome = form.nome.value.trim().replace(/\s+/g, ' ');
    const presenca = form.presenca.value;
    const mensagem = form.mensagem.value.trim();
    form.nome.closest('.field').classList.toggle('invalid', !nome);
    $('.choice', form).classList.toggle('invalid', !presenca);
    if (!nome) { form.nome.focus(); return; }
    if (!presenca) return;

    const vai = presenca === 'sim';
    let texto = vai
      ? `Olá, Gabriel & Beatriz! 💜\nAqui é *${nome}* e confirmo minha presença no casamento de vocês, no dia 17/07/2027 às 16h.`
      : `Olá, Gabriel & Beatriz! 💜\nAqui é *${nome}*. Infelizmente não poderei comparecer ao casamento no dia 17/07/2027, mas desejo muitas felicidades a vocês.`;
    if (mensagem) texto += `\n\nMensagem: ${mensagem}`;
    waBtn.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

    $('#sentTitle').textContent = vai ? 'Que alegria!' : 'Sentiremos sua falta';
    $('#sentText').textContent = 'Agora é só enviar sua resposta para Gabriel & Beatriz pelo WhatsApp.';
    form.hidden = true;
    sent.hidden = false;
    sent.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  });
  form.addEventListener('input', e => e.target.closest('.invalid')?.classList.remove('invalid'));
  form.addEventListener('change', e => e.target.closest('.invalid')?.classList.remove('invalid'));
  $('#editBtn').addEventListener('click', () => { sent.hidden = true; form.hidden = false; form.nome.focus(); });

  /* ── Pétalas de lavanda (página inteira) ──── */
  const petals = (() => {
    const cv = $('#petals'), ctx = cv.getContext('2d');
    const colors = ['#C8B6E2', '#B7A0DA', '#D9CCEE', '#A88BD1'];
    let W = 0, H = 0, list = [], burst = 0, raf = 0;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const make = top => ({
      x: rnd(-20, W), y: top ? rnd(-60, -10) : rnd(-H, H), s: rnd(4, 8.5),
      vy: rnd(.45, 1.05), vx: rnd(.05, .45), rot: rnd(0, Math.PI * 2), vr: rnd(-.02, .02),
      ph: rnd(0, Math.PI * 2), sw: rnd(.012, .025), c: colors[(Math.random() * colors.length) | 0], a: rnd(.55, .9)
    });
    function resize() {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * d; cv.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    const target = () => {
      const base = Math.round(Math.min(W, 1400) / 75);
      const onCover = scrollY < cover.offsetHeight * .8;
      return (onCover ? base * 1.6 : base * .35) + burst;
    };
    function draw(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, .45 + Math.abs(Math.sin(p.ph)) * .55);
      ctx.globalAlpha = p.a;
      const g = ctx.createLinearGradient(0, -p.s, 0, p.s);
      g.addColorStop(0, '#fff'); g.addColorStop(.35, p.c); g.addColorStop(1, p.c);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -p.s);
      ctx.bezierCurveTo(p.s * .75, -p.s * .55, p.s * .55, p.s * .7, 0, p.s);
      ctx.bezierCurveTo(-p.s * .55, p.s * .7, -p.s * .75, -p.s * .55, 0, -p.s);
      ctx.fill();
      ctx.restore();
    }
    function frame() {
      ctx.clearRect(0, 0, W, H);
      const want = target();
      while (list.length < want) list.push(make(list.length > 0));
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.ph += p.sw; p.rot += p.vr;
        p.y += p.vy; p.x += p.vx + Math.sin(p.ph) * .5;
        if (p.y > H + 20 || p.x > W + 30) {
          if (list.length > want) { list.splice(i, 1); continue; }
          Object.assign(p, make(true));
        }
        draw(p);
      }
      if (burst > 0) burst = Math.max(0, burst - .02);
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && !reduceMotion) raf = requestAnimationFrame(frame); }
    function stop() { cancelAnimationFrame(raf); raf = 0; }
    resize();
    addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    start();
    return { boost() { burst = 22; } };
  })();

  /* ── Brilhos da capa ──────────────────────── */
  (() => {
    if (reduceMotion) return;
    const cv = $('#sparkles'), ctx = cv.getContext('2d');
    let W, H, dots = [], raf = 0, visible = true;
    const rnd = (a, b) => a + Math.random() * (b - a);
    function init() {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * d; cv.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      dots = Array.from({ length: Math.round(W * H / 14000) }, () => ({
        x: rnd(0, W), y: rnd(0, H), r: rnd(.6, 2.2), vy: rnd(.08, .35), vx: rnd(-.1, .1), ph: rnd(0, 6.3), sp: rnd(.008, .025)
      }));
    }
    function frame() {
      ctx.clearRect(0, 0, W, H);
      for (const d of dots) {
        d.y -= d.vy; d.x += d.vx; d.ph += d.sp;
        if (d.y < -6) { d.y = H + 6; d.x = rnd(0, W); }
        const a = Math.max(0, Math.sin(d.ph)) * .85;
        const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 5);
        g.addColorStop(0, `rgba(255,246,222,${a})`);
        g.addColorStop(.4, `rgba(227,207,156,${a * .35})`);
        g.addColorStop(1, 'rgba(255,246,222,0)');
        ctx.fillStyle = g;
        ctx.fillRect(d.x - d.r * 5, d.y - d.r * 5, d.r * 10, d.r * 10);
      }
      raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
    }
    const run = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(cover);
    document.addEventListener('visibilitychange', run);
    addEventListener('resize', init);
    init(); run();
  })();
})();
