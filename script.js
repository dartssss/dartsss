const burger = document.querySelector('.burger');
const navigation = document.querySelector('.navigation');
function setMenu(open) {
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  navigation.classList.toggle('is-open', open);
}
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); }
});
document.addEventListener('click', event => { if (!event.target.closest('.header')) setMenu(false); });
window.matchMedia('(min-width: 761px)').addEventListener('change', event => { if (event.matches) setMenu(false); });
// Reveal alternate previews only after the image is available.
document.querySelectorAll('.case-image-hover').forEach(image => {
  const markReady = () => {
    if (image.naturalWidth) image.classList.add('is-ready');
  };
  if (image.complete) markReady();
  else image.addEventListener('load', markReady, { once: true });
});

// Keep touch feedback visible until the preview animation finishes.
const caseTapDelay = 250;
const reducedCaseMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let pressedCase = null;
let pressStart = null;
let releasedCase = null;
let feedbackTimer;
let navigationTimer;
function clearPressedCase() {
  clearTimeout(feedbackTimer);
  pressedCase?.classList.remove('is-touch-pressed');
  pressedCase = null;
  pressStart = null;
  releasedCase = null;
}
function resetCaseInteraction() {
  clearTimeout(navigationTimer);
  navigationTimer = undefined;
  clearPressedCase();
}
document.addEventListener('pointerdown', event => {
  if (event.pointerType === 'mouse' || !event.isPrimary) return;
  resetCaseInteraction();
  pressedCase = event.target.closest('a.case');
  if (!pressedCase) return;
  pressStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
  pressedCase.classList.add('is-touch-pressed');
}, { passive: true });
document.addEventListener('pointermove', event => {
  if (pressStart && event.pointerId === pressStart.id && Math.hypot(event.clientX - pressStart.x, event.clientY - pressStart.y) > 10) resetCaseInteraction();
}, { passive: true });
document.addEventListener('pointerup', event => {
  if (!pressStart || event.pointerId !== pressStart.id) return;
  releasedCase = { card: pressedCase, time: performance.now() };
  pressStart = null;
  // Wait for click instead of clearing the preview between release and navigation.
  feedbackTimer = setTimeout(clearPressedCase, 500);
}, { passive: true });
document.addEventListener('pointercancel', resetCaseInteraction, { passive: true });
document.addEventListener('click', event => {
  const card = event.target.closest('a.case');
  if (!card) { resetCaseInteraction(); return; }
  const touchClick = event.pointerType === 'touch' || event.pointerType === 'pen' ||
    (releasedCase?.card === card && performance.now() - releasedCase.time < 800);
  if (event.defaultPrevented || !touchClick || event.detail === 0 || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || card.hasAttribute('download') ||
      (card.target && card.target !== '_self')) {
    resetCaseInteraction();
    return;
  }
  event.preventDefault();
  if (navigationTimer !== undefined) return;
  clearTimeout(feedbackTimer);
  if (pressedCase !== card) clearPressedCase();
  pressedCase = card;
  card.classList.add('is-touch-pressed');
  const destination = card.href;
  navigationTimer = setTimeout(() => {
    navigationTimer = undefined;
    window.location.assign(destination);
  }, reducedCaseMotion.matches ? 0 : caseTapDelay);
});
window.addEventListener('pagehide', resetCaseInteraction);
window.addEventListener('pageshow', resetCaseInteraction);
window.addEventListener('blur', resetCaseInteraction);
document.addEventListener('visibilitychange', () => { if (document.hidden) resetCaseInteraction(); });
