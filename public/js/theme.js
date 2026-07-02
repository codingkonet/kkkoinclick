(function () {
  const STORAGE_KEY = 'koinclick_theme';
  const themes = ['default', 'sunset'];

  function normalizeTheme(theme) {
    return themes.includes(theme) ? theme : 'default';
  }

  function getStoredTheme() {
    try {
      return normalizeTheme(localStorage.getItem(STORAGE_KEY));
    } catch {
      return 'default';
    }
  }

  function applyTheme(theme) {
    const normalized = normalizeTheme(theme || getStoredTheme());
    document.documentElement.setAttribute('data-theme', normalized);
    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch {}
    return normalized;
  }

  function getCurrentTheme() {
    return document.documentElement.getAttribute('data-theme') || getStoredTheme();
  }

  window.KOINCLICK_THEME = {
    STORAGE_KEY,
    applyTheme,
    getCurrentTheme,
    initTheme() {
      return applyTheme(getStoredTheme());
    },
  };

  window.KOINCLICK_THEME.initTheme();
})();
