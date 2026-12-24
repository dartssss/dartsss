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
