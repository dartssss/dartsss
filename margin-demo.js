(() => {
  const demo = document.querySelector('.margin-demo');
  if (!demo) return;
  const stage = demo.querySelector('.margin-demo-stage');
  const frames = [...demo.querySelectorAll('[data-frame]')];
  const content = demo.querySelector('.margin-demo-scroll-content');
  const navigation = demo.querySelector('.margin-demo-scroll-nav');
  // Leave time to read each screen and let the pressed states settle.
  const steps = [
    { frame: 1, duration: 2100 },
    { frame: 2, duration: 850, tap: 'menu' },
    { frame: 3, duration: 2800 },
    { frame: 4, duration: 2800, scroll: true },
    { frame: 5, duration: 850, tap: 'connect' },
    { frame: 6, duration: 3200 },
    { frame: 7, duration: 850, tap: 'understood' }
  ];
  let index = 0;
  let elapsed = 0;
  let previous;
  let visible = false;
  let ready = false;
  let raf;

  function updateScroll() {
    const step = steps[index];
    const progress = step.frame >= 5 ? 1 : step.frame === 4 ? Math.max(0, Math.min(1, (elapsed - 200) / 1600)) : 0;
    // Card 2 starts at y=436 in frame 3 and y=239 in frame 4.
    // The full 197px travel reaches the exact original end state.
    const eased = progress * progress * (3 - 2 * progress);
    content.setAttribute('transform', `translate(0 ${-197 * eased})`);
    navigation.setAttribute('opacity', String(Math.min(1, 197 * eased / 47)));
    const finished = step.frame === 4 && progress === 1;
    stage.classList.toggle('is-scroll-complete', finished);
    if (step.frame === 4) {
      frames.forEach(frame => frame.classList.toggle('is-active', Number(frame.dataset.frame) === (finished ? 4 : 3)));
    }
  }
  function render() {
    const step = steps[index];
    const liveScreen = step.frame === 4;
    stage.classList.toggle('has-live-screen', liveScreen);
    stage.classList.toggle('is-press-transition', Boolean(step.tap) || index === 2 || index === 5 || index === 0);
    // The scroll starts on the unmodified third frame; other states keep their original artwork.
    const backgroundFrame = liveScreen ? 3 : step.frame;
    frames.forEach(frame => frame.classList.toggle('is-active', Number(frame.dataset.frame) === backgroundFrame));
    stage.dataset.tap = step.tap || '';
    updateScroll();
  }
  function running() { return ready && visible && !document.hidden; }
  function tick(now) {
    if (!running()) { previous = undefined; raf = undefined; return; }
    if (previous !== undefined) elapsed += now - previous;
    previous = now;
    if (elapsed >= steps[index].duration) {
      elapsed = 0;
      index = (index + 1) % steps.length;
      render();
    }
    updateScroll();
    raf = requestAnimationFrame(tick);
  }
  function sync() {
    stage.classList.toggle('is-paused', !running());
    if (!running()) {
      if (raf !== undefined) cancelAnimationFrame(raf);
      raf = undefined;
      previous = undefined;
    } else if (raf === undefined) {
      raf = requestAnimationFrame(tick);
    }
  }
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1];
    // Start once half the artwork is in view; keep playing until it leaves.
    visible = entry.isIntersecting && (visible || entry.intersectionRatio >= 0.5);
    if (!entry.isIntersecting) {
      index = 0;
      elapsed = 0;
      render();
    }
    sync();
  }, { threshold: [0, 0.5] }).observe(stage);
  const images = [...stage.querySelectorAll('img')];
  Promise.all(images.map(image => image.decode().catch(() => {}))).then(() => {
    ready = true;
    sync();
  });
  render();
  sync();
})();
