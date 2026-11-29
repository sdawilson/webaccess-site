// The menu, below 1110px: the button opens and closes the links; Escape closes it and returns to the button.
(() => {
  const bar = document.querySelector('.titlebar');
  const btn = bar && bar.querySelector('.menu-btn');
  if (!btn) return;
  const set = (open) => { bar.classList.toggle('menu-open', open); btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  bar.addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.classList.contains('menu-open')) { set(false); btn.focus(); } });
  window.matchMedia('(min-width: 1111px)').addEventListener('change', (e) => { if (e.matches) set(false); });
})();
