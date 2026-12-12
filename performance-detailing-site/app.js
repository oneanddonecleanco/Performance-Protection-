(() => {
  const menu = document.getElementById('mobile-nav');
  const toggle = document.querySelector('.menu-toggle');
  function menuOpen(open) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    toggle.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  }
  toggle.addEventListener('click', () => menuOpen(menu.hidden));
  document.addEventListener('click', (event) => {
    if (!menu.hidden && !toggle.contains(event.target)) menuOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) { menuOpen(false); toggle.focus(); }
  });
  matchMedia('(min-width:761px)').addEventListener('change', (event) => { if(event.matches) menuOpen(false); });

})();
