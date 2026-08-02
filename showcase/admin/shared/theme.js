// Rasik Admin — theme resolution + persistence.
// Mirrors the real app's next-themes setup (apps/admin/components/providers.tsx):
// class strategy on <html> (Tailwind darkMode: ["class"]), defaultTheme "system",
// localStorage key "theme", values "light" | "dark" | "system". Loaded
// synchronously in <head> so there's no flash of the wrong theme on navigation.
(function () {
  var KEY = 'theme';

  function resolve(pref) {
    if (pref === 'system') {
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return pref === 'dark' ? 'dark' : 'light';
  }

  function getPreference() {
    return localStorage.getItem(KEY) || 'system';
  }

  function apply() {
    var resolved = resolve(getPreference());
    document.documentElement.classList.toggle('dark', resolved === 'dark');
  }

  function setPreference(pref) {
    localStorage.setItem(KEY, pref);
    apply();
  }

  apply();

  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
      if (getPreference() === 'system') apply();
    });
  }

  window.RasikTheme = { get: getPreference, set: setPreference, resolve: resolve };
})();
