"use strict";

(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // A posição de layout não muda: o scroll controla apenas a dobra visual.
  const sheets = [...document.querySelectorAll('main.wrap > section:not(.hero), .project-board, .project-archive ul')];
  let foldFrame = 0;

  function updateFolds() {
    foldFrame = 0;
    const viewport = window.innerHeight;
    const compact = window.innerWidth <= 680;
    const mainTop = document.querySelector('main.wrap').getBoundingClientRect().top;
    const positions = sheets.map(sheet => {
      let top = mainTop;
      for (let node = sheet; node && !node.matches('main.wrap'); node = node.offsetParent) {
        top += node.offsetTop;
      }
      return top;
    });
    sheets.forEach((sheet, index) => {
      const progress = Math.max(0, Math.min(1,
        (viewport * .98 - positions[index]) / (viewport * .84)));
      // A abertura ocupa quase toda a travessia da tela: a perspectiva permanece visível.
      const remaining = 1 - progress * progress * (3 - 2 * progress);
      const focused = sheet.contains(document.activeElement);
      const parentSheet = sheet.parentElement.closest('.paper-sheet');
      const parentAngle = parentSheet ? parseFloat(parentSheet.style.getPropertyValue('--fold-angle')) || 0 : 0;
      // Uma dobra interna completa a externa, sem somar uma rotação além de 90°.
      const angle = Math.min(0, -remaining * (compact ? 60 : 76) - parentAngle);
      sheet.style.setProperty('--fold-angle', `${focused ? 0 : angle}deg`);
      sheet.style.setProperty('--fold-twist', `${focused ? 0 : remaining * (index % 2 ? -1 : 1) * (compact ? 3 : 7)}deg`);
      sheet.style.setProperty('--fold-shade', focused ? 0 : remaining * .65);
      sheet.classList.toggle('paper-folding', !focused && remaining > .001);
    });
  }

  function scheduleFolds() {
    if (!foldFrame && !reducedMotion.matches) foldFrame = requestAnimationFrame(updateFolds);
  }

  function configureFolds() {
    cancelAnimationFrame(foldFrame);
    foldFrame = 0;
    window.removeEventListener('scroll', scheduleFolds);
    window.removeEventListener('resize', scheduleFolds);
    sheets.forEach(sheet => {
      sheet.classList.toggle('paper-sheet', !reducedMotion.matches);
      sheet.classList.remove('paper-folding');
      sheet.style.removeProperty('--fold-angle');
      sheet.style.removeProperty('--fold-shade');
      sheet.style.removeProperty('--fold-twist');
    });
    if (!reducedMotion.matches) {
      window.addEventListener('scroll', scheduleFolds, { passive: true });
      window.addEventListener('resize', scheduleFolds);
      scheduleFolds();
    }
  }
  reducedMotion.addEventListener('change', configureFolds);
  window.addEventListener('pageshow', configureFolds);
  document.addEventListener('focusin', scheduleFolds);
  document.addEventListener('focusout', scheduleFolds);
  if ('ResizeObserver' in window) {
    const foldResize = new ResizeObserver(scheduleFolds);
    sheets.forEach(sheet => foldResize.observe(sheet));
  }
  configureFolds();

  // O percurso ocupa os espaços livres e se ajusta após o carregamento das imagens.
  const main = document.querySelector('main.wrap');
  const journey = main?.querySelector('.page-journey');
  if (!journey) return;
  const namespace = 'http://www.w3.org/2000/svg';
  let routeFrame = 0;

  // offset* ignora as translações das animações de entrada e do parallax.
  function box(element) {
    let x = 0, y = 0, current = element;
    while (current && current !== main) {
      x += current.offsetLeft;
      y += current.offsetTop;
      current = current.offsetParent;
    }
    return { x, y, width: element.offsetWidth, height: element.offsetHeight };
  }

  function drawJourney() {
    routeFrame = 0;
    const heroLabel = box(main.querySelector('.hero .eyebrow'));
    const boards = [...main.querySelectorAll('.project-board')].map(board =>
      box(board.matches('.datacare-board') ? board.querySelector('.board-image') : board));
    const labels = [...main.querySelectorAll('.project-label, .project-archive h2')].map(box);
    const compact = main.clientWidth <= 680;
    const left = compact ? 12 : heroLabel.x - 26;
    const right = Math.min(main.clientWidth - 12, boards[0].x + boards[0].width + 24);
    const radius = compact ? 12 : 22;
    const gap = compact ? 20 : 28;
    const firstY = heroLabel.y + heroLabel.height / 2;
    const path = [`M ${left} ${firstY}`];

    // Uma volta em torno de cada prancha, sem atravessar seu conteúdo.
    for (const board of boards) {
      const top = board.y - gap;
      const bottom = board.y + board.height + gap;
      path.push(`V ${top - radius}`, `Q ${left} ${top} ${left + radius} ${top}`,
        `H ${right - radius}`, `Q ${right} ${top} ${right} ${top + radius}`,
        `V ${bottom - radius}`, `Q ${right} ${bottom} ${right - radius} ${bottom}`,
        `H ${left + radius}`, `Q ${left} ${bottom} ${left} ${bottom + radius}`);
    }
    const last = boards[boards.length - 1];
    main.style.setProperty("--last-board-height", `${last.height}px`);
    const endY = Math.min(main.offsetHeight - 20, last.y + last.height + gap + radius + 22);
    path.push(`V ${endY - radius}`, `Q ${left} ${endY} ${left + radius} ${endY}`, `H ${left + (compact ? 92 : 140)}`);
    journey.setAttribute('viewBox', `0 0 ${main.clientWidth} ${main.offsetHeight}`);
    journey.querySelector('.journey-path').setAttribute('d', path.join(' '));

    const markers = journey.querySelector('.journey-markers');
    markers.replaceChildren();
    const stops = [firstY, ...labels.map(label => label.y + Math.min(label.height / 2, 12))];
    const archiveRows = [...main.querySelectorAll('.project-archive li')].map(box);
    [...stops, ...archiveRows.map(row => row.y + row.height / 2)].forEach((y, index) => {
      const circle = document.createElementNS(namespace, 'circle');
      circle.setAttribute('cx', left);
      circle.setAttribute('cy', y);
      circle.setAttribute('r', index < stops.length ? 4 : 2.5);
      if (index > 0 && index < stops.length) circle.classList.add('journey-stop');
      markers.append(circle);
    });
    const end = document.createElementNS(namespace, 'rect');
    end.setAttribute('x', left + (compact ? 92 : 140) - 4);
    end.setAttribute('y', endY - 4);
    end.setAttribute('width', 8);
    end.setAttribute('height', 8);
    end.setAttribute('rx', 1.5);
    markers.append(end);
    main.classList.add('journey-ready');
  }

  function scheduleJourney() {
    if (!routeFrame) routeFrame = window.requestAnimationFrame(drawJourney);
  }
  window.addEventListener('resize', scheduleJourney);
  window.addEventListener('pageshow', scheduleJourney);
  main.querySelectorAll('img').forEach(img => img.addEventListener('load', scheduleJourney));
  if ('ResizeObserver' in window) new ResizeObserver(scheduleJourney).observe(main);
  if (document.fonts) document.fonts.ready.then(scheduleJourney);
  scheduleJourney();
})();
