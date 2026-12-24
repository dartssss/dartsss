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

// Show desktop preview feedback while touching a card, without delaying its link.
let pressedCase = null;
let pressStart = null;
function clearPressedCase() {
  pressedCase?.classList.remove('is-touch-pressed');
  pressedCase = null;
  pressStart = null;
}
document.addEventListener('pointerdown', event => {
  if (event.pointerType === 'mouse') return;
  clearPressedCase();
  pressedCase = event.target.closest('a.case');
  if (!pressedCase) return;
  pressStart = { x: event.clientX, y: event.clientY };
  pressedCase.classList.add('is-touch-pressed');
}, { passive: true });
document.addEventListener('pointermove', event => {
  if (pressStart && Math.hypot(event.clientX - pressStart.x, event.clientY - pressStart.y) > 10) clearPressedCase();
}, { passive: true });
['pointerup', 'pointercancel'].forEach(type => document.addEventListener(type, clearPressedCase, { passive: true }));
window.addEventListener('pagehide', clearPressedCase);
window.addEventListener('pageshow', clearPressedCase);
window.addEventListener('blur', clearPressedCase);
