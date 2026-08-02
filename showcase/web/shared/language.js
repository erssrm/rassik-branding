// Rasik Web — language preference. Locale codes and labels copied
// verbatim from apps/web/shared/components/locale-switcher.tsx.
(function () {
  var KEY = 'NEXT_LOCALE';
  var LOCALES = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'od', label: 'ଓଡ଼ିଆ' },
    { code: 'bn', label: 'বাংলা' },
    { code: 'as', label: 'অসমীয়া' },
  ];

  function get() {
    return localStorage.getItem(KEY) || 'en';
  }
  function set(code) {
    localStorage.setItem(KEY, code);
  }
  function find(code) {
    for (var i = 0; i < LOCALES.length; i++) if (LOCALES[i].code === code) return LOCALES[i];
    return LOCALES[0];
  }

  window.RasikLocale = { get: get, set: set, find: find, LOCALES: LOCALES };
})();
