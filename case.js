(() => {
  const links = [...document.querySelectorAll('.case-bar-link')];
  const sections = links.map(link => document.getElementById(link.dataset.target)).filter(Boolean);
  const nav = document.getElementById('caseNav');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeId;
  let pending = false;
  function updateActiveSection() {
    pending = false;
    const readingLine = window.innerWidth <= 760 ? 180 : 150;
    let active = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= readingLine) active = section;
    }
    if (!active || active.id === activeId) return;
    activeId = active.id;
    links.forEach(link => {
      const selected = link.dataset.target === activeId;
      link.classList.toggle('active', selected);
      if (selected) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    // Scroll only the horizontal navigation, keeping the page's vertical position.
    if (window.innerWidth <= 760 && !nav.matches(':hover') && !nav.contains(document.activeElement)) {
      const link = links.find(item => item.dataset.target === activeId);
      nav.scrollTo({ left: Math.max(0, link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2), behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    }
  }
  function scheduleUpdate() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(updateActiveSection);
  }
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('load', scheduleUpdate);
  updateActiveSection();
})();
