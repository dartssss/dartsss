// Link directly to the current PDF; never keep an embedded copy of the resume.
(() => {
  const resumeUrl = new URL('./CV_Балюк_Дарья.pdf', document.currentScript.src);
  document.querySelectorAll('a[href]').forEach(link => {
    const url = new URL(link.href);
    if (url.origin !== resumeUrl.origin || url.pathname !== resumeUrl.pathname) return;

    link.addEventListener('click', () => {
      // Refresh on every click, including after replacing the PDF without reloading.
      const currentUrl = new URL(resumeUrl);
      currentUrl.searchParams.set('v', Date.now().toString());
      link.href = currentUrl.href;
    });
  });
})();
