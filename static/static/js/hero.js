/* Banner background: a bundle of slow signal lines with one speech-like trace,
   centred on the portrait and faded out before the text. */
(() => {
  const hero = document.querySelector('.hero');
  const chip = hero && hero.querySelector('.chip');
  if (!chip) return;
  const text = hero.querySelector('.hero-text');
  const canvas = document.createElement('canvas');
  canvas.className = 'signal';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const LINES = 17;
  let w, h, cx, cy, s, fadeFrom, fadeTo;

  const measure = () => {
    const box = hero.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = box.width; h = box.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Right edge of the words themselves, not of their column
    let right = 0;
    text.querySelectorAll('h1, p, .btn').forEach(el => {
      const r = document.createRange(); r.selectNodeContents(el);
      for (const q of r.getClientRects()) right = Math.max(right, q.right - box.left);
    });
    const c = chip.getBoundingClientRect();
    s = c.width;      // 0 on phones, where the inner pages hide the icon
    if (!s) return;
    cx = c.left - box.left + s / 2; cy = c.top - box.top + s / 2;
    const stacked = c.bottom <= text.getBoundingClientRect().top;
    fadeFrom = stacked ? -1 : right - 10;
    fadeTo = stacked ? s * .4 : Math.max(right + s * .55, cx - s);
  };

  const fade = (rgb, a) => {
    const g = ctx.createLinearGradient(0, 0, w, 0);
    const p = x => Math.min(1, Math.max(0, x / w));
    g.addColorStop(0, `rgb(${rgb} / 0)`);
    g.addColorStop(p(fadeFrom), `rgb(${rgb} / 0)`);
    g.addColorStop(p(fadeTo), `rgb(${rgb} / ${a})`);
    g.addColorStop(p(Math.max(cx + s, fadeTo)), `rgb(${rgb} / ${a})`);
    g.addColorStop(1, `rgb(${rgb} / ${a * .25})`);
    return g;
  };

  const trace = (y, style, width) => {
    ctx.beginPath();
    for (let x = Math.max(0, fadeFrom); x <= w + 3; x += 3) ctx.lineTo(x, y((x - cx) / s));
    ctx.strokeStyle = style; ctx.lineWidth = width; ctx.stroke();
  };

  const draw = t => {
    ctx.clearRect(0, 0, w, h);
    if (!s) return;
    ctx.lineJoin = 'round';
    const env = u => .2 + .8 * Math.exp(-(u * u) / 2.6);
    for (let i = 0; i < LINES; i++) {
      const k = i / (LINES - 1) * 2 - 1;
      const a = .2 + .5 * (1 - Math.abs(k));
      trace(u => cy + s * env(u) * (
        .42 * Math.sin(2.5 * u + t * .22 + k * 1.25) +
        .2 * Math.sin(4.3 * u - t * .16 + k * 2.1) + k * .12), fade('92 160 225', a), 1.2);
    }
    // Syllables: bursts of fast oscillation that travel outwards
    trace(u => {
      const v = u - t * .07;
      const burst = Math.pow(Math.abs(Math.sin(2.3 * v) * Math.cos(.9 * v + .6)), 1.6);
      return cy + s * env(u) * .34 * burst * Math.sin(34 * v) * (.75 + .25 * Math.sin(11 * v));
    }, fade('201 236 255', .95), 1.7);
  };

  let frame = 0, last = 0, clock = 6, seen = true;
  const tick = now => {
    frame = requestAnimationFrame(tick);
    if (now - last < 32) return;         // about 30 frames a second is enough
    clock += Math.min(now - last, 100) / 1000; last = now;
    draw(clock);
  };
  const run = () => {
    cancelAnimationFrame(frame);
    if (still.matches) draw(clock);
    else if (seen) frame = requestAnimationFrame(tick);
  };
  const refit = () => { measure(); draw(clock); };

  refit(); run();
  new ResizeObserver(refit).observe(hero);
  document.fonts.ready.then(refit);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(hero);
  still.addEventListener('change', run);
})();
