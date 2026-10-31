(() => {
  const track = document.getElementById('works-track');
  if (!track) return;
  const slides = [...track.querySelectorAll('.work-slide')];
  const dots = [...document.querySelectorAll('[data-work-index]')];
  const prev = document.getElementById('work-prev');
  const next = document.getElementById('work-next');
  const current = document.getElementById('work-current');
  const status = document.getElementById('work-status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let scrollFrame = 0;
  let announceTimer;
  const slideLeft = i => slides[i].getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
  function update() {
    scrollFrame = 0;
    const distances = slides.map((_, i) => Math.abs(slideLeft(i) - track.scrollLeft));
    index = distances.indexOf(Math.min(...distances));
    current.textContent = String(index + 1).padStart(2, '0');
    prev.disabled = index === 0;
    next.disabled = index === slides.length - 1;
    dots.forEach((dot, i) => i === index ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current'));
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => {
      status.textContent = `Project ${index + 1} of ${slides.length}: ${slides[index].querySelector('h3').textContent}`;
    }, 180);
  }
  function go(i) {
    index = Math.max(0, Math.min(slides.length - 1, i));
    track.scrollTo({left: slideLeft(index), behavior: reduced.matches ? 'instant' : 'smooth'});
  }
  prev.addEventListener('click', () => go(index - 1));
  next.addEventListener('click', () => go(index + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));
  track.addEventListener('scroll', () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(update); }, {passive: true});
  track.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const target = event.key === 'Home' ? 0 : event.key === 'End' ? slides.length - 1 : index + (event.key === 'ArrowRight' ? 1 : -1);
    go(target);
    if (event.target.closest('.work-link')) slides[index].querySelector('a').focus({preventScroll: true});
  });
  track.addEventListener('focusin', event => {
    const slide = event.target.closest('.work-slide');
    if (slide) go(slides.indexOf(slide));
  });
  new ResizeObserver(() => track.scrollTo({left: slideLeft(index), behavior: 'instant'})).observe(track);
  update();
})();
