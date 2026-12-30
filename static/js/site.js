(() => {
  const root = document.documentElement;
  const t = root.lang === 'el'
    ? { light: 'Αλλαγή σε φωτεινό θέμα', dark: 'Αλλαγή σε σκούρο θέμα', copied: 'Αντιγράφηκε', copy: 'Αντιγράψτε την εγγραφή BibTeX:' }
    : { light: 'Switch to light theme', dark: 'Switch to dark theme', copied: 'Copied', copy: 'Copy the BibTeX entry:' };

  /* Theme */
  const themeBtn = document.querySelector('.theme-btn');
  const labelTheme = () => themeBtn.setAttribute('aria-label',
    root.dataset.theme === 'dark' ? t.light : t.dark);
  labelTheme();
  themeBtn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) { /* storage blocked */ }
    labelTheme();
  });

  /* Mobile menu */
  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.querySelector('.site-nav');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });

  /* CV: print */
  document.querySelector('[data-print]')?.addEventListener('click', () => window.print());

  /* Publications: abstracts and BibTeX */
  document.querySelectorAll('[aria-controls^="abs-"]').forEach(btn => {
    const box = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', () => {
      box.hidden = !box.hidden;
      btn.setAttribute('aria-expanded', !box.hidden);
    });
  });
  document.querySelectorAll('[data-bibtex]').forEach(btn => {
    const label = btn.querySelector('span');
    btn.addEventListener('click', async () => {
      const text = document.getElementById(btn.dataset.bibtex).content.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
        label.textContent = t.copied;
        setTimeout(() => { label.textContent = 'BibTeX'; }, 2000);
      } catch (e) { window.prompt(t.copy, text); }
    });
  });
})();
