// Chunks from a previous deploy 404 in open tabs; reload to pick up the new build, rate-limited to avoid loops
window.addEventListener('vite:preloadError', (evt) => {
  try {
    if (Date.now() - Number(sessionStorage.getItem('preloadErrorReloadAt')) < 30_000) {
      return;
    }
    sessionStorage.setItem('preloadErrorReloadAt', `${Date.now()}`);
  } catch {
    return;
  }
  evt.preventDefault();
  window.location.reload();
});
