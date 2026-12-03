"use strict";

(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const parallaxAllowed = window.matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  const images = [...document.querySelectorAll('.project-art')];
  const offsets = new WeakMap();
  let frame = 0;

  // O conteúdo permanece legível mesmo sem JavaScript ou IntersectionObserver.
  if ('IntersectionObserver' in window) {
    const entrance = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (!reducedMotion.matches) entry.target.classList.add('motion-enter');
        entrance.unobserve(entry.target);
      }
    }, { threshold: 0.1 });
    document.querySelectorAll('.hero > *, .project-label, .project-copy, .project-archive h2, .project-archive li')
      .forEach(element => entrance.observe(element));
  }

  function update() {
    frame = 0;
    if (!parallaxAllowed.matches) return;
    const viewport = window.innerHeight;
    // Subtrair o deslocamento anterior evita realimentar a posição transformada.
    const positions = images.map(element => {
      const bounds = element.getBoundingClientRect();
      const center = bounds.top - (offsets.get(element) || 0) + bounds.height / 2;
      return Math.max(-16, Math.min(16, (viewport / 2 - center) / viewport * 32));
    });
    images.forEach((element, index) => {
      offsets.set(element, positions[index]);
      element.style.setProperty('--parallax-y', `${positions[index].toFixed(2)}px`);
    });
  }

  function schedule() {
    if (!frame && parallaxAllowed.matches) frame = window.requestAnimationFrame(update);
  }

  function configure() {
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    window.cancelAnimationFrame(frame);
    frame = 0;
    images.forEach(element => {
      element.style.removeProperty('--parallax-y');
      offsets.delete(element);
    });
    if (parallaxAllowed.matches) {
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      schedule();
    }
  }

  images.forEach(element => element.querySelector('img')?.addEventListener('load', schedule));
  parallaxAllowed.addEventListener('change', configure);
  window.addEventListener('pageshow', configure);
  configure();
})();
