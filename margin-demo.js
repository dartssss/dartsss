// Movement timing for the connection demonstration.
const marginDemoTiming = { delay: 200, movement: 1600 };
const marginDemoEase = progress => progress * progress * (3 - 2 * progress);
(() => {
  const demo = document.querySelector('.connection-demo');
  if (!demo) return;
  const stage = demo.querySelector('.margin-demo-stage');
  const frames = [...demo.querySelectorAll('[data-frame]')];
  const content = demo.querySelector('.margin-demo-scroll-content');
  const navigation = demo.querySelector('.margin-demo-scroll-nav');
  // Leave time to read each screen and let the pressed states settle.
  const steps = [
    { frame: 1, duration: 350 },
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
    const progress = step.frame >= 5 ? 1 : step.frame === 4 ? Math.max(0, Math.min(1, (elapsed - marginDemoTiming.delay) / marginDemoTiming.movement)) : 0;
    // Card 2 starts at y=429 in frame 3 and y=232 in frame 4.
    // The full 197px travel reaches the exact original end state.
    const eased = marginDemoEase(progress);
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

// Play the supplied prototype recording only while the demonstration is visible.
(() => {
  const video = document.querySelector('.portfolio-demo-video');
  if (!video) return;
  const stage = video.closest('.portfolio-demo-stage');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  video.muted = true;
  function sync() {
    if (visible && !document.hidden && !reducedMotion.matches) {
      video.play().catch(() => { /* The poster remains available if autoplay is blocked. */ });
    } else video.pause();
  }
  new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1];
    visible = entry.isIntersecting && (visible || entry.intersectionRatio >= 0.5);
    if (!entry.isIntersecting && video.readyState > 0) video.currentTime = 0;
    sync();
  }, { threshold: [0, 0.5] }).observe(stage);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches && video.readyState > 0) video.currentTime = 0;
    sync();
  });
})();

// Reuse the connection demo's scrolling timing and easing for the sell screen.
(() => {
  const demo = document.querySelector('.sell-demo');
  if (!demo) return;
  const stage = demo.querySelector('.sell-demo-stage');
  const frames = [...demo.querySelectorAll('[data-sell-frame]')];
  const content = demo.querySelector('.sell-demo-scroll-content');
  const navigation = demo.querySelector('.sell-demo-scroll-nav');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const steps = [
    { position: 0, duration: 2800 },
    { from: 0, to: 1, duration: 2800 },
    { position: 1, duration: 3200 },
    { from: 1, to: 0, duration: 2800 }
  ];
  let index = 0;
  let elapsed = 0;
  let previous;
  let raf;
  let visible = false;
  let ready = false;
  function render() {
    const step = steps[index];
    const moving = step.position === undefined;
    stage.classList.toggle('is-scrolling', moving);
    frames.forEach((frame, position) => frame.classList.toggle('is-active', position === (moving ? 0 : step.position)));
    if (!moving) return;
    const progress = Math.max(0, Math.min(1, (elapsed - marginDemoTiming.delay) / marginDemoTiming.movement));
    const position = step.from + (step.to - step.from) * marginDemoEase(progress);
    // The parameters card moves from y=778 to y=382 in the supplied frames.
    content.setAttribute('transform', `translate(0 ${-396 * position})`);
    navigation.setAttribute('opacity', String(Math.min(1, 396 * position / 66)));
    if (progress === 1) {
      stage.classList.remove('is-scrolling');
      frames.forEach((frame, frameIndex) => frame.classList.toggle('is-active', frameIndex === step.to));
    }
  }
  const running = () => ready && visible && !document.hidden && !reducedMotion.matches;
  function tick(now) {
    if (!running()) { previous = undefined; raf = undefined; return; }
    if (previous !== undefined) elapsed += now - previous;
    previous = now;
    if (elapsed >= steps[index].duration) {
      elapsed = 0;
      index = (index + 1) % steps.length;
    }
    render();
    raf = requestAnimationFrame(tick);
  }
  function sync() {
    stage.classList.toggle('is-paused', !running());
    if (!running()) {
      if (raf !== undefined) cancelAnimationFrame(raf);
      raf = undefined;
      previous = undefined;
    } else if (raf === undefined) raf = requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) { index = 0; elapsed = 0; render(); }
    sync();
  });
  new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1];
    visible = entry.isIntersecting && (visible || entry.intersectionRatio >= 0.5);
    if (!entry.isIntersecting) { index = 0; elapsed = 0; render(); }
    sync();
  }, { threshold: [0, 0.5] }).observe(stage);
  Promise.all(frames.map(image => image.decode().catch(() => {}))).then(() => {
    ready = frames.every(image => image.naturalWidth > 0);
    sync();
  });
  render();
  sync();
})();
