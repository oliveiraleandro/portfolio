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
    context.fillStyle = '#1551A4';
    // A malha se curva como uma superfície; pontos separados evitam massas pretas.
    const columns = Math.ceil(width / (width < 700 ? 15 : 18));
    const rows = Math.ceil(height / 13);
    const phase = elapsed * .00012;
    for (let row = 0; row <= rows; row++) {
      const depth = row / rows;
      const radius = .4 + Math.pow(depth, 1.65) * (width < 700 ? 3.5 : 4.5);
      context.beginPath();
      for (let column = -2; column <= columns + 2; column++) {
        const u = column / columns;
        const crest = .16 + .43 * Math.pow(Math.sin(Math.PI * u), 2)
          + .12 * Math.sin(u * Math.PI * 4 + phase);
        const top = height * crest;
        const x = u * width + Math.sin(depth * 4 + u * 5 + phase) * 18 * Math.sin(Math.PI * u);
        const y = top + (height + 28 - top) * depth
          + Math.sin(u * 9 - depth * 3 + phase) * 22 * depth * (1 - depth);
        context.moveTo(x + radius, y);
        context.arc(x, y, radius, 0, Math.PI * 2);
      }
      context.fill();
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

/* Cada fragmento é uma janela sobre a própria imagem de abertura. */
(() => {
  const stage = document.querySelector('.case-stage');
  const cards = [...stage.querySelectorAll('.case-image')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const paused = () => reduced.matches || document.documentElement.classList.contains('motion-paused');
  let assembly;

  const travel = cards.map(card => Number(getComputedStyle(card).getPropertyValue('--travel')));
  function pan(x, y, event) {
    if (paused() || assembly) return;
    cards.forEach((card, i) => {
      const depth = innerWidth <= 700 ? 4 : travel[i];
      if (event && card.contains(event.target)) {
        const box = card.getBoundingClientRect();
        card.style.setProperty('--pull-x', (event.clientX - box.left - box.width/2) * .055 + 'px');
        card.style.setProperty('--pull-y', (event.clientY - box.top - box.height/2) * .055 + 'px');
      }
      card.style.setProperty('--pan-x', x * Math.min(depth, innerWidth * .013) + 'px');
      card.style.setProperty('--pan-y', y * depth + 'px');
      card.style.setProperty('--pitch', -y * 6 + 'deg');
      card.style.setProperty('--yaw', x * 9 + 'deg');
    });
  }
  stage.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const bounds = stage.getBoundingClientRect();
    pan(2 * (event.clientX - bounds.left) / bounds.width - 1,
        2 * (event.clientY - bounds.top) / bounds.height - 1, event);
  });
  stage.addEventListener('pointerleave', () => pan(0, 0));


  const keys = { arrowleft: -1, a: -1, arrowright: 1, d: 1,
                 arrowup: -2, w: -2, arrowdown: 2, s: 2 };
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && assembly) return reset();
    const step = keys[event.key.toLowerCase()];
    if (!step || event.altKey || event.metaKey || event.ctrlKey || assembly) return;
    const current = cards.indexOf(document.activeElement);
    if (current < 0 && document.activeElement !== document.body) return;
    event.preventDefault();
    // Volta à outra ponta ao alcançar a borda da linha ou coluna.
    const columns = matchMedia('(max-width: 700px)').matches ? 2 : 3;
    const row = Math.floor(current / columns) * columns;
    const next = current < 0 ? 0 : Math.abs(step) === 1
      ? row + (current + step + columns) % columns
      : (current + Math.sign(step) * columns + cards.length) % cards.length;
    cards[next].focus();
  });

  function reset() {
    assembly?.remove();
    assembly = null;
    document.body.classList.remove('assembling', 'returning');
    stage.querySelector('.departing')?.classList.remove('departing');
  }
  // Cada projeto prioriza uma região diferente da captura ao se recompor.
  const order = {
    datacare: ['right', 'bottom', 'top', 'left'],
    iconatus: ['top', 'bottom'],
    cervello: ['top', 'right', 'left', 'bottom'],
    percepta: ['bottom', 'top', 'left', 'right'],
    'muse-interaction': ['right', 'bottom', 'left', 'top'],
    sebrae: ['bottom', 'right', 'left']
  };

  window.addEventListener('pageshow', event => {
    reset();
    const url = new URL(location.href);
    const back = event.persisted || performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
    const project = url.searchParams.get('voltar') || (back && history.state?.project);
    const card = cards.find(item => item.dataset.project === project);
    if (!card) return;
    if (url.searchParams.has('voltar') && url.protocol !== 'file:') {
      url.searchParams.delete('voltar');
      history.replaceState(history.state, '', url);
    }
    const image = card.querySelector('img');
    if (!paused() && image.naturalWidth && image.animate) compose(card, image, true);
  });

  function compose(card, image, returning = false) {
    const source = card.querySelector('.fragment').getBoundingClientRect();
    const scale = Math.min(1, innerWidth * .9 / image.naturalWidth,
                           1160 / image.naturalWidth, innerHeight * .64 / image.naturalHeight);
    const width = image.naturalWidth * scale, height = image.naturalHeight * scale;
    const left = (innerWidth - width) / 2, top = innerWidth <= 680 ? 88 : 96;
    const scene = document.createElement('div');
    scene.className = 'assembly';
    scene.setAttribute('aria-hidden', 'true');
    Object.assign(scene.style, { width: width+'px', height: height+'px', left: left+'px', top: top+'px' });
    document.body.append(scene);
    assembly = scene;

    // Coordenadas normalizadas do recorte, independentes da rotação e do zoom.
    const value = name => parseFloat(card.style.getPropertyValue(name));
    const [cw, ch] = card.style.getPropertyValue('--ratio').split('/').map(Number);
    const w = 100 / value('--width'), h = w * width / height * ch / cw;
    const x = -value('--left') * w / 100, y = -value('--top') * h / 100;
    const matrix = new DOMMatrix(getComputedStyle(card).transform);
    const angle = Math.atan2(matrix.b, matrix.a);
    const aspect = Math.abs(Math.cos(angle)) + ch/cw * Math.abs(Math.sin(angle));
    const zoom = source.width / (width * w * aspect);
    const dx = source.left + source.width/2 - left - (x+w/2)*width;
    const dy = source.top + source.height/2 - top - (y+h/2)*height;
    const start = `translate(${dx}px,${dy}px) rotate(${angle}rad) scale(${zoom})`;
    const duration = returning ? 660 : 750;
    const sequence = order[card.dataset.project];

    function layer(region, l, t, r, b, transform) {
      if (r-l < .001 || b-t < .001) return;
      const part = image.cloneNode();
      part.style.clipPath = 'inset('+[t,1-r,1-b,l].map(n => n*100+'%').join(' ')+')';
      part.style.transformOrigin = (l+r)*50 + '% ' + (t+b)*50 + '%';
      scene.append(part);
      const rank = sequence.indexOf(region);
      const initial = { transform, opacity: region ? 0 : 1 };
      const final = { transform: 'none', opacity: 1 };
      const begin = region ? .12 + rank * .065 : 0;
      const end = region ? .83 + rank * .05 : 1;
      if (returning) {
        return part.animate([final, initial], {
          duration: duration * (end - begin), delay: duration * (1 - end),
          easing: 'cubic-bezier(.22,.68,.24,1)', fill: 'both'
        });
      }

      // As peças chegam em sequência, mas esperam juntas antes do encaixe.
      const gap = Math.min(8, width * .012);
      const positions = {
        top: [0, -gap], bottom: [0, gap], left: [-gap, 0], right: [gap, 0]
      };
      const [tx, ty] = positions[region] || [0, 0];
      const ready = { transform: `translate(${tx}px, ${ty}px) scale(.985)`, opacity: 1 };
      return part.animate([
        initial,
        { ...initial, offset: begin, easing: 'cubic-bezier(.56,0,.24,1)' },
        { ...ready, offset: 590 / duration },
        { ...ready, offset: 690 / duration, easing: 'cubic-bezier(.65,0,.9,.45)' },
        final
      ], { duration, fill: 'both' });
    }
    layer('top', 0, 0, 1, y, 'translate3d(0,-24%,100px) rotateX(14deg)');
    layer('bottom', 0, y+h, 1, 1, 'translate3d(0,32%,120px) rotateX(-16deg)');
    layer('left', 0, y, x, y+h, 'translate3d(-26%,0,140px) rotateY(-18deg)');
    layer('right', x+w, y, 1, y+h, 'translate3d(28%,0,140px) rotateY(18deg)');
    const main = layer(null, x, y, x+w, y+h, start);
    card.classList.add('departing');
    document.body.classList.add(returning ? 'returning' : 'assembling');
    main.onfinish = () => {
      if (assembly !== scene) return;
      if (returning) return reset();
      history.replaceState({ ...history.state, project: card.dataset.project }, '');
      // Substitui as fatias pela captura intacta antes de trocar de página.
      const complete = image.cloneNode();
      complete.style.borderRadius = '8px';
      scene.replaceChildren(complete);
      location.assign(card.href);
    };
  }

  for (const card of cards) {
    card.addEventListener('click', event => {
      const image = card.querySelector('img');
      if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
          !image.naturalWidth || paused() || !image.animate) return;
      event.preventDefault();
      if (document.body.classList.contains('returning')) reset();
      if (!assembly) compose(card, image);
    });
  }
})();
