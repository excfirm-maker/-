(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  if (!toggle || !nav) return;
  const closeMenu = (returnFocus = false) => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'Menu';
    if (returnFocus) toggle.focus();
  };
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Close' : 'Menu';
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') closeMenu(true);
  });
  nav.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link) return;
    closeMenu();
    const target = new URL(link.href);
    if (target.pathname === location.pathname && target.hash) {
      const section = document.querySelector(target.hash);
      if (section) { section.setAttribute('tabindex', '-1'); section.focus({preventScroll: true}); }
    }
  });
  window.addEventListener('resize', () => { if (window.innerWidth > 640) closeMenu(); });
  window.addEventListener('pageshow', () => closeMenu());
})();
