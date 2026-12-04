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
  const isTextInCard = (rect,bounds) => {
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    return centerX >= bounds.left - 1 && centerX <= bounds.right + 1 && centerY >= bounds.top - 1 && centerY <= bounds.bottom + 1;
  };
  const prepareProjectTexts = () => {
    document.querySelectorAll('.adaptive').forEach(page => {
      page.querySelectorAll('.project-card-text').forEach(text => text.classList.remove('project-card-text'));
      page.querySelectorAll('.project-card-photo').forEach(photo => photo.classList.remove('project-card-photo'));
      if (getComputedStyle(page).display === 'none') return;
      const isIndex = Boolean(page.closest('.page-index'));
      const texts = [...page.querySelectorAll('.text')];
      const photos = [...page.querySelectorAll('.photo-effect')];
      page.querySelectorAll('.project-card').forEach(card => {
        const bounds = card.getBoundingClientRect();
        if (isIndex) texts.forEach(text => {
          const r = text.getBoundingClientRect();
          if (isTextInCard(r,bounds)) text.classList.add('project-card-text');
        });
        photos.forEach(photo => {
          const r = photo.getBoundingClientRect();
          if (r.top >= bounds.top - 1 && r.bottom <= bounds.bottom + 1 && r.left >= bounds.left - 1 && r.right <= bounds.right + 1) photo.classList.add('project-card-photo');
        });
      });
    });
  };
  prepareProjectTexts();
  if (matchMedia('(hover:hover) and (pointer:fine) and (min-width:900px)').matches) {
    document.addEventListener('pointermove', event => {
      document.querySelectorAll('.adaptive').forEach(page => {
        if (getComputedStyle(page).display === 'none') return;
        const pageBounds = page.getBoundingClientRect();
        let current = null;
        page.querySelectorAll('.project-card').forEach(card => {
          const r = card.getBoundingClientRect();
          if (event.clientX >= pageBounds.left && event.clientX <= pageBounds.right && event.clientY >= r.top - 20 && event.clientY <= r.bottom + 20) current = card;
        });
        page.querySelectorAll('.project-card').forEach(card => card.classList.toggle('is-hover', card === current));
        page.querySelectorAll('.text').forEach(text => text.classList.remove('card-hover'));
        page.querySelectorAll('.photo-effect').forEach(photo => photo.classList.remove('is-photo-hover'));
        if (!current) return;
        const bounds = current.getBoundingClientRect();
        const textBounds = [];
        page.querySelectorAll('.text').forEach(text => {
          const r = text.getBoundingClientRect();
          if (!isTextInCard(r,bounds)) return;
          text.classList.add('card-hover');
          textBounds.push(r);
        });
        if (textBounds.length) {
          const contentTop = Math.min(...textBounds.map(r => r.top));
          const contentBottom = Math.max(...textBounds.map(r => r.bottom));
          current.style.setProperty('--hover-top', `${contentTop-bounds.top-20}px`);
          current.style.setProperty('--hover-bottom', `${bounds.bottom-contentBottom-20}px`);
          current.style.setProperty('--hover-left', `${pageBounds.left-bounds.left}px`);
          current.style.setProperty('--hover-right', `${bounds.right-pageBounds.right}px`);
        }
        page.querySelectorAll('.photo-effect').forEach(photo => {
          const r = photo.getBoundingClientRect();
          if (r.top >= bounds.top - 1 && r.bottom <= bounds.bottom + 1 && r.left >= bounds.left - 1 && r.right <= bounds.right + 1) photo.classList.add('is-photo-hover');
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
  const initGalleryDeck = () => {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('.page-index .adaptive').forEach(root => {
      const group = [...root.querySelectorAll('.group[data-name="Group 28"]')].find(el => {
        const top = Number.parseFloat(el.style.top);
        return [...root.querySelectorAll('.text')].some(text => text.textContent.trim() === 'Галерея' && Math.abs(Number.parseFloat(text.style.top) - top) < 200);
      });
      if (!group) return;
      const left = Number.parseFloat(group.style.left);
      const top = Number.parseFloat(group.style.top);
      const right = left + Number.parseFloat(group.style.width);
      const bottom = top + Number.parseFloat(group.style.height);
      const cards = [...root.querySelectorAll('.node')].filter(el => {
        const x = Number.parseFloat(el.style.left);
        const y = Number.parseFloat(el.style.top);
        return x >= left - 1 && y >= top - 1 && x + Number.parseFloat(el.style.width) <= right + 1 && y + Number.parseFloat(el.style.height) <= bottom + 1 && getComputedStyle(el).backgroundImage !== 'none';
      }).sort((a,b) => Number.parseFloat(a.style.left) - Number.parseFloat(b.style.left));
      if (cards.length !== 5) return;
      const slots = cards.map(el => ({left:el.style.left,top:el.style.top,width:el.style.width,height:el.style.height}));
      const stage = [...root.querySelectorAll('.frame[data-name="Frame 58"]')].find(el => Math.abs(Number.parseFloat(el.style.top) - top) < 150);
      const previous = root.querySelector('.frame[data-name="Frame 248"]');
      const next = root.querySelector('.frame[data-name="Frame 247"]');
      let offset = 0;
      let pointerX = 0;
      let pointerY = 0;
      cards.forEach((el,index) => {
        el.classList.add('gallery-card');
        el.setAttribute('role','img');
        el.dataset.galleryIndex = index;
      });
      if (stage) {
        stage.classList.add('gallery-stage');
        stage.setAttribute('role','region');
        stage.setAttribute('aria-label','Галерея проектов');
      }
      [[previous,'Предыдущая фотография',-1],[next,'Следующая фотография',1]].forEach(([control,label,direction]) => {
        if (!control) return;
        control.classList.add('gallery-control');
        control.setAttribute('role','button');
        control.setAttribute('tabindex','0');
        control.setAttribute('aria-label',label);
        control.addEventListener('keydown',event => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          offset = (offset + direction + cards.length) % cards.length;
          render();
        });
      });
      const render = () => {
        cards.forEach((el,index) => {
          const slotIndex = (index - offset + cards.length) % cards.length;
          const position = slotIndex - 2;
          const distance = Math.abs(position);
          const slot = slots[slotIndex];
          el.style.left = slot.left;
          el.style.top = slot.top;
          el.style.width = slot.width;
          el.style.height = slot.height;
          const rotateY = position * -24 + pointerX * 7;
          const rotateX = pointerY * -3;
          const rotateZ = position * 1.4;
          const translateY = distance * 4 + pointerY * distance * 2;
          const translateZ = distance * -45;
          el.style.transform = `perspective(1000px) translateY(${translateY}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) rotateX(${rotateX}deg) rotateZ(${rotateZ}deg)`;
          el.style.filter = `blur(${Math.max(0,distance-.7)*.8}px) brightness(${1-distance*.055}) sepia(.62) saturate(.58) contrast(.92) brightness(1.06)`;
          el.style.opacity = String(1-distance*.06);
          el.style.zIndex = String(10-distance);
          el.dataset.position = position;
          el.setAttribute('aria-label',`Фотография ${slotIndex+1} из ${cards.length}`);
          if (slotIndex === 2) el.dataset.active = 'true';
          else delete el.dataset.active;
        });
      };
      root.addEventListener('pointermove',event => {
        if (reducedMotion || !stage || getComputedStyle(root).display === 'none') return;
        const rect = stage.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) return;
        pointerX = ((event.clientX-rect.left)/rect.width-.5)*2;
        pointerY = ((event.clientY-rect.top)/rect.height-.5)*2;
        render();
      });
      root.addEventListener('pointerleave',() => { pointerX = 0; pointerY = 0; render(); });
      root.addEventListener('click',event => {
        const hit = control => {
          if (!control) return false;
          const rect = control.getBoundingClientRect();
          return event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
        };
        if (hit(previous)) offset = (offset-1+cards.length)%cards.length;
        else if (hit(next)) offset = (offset+1)%cards.length;
        else return;
        render();
      });
      render();
    });
  };
  initGalleryDeck();
  const initServiceDrum = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
    const page = document.querySelector('.page-index .adaptive:not([style*="display: none"])');
    const active = () => [...document.querySelectorAll('.page-index .adaptive')].find(el => getComputedStyle(el).display !== 'none');
    const names = ['Противоаварийные мероприятия','Обследования и исследования','Проектирование (стадии','Строительство и реставрация','Согласование документации','Ввод в эксплуатацию'];
    let groups = [];
    const measure = () => {
      const current = active();
      groups = [];
      if (!current) return;
      const texts = [...current.querySelectorAll('.text')];
      const title = texts.find(el => el.textContent.trim() === 'Реставрационные услуги');
      if (!title) return;
      const titleY = Number.parseFloat(title.style.top);
      names.forEach(name => {
        const heading = texts.find(el => el.textContent.replaceAll('\u00a0',' ').startsWith(name));
        if (!heading) return;
        const y = Number.parseFloat(heading.style.top);
        const desc = texts.find(el => el !== heading && Number.parseFloat(el.style.top) > y && Number.parseFloat(el.style.top) < y + 100 && Math.abs(Number.parseFloat(el.style.left) - Number.parseFloat(heading.style.left)) < 120);
        [heading,desc].filter(Boolean).forEach(el => el.classList.add('service-item'));
        groups.push({heading,desc,y,titleY});
      });
    };
    let ticking = false;
    const render = () => {
      ticking = false;
      const current = active();
      if (!current || !groups.length) return;
      const title = [...current.querySelectorAll('.text')].find(el => el.textContent.trim() === 'Реставрационные услуги');
      if (!title) return;
      const start = innerHeight * .82;
      const progress = Math.max(0,Math.min(1,(start-title.getBoundingClientRect().top)/(innerHeight*.95)));
      const travel = progress * Math.min(180,innerHeight*.22);
      groups.forEach((group,index) => {
        const normalized = (index-(groups.length-1)/2)/Math.max(1,groups.length-1);
        const curve = Math.cos(normalized*Math.PI) * 22 * progress;
        const scale = 1 - Math.abs(normalized) * .1 * progress;
        const edgeFade = Math.max(0,Math.min(1,(group.y-travel-group.titleY-10)/25));
        const opacity = (1 - Math.abs(normalized) * .48 * progress) * edgeFade;
        [group.heading,group.desc].filter(Boolean).forEach(el => {
          el.style.transform = `translate(${curve}px,${-travel}px) scale(${scale})`;
          el.style.opacity = opacity;
        });
      });
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(render); } };
    measure();
    addEventListener('scroll',onScroll,{passive:true});
    return () => { measure(); render(); };
  };
  const updateServiceDrum = initServiceDrum();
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
  addEventListener('resize', () => { fitMobile(); loadMap(); updateServiceDrum(); prepareProjectTexts(); }, { passive: true });
  fitMobile();
  loadMap();
})();
