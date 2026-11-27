// ExplainIt — общо меню и тема за всички страници.
(() => {
  const root = document.documentElement;
  const header = document.querySelector('.header');
  const menuButton = document.getElementById('menuButton');
  const nav = document.getElementById('nav');
  const themeButton = document.getElementById('themeButton');
  if (!header || !menuButton || !nav || !themeButton) return;

  function updateThemeButton() {
    const light = root.classList.contains('light');
    themeButton.textContent = light ? '☀' : '☾';
    themeButton.setAttribute('aria-label', light ? 'Включи тъмната тема' : 'Включи светлата тема');
  }
  function restoreTheme() {
    try { root.classList.toggle('light', localStorage.getItem('explainit-theme') === 'light'); }
    catch (_) { /* Темата работи и без localStorage. */ }
    updateThemeButton();
  }
  restoreTheme();
  themeButton.addEventListener('click', () => {
    const light = root.classList.toggle('light');
    updateThemeButton();
    try { localStorage.setItem('explainit-theme', light ? 'light' : 'dark'); }
    catch (_) { /* Темата работи и без запазване. */ }
  });
  window.addEventListener('storage', (event) => {
    if (event.key === 'explainit-theme' || event.key === null) restoreTheme();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) restoreTheme();
  });

  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuButton.textContent = open ? '×' : '☰';
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Затвори меню' : 'Отвори меню');
  }
  menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menuButton.focus();
    }
  });
  const mobile = window.matchMedia('(max-width: 960px)');
  mobile.addEventListener('change', () => setMenu(false));
})();
