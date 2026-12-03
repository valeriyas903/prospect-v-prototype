(() => {
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.querySelector('.mobile-menu');
  const closeMenu = () => {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Открыть меню');
    menu.classList.remove('is-open');
  };
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      menu.classList.toggle('is-open', open);
    });
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  }
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.addEventListener('pointermove', event => {
      document.querySelectorAll('.adaptive').forEach(page => {
        if (getComputedStyle(page).display === 'none') return;
        let current = null;
        page.querySelectorAll('.project-card').forEach(card => {
          const r = card.getBoundingClientRect();
          if (event.clientX >= r.left && event.clientX <= r.right && event.clientY >= r.top && event.clientY <= r.bottom) current = card;
        });
        page.querySelectorAll('.project-card').forEach(card => card.classList.toggle('is-hover', card === current));
        page.querySelectorAll('.text').forEach(text => text.classList.remove('card-hover'));
        if (!current) return;
        const bounds = current.getBoundingClientRect();
        page.querySelectorAll('.text').forEach(text => {
          const r = text.getBoundingClientRect();
          if (r.top >= bounds.top - 1 && r.bottom <= bounds.bottom + 1) text.classList.add('card-hover');
        });
      });
    });
  }
  let mapWidth = 0;
  const loadMap = () => {
    const target = document.querySelector('#yandex-map');
    if (!target || innerWidth < 600) return;
    const width = innerWidth >= 1200 ? 1400 : innerWidth >= 900 ? 1024 : 768;
    if (width === mapWidth) return;
    mapWidth = width;
    target.replaceChildren();
    const script = document.createElement('script');
    script.async = true;
    script.charset = 'utf-8';
    const height = width === 1400 ? 910 : width === 1024 ? 900 : 930;
    script.src = `https://api-maps.yandex.ru/services/constructor/1.0/js/?um=constructor%3A6ec58109852b1c1fd0e68aad30af7b0cfb93ccbefcdc0982f7912b651c037409&width=${width}&height=${height}&lang=ru_RU&scroll=true`;
    target.append(script);
  };
  const fitMobile = () => {
    const page = document.querySelector('.v390');
    if (!page) return;
    if (innerWidth < 390) {
      const scale = innerWidth / 390;
      page.style.transform = `scale(${scale})`;
      page.style.marginBottom = `${page.offsetHeight * (scale - 1)}px`;
    } else {
      page.style.transform = '';
      page.style.marginBottom = '';
    }
    closeMenu();
  };
  addEventListener('resize', () => { fitMobile(); loadMap(); }, { passive: true });
  fitMobile();
  loadMap();
})();
