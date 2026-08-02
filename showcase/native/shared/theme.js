// Rassik Native — theme resolution + persistence.
// Loaded synchronously in <head>, right after tailwind-config.js, on every
// app screen (not index.html — that's the design gallery, not the app).
// Runs immediately so <html data-theme> is set before first paint: no
// flash of the wrong theme when navigating between pages.
(function () {
  var KEY = 'rassik-theme'; // stored value: 'light' | 'dark' | 'system'

  function resolve(pref) {
    if (pref === 'system') {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light'
        : 'dark';
    }
    return pref === 'light' ? 'light' : 'dark';
  }

  function getPreference() {
    return localStorage.getItem(KEY) || 'dark';
  }

  function apply() {
    document.documentElement.setAttribute('data-theme', resolve(getPreference()));
  }

  function setPreference(pref) {
    localStorage.setItem(KEY, pref);
    apply();
  }

  apply();

  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', function () {
      if (getPreference() === 'system') apply();
    });
  }

  window.RassikTheme = { get: getPreference, set: setPreference, resolve: resolve };
})();
