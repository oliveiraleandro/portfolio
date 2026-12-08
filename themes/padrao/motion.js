/* Ondas de retícula: pontos reais, sem vídeo ou dependências externas. */
(() => {
  const canvas = document.getElementById('halftone');
  if (!canvas) return;
  // Um CSS antigo no cache não deve transformar o canvas em conteúdo sem limite.
  if (getComputedStyle(canvas.parentElement).position !== 'absolute') return;
  const context = canvas.getContext('2d');
  if (!context) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.querySelector('.motion-toggle');
  let paused = reduced.matches, frame = 0, last = 0, elapsed = 0, width = 0, height = 0;
  function draw() {
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#20201e';
    // A malha se curva como uma superfície; pontos separados evitam massas pretas.
    const columns = Math.ceil(width / (width < 700 ? 15 : 18));
    const rows = Math.ceil(height / 13);
    const phase = elapsed * .00012;
    for (let row = 0; row <= rows; row++) {
      const depth = row / rows;
      for (let column = -2; column <= columns + 2; column++) {
        const u = column / columns;
        const crest = .16 + .43 * Math.pow(Math.sin(Math.PI * u), 2)
          + .12 * Math.sin(u * Math.PI * 4 + phase);
        const top = height * crest;
        const x = u * width + Math.sin(depth * 4 + u * 5 + phase) * 18 * Math.sin(Math.PI * u);
        const y = top + (height + 28 - top) * depth
          + Math.sin(u * 9 - depth * 3 + phase) * 22 * depth * (1 - depth);
        const radius = .25 + Math.pow(depth, 1.65) * (width < 700 ? 4 : 5.1);
        context.beginPath(); context.arc(x, y, radius, 0, Math.PI * 2); context.fill();
      }
    }
  }
  function tick(now) {
    frame = 0;
    if (paused || document.hidden) { last = 0; return; }
    if (last) elapsed += Math.min(now - last, 60);
    last = now; draw(); frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame); frame = 0; last = 0;
    document.documentElement.classList.toggle('motion-paused', paused || document.hidden);
    toggle.textContent = paused ? 'Ativar movimento' : 'Pausar movimento';
    toggle.setAttribute('aria-pressed', String(paused));
    if (!paused && !document.hidden) frame = requestAnimationFrame(tick);
    else draw();
  }
  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width; height = rect.height;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0); draw();
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => { paused = !paused; sync(); });
  reduced.addEventListener('change', () => { paused = reduced.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  new ResizeObserver(resize).observe(canvas.parentElement);
  canvas.parentElement.classList.add('is-ready');
  resize(); sync();
})();
