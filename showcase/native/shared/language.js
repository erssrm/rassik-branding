// Rassik Native — language preference (selection + persistence only).
// This mockup does not translate its own copy — see design.md §10 for the
// scope note. It demonstrates the picker pattern and the persisted choice,
// which is what a real i18n layer (e.g. react-i18next / expo-localization)
// would read on app boot.
(function () {
  var KEY = 'rassik-language';
  var LANGUAGES = [
    { code: 'en', native: 'English', english: 'English' },
    { code: 'hi', native: 'हिंदी', english: 'Hindi' },
    { code: 'or', native: 'ଓଡ଼ିଆ', english: 'Odia' },
    { code: 'as', native: 'অসমীয়া', english: 'Assamese' },
    { code: 'bn', native: 'বাংলা', english: 'Bangla' }
  ];

  function get() {
    return localStorage.getItem(KEY) || 'en';
  }
  function set(code) {
    localStorage.setItem(KEY, code);
  }
  function find(code) {
    for (var i = 0; i < LANGUAGES.length; i++) if (LANGUAGES[i].code === code) return LANGUAGES[i];
    return LANGUAGES[0];
  }

  window.RassikLanguage = { get: get, set: set, find: find, LANGUAGES: LANGUAGES };
})();
