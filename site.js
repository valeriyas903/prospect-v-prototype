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
      root._gallerySlots = slots;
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
    const services = [
      { title:'Противоаварийные мероприятия', description:'Разработка проектов неотложного сохранения зданий.', image:'e545848632374e05a144e5962dac7669fbe7151e.webp' },
      { title:'Обследования и исследования', description:'Комплексное обследование зданий и сооружений.', image:'5a8c0cf0674ac5fc29526bd7075f3a765f149bf7.webp' },
      { title:'Проектирование (стадии «П» и «Р»)', description:'Проектная и рабочая документация для реставрации.', image:'d9923b95b0c1b7db15dc42ddedddad0774abe13c.webp' },
      { title:'Строительство и реставрация', description:'Включая работы с предметами декоративно-прикладного искусства.', image:'729711f2b4df7e874e2c36ef7476fd3617f4634b.webp' },
      { title:'Согласование документации', description:'Согласование проектной и отчётной документации с надзорными органами.', image:'8613918bba016c39bbc197be2180b89d602dded7.webp' },
      { title:'Ввод в эксплуатацию', description:'Сдача зданий и сооружений под ключ.', image:'a12c0683979194de8bc458f01cd6eb2470580e1f.webp' },
    ];
    const geometry = {
      v1400:{left:0,top:2873,width:1400,height:773},
      v1024:{left:0,top:3028,width:1024,height:622},
      v768:{left:0,top:2607,width:768,height:622},
      v390:{left:0,top:2698,width:390,height:708},
    };
    const controllers = [];
    document.querySelectorAll('.page-index .adaptive').forEach(root => {
      const version = Object.keys(geometry).find(name => root.classList.contains(name));
      if (!version) return;
      const simple = version === 'v768' || version === 'v390';
      const showControls = version === 'v1400' || version === 'v1024';
      const drum = document.createElement('section');
      drum.className = `node service-drum service-drum-${version}${simple ? ' is-simple' : ''}`;
      drum.setAttribute('aria-label','Реставрационные услуги. Прокручивайте список колёсиком мыши или перетаскивайте.');
      Object.assign(drum.style, Object.fromEntries(Object.entries(geometry[version]).map(([key,value]) => [key,`${value}px`])));
      drum.innerHTML = `
        ${simple ? '' : `<div class="service-drum-media">
          ${services.map((service,index) => `<div class="service-drum-photo photo-effect" role="img" aria-label="${service.title}" aria-hidden="${index !== 0}" data-photo-index="${index}" style="--photo-image:url('assets/${service.image}')"></div>`).join('')}
        </div>`}
        <div class="service-drum-wheel" role="listbox" aria-label="Услуги">
          ${services.map((service,index) => `<button class="service-drum-item" type="button" role="option" aria-selected="${index === 0}" data-service-index="${index}"><span class="service-drum-title">${service.title}</span><span class="service-drum-description">${service.description}</span></button>`).join('')}
        </div>
        ${showControls ? `<div class="service-drum-controls">
          <span class="service-drum-progress" aria-hidden="true"><span class="service-drum-current">01</span> / 06</span>
        </div>` : ''}
        <span class="service-drum-live" aria-live="polite"></span>`;
      const serviceTop = geometry[version].top;
      const serviceBottom = serviceTop+geometry[version].height;
      root.querySelectorAll(':scope > .node').forEach(node => {
        const nodeTop = Number.parseFloat(node.style.top) || 0;
        const nodeBottom = nodeTop+(Number.parseFloat(getComputedStyle(node).height) || 0);
        if (nodeTop < serviceBottom && nodeBottom > serviceTop) {
          node.classList.add('service-legacy');
          node.style.setProperty('display','none','important');
          node.style.setProperty('transform','none','important');
          node.style.removeProperty('--static-zoom');
        }
      });
      root.append(drum);
      const wheel = drum.querySelector('.service-drum-wheel');
      const items = [...drum.querySelectorAll('.service-drum-item')];
      const photos = [...drum.querySelectorAll('.service-drum-photo')];
      const controls = [...drum.querySelectorAll('[data-service-direction]')];
      const current = drum.querySelector('.service-drum-current');
      const live = drum.querySelector('.service-drum-live');
      let active = 0;
      let wheelAccumulator = 0;
      let dragStart = null;
      let dragged = false;
      let suppressClickUntil = 0;
      const render = (focusActive = false) => {
        const step = Number.parseFloat(getComputedStyle(wheel).getPropertyValue('--service-step')) || 100;
        const filmStep = Number.parseFloat(getComputedStyle(drum).getPropertyValue('--film-step')) || 160;
        items.forEach((item,index) => {
          let offset = (index-active+services.length)%services.length;
          if (offset > services.length/2) offset -= services.length;
          const distance = Math.abs(offset);
          if (simple) {
            item.style.transform = 'none';
            item.style.opacity = '1';
            item.style.zIndex = 'auto';
            item.style.visibility = 'visible';
            item.style.pointerEvents = 'auto';
          } else {
            const opacity = distance === 0 ? 1 : distance === 1 ? .55 : distance === 2 ? .25 : 0;
            item.style.transform = `translateY(-50%) translateY(${offset*step}px)`;
            item.style.opacity = opacity;
            item.style.zIndex = String(10-distance);
            item.style.visibility = distance > 2 ? 'hidden' : 'visible';
            item.style.pointerEvents = distance > 2 ? 'none' : 'auto';
            const photo = photos[index];
            if (photo) {
              photo.style.transform = `translateY(-50%) translateY(${offset*filmStep}px) rotateX(${-offset*28}deg) scale(${1-Math.min(distance*.055,.16)})`;
              photo.style.opacity = distance === 0 ? '1' : distance === 1 ? '.28' : distance === 2 ? '.08' : '0';
              photo.style.zIndex = String(10-distance);
              photo.style.visibility = distance > 2 ? 'hidden' : 'visible';
            }
          }
          item.tabIndex = index === active ? 0 : -1;
          item.setAttribute('aria-selected',String(index === active));
          item.classList.toggle('is-active',index === active);
          if (photos[index]) {
            photos[index].classList.toggle('is-active',index === active);
            photos[index].setAttribute('aria-hidden',String(index !== active));
          }
        });
        drum.dataset.activeIndex = String(active);
        drum.dataset.activeService = services[active].title;
        if (current) current.textContent = String(active+1).padStart(2,'0');
        live.textContent = `${services[active].title}. ${services[active].description}`;
        if (focusActive) items[active].focus({preventScroll:true});
      };
      const select = (index,focusActive = false) => {
        active = (index+services.length)%services.length;
        render(focusActive);
      };
      const move = (direction,focusActive = false) => select(active+direction,focusActive);
      items.forEach((item,index) => item.addEventListener('click',() => {
        if (performance.now() < suppressClickUntil) return;
        select(index);
      }));
      controls.forEach(button => button.addEventListener('click',() => move(Number(button.dataset.serviceDirection),true)));
      drum.addEventListener('wheel',event => {
        event.preventDefault();
        wheelAccumulator += event.deltaY;
        if (Math.abs(wheelAccumulator) < 50) return;
        const direction = wheelAccumulator > 0 ? 1 : -1;
        wheelAccumulator = 0;
        move(direction);
      },{passive:false});
      drum.addEventListener('keydown',event => {
        if (!['ArrowDown','ArrowUp','Home','End'].includes(event.key)) return;
        event.preventDefault();
        if (event.key === 'Home') select(0,true);
        else if (event.key === 'End') select(services.length-1,true);
        else move(event.key === 'ArrowDown' ? 1 : -1,true);
      });
      drum.addEventListener('pointerdown',event => {
        if ((event.pointerType === 'mouse' && event.button !== 0) || event.target.closest('.service-drum-controls')) return;
        dragStart = {y:event.clientY,id:event.pointerId};
        dragged = false;
        drum.setPointerCapture(event.pointerId);
        drum.classList.add('is-dragging');
      });
      drum.addEventListener('pointermove',event => {
        if (!dragStart || dragged || event.pointerId !== dragStart.id) return;
        const distance = event.clientY-dragStart.y;
        if (Math.abs(distance) < 42) return;
        dragged = true;
        move(distance < 0 ? 1 : -1);
        suppressClickUntil = performance.now()+350;
      });
      const endDrag = event => {
        if (!dragStart || event.pointerId !== dragStart.id) return;
        dragStart = null;
        drum.classList.remove('is-dragging');
        if (drum.hasPointerCapture(event.pointerId)) drum.releasePointerCapture(event.pointerId);
      };
      drum.addEventListener('pointerup',endDrag);
      drum.addEventListener('pointercancel',endDrag);
      controllers.push({render});
      render();
    });
    return () => controllers.forEach(controller => controller.render());
  };
  const updateServiceDrum = initServiceDrum();
  const initNumberCaptions = () => {
    const normalize = value => value.replace(/\s+/g,' ').trim();
    document.querySelectorAll('.page-index .adaptive').forEach(root => {
      const nodes = [...root.querySelectorAll(':scope > .node')];
      const numbers = nodes.find(node => node.classList.contains('text') && normalize(node.textContent) === 'В цифрах');
      const services = nodes.find(node => node.classList.contains('text') && normalize(node.textContent) === 'Реставрационные услуги');
      if (!numbers || !services) return;
      const start = Number.parseFloat(numbers.style.top);
      const end = Number.parseFloat(services.style.top);
      nodes.forEach(node => {
        const top = Number.parseFloat(node.style.top);
        if (!node.classList.contains('text') || top <= start || top >= end) return;
        if (getComputedStyle(node).fontFamily.includes('Merriweather')) return;
        node.classList.add('number-caption');
      });
    });
  };
  initNumberCaptions();
  const initSectionReveals = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const sectionNames = new Set(['Наша история','В цифрах','Реставрационные услуги','Проекты','Галерея','Вакансии','Аккредитации','Новости']);
    const normalize = value => value.replace(/\s+/g,' ').trim();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const nodes = entry.target._revealNodes || [];
        nodes.forEach(node => {
          const opacity = node._revealTargetOpacity ?? 1;
          const fadeOnly = node.classList.contains('is-reveal-fade-only');
          node.classList.remove('is-reveal-pending');
          node.classList.add('is-revealed');
          node.dataset.revealed = 'true';
          const animation = node.animate(fadeOnly ? [
            {opacity:0},
            {opacity},
          ] : [
            {opacity:0,clipPath:'inset(10% 0 10% 0)'},
            {opacity,clipPath:'inset(0 0 0 0)'},
          ],{duration:950,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'});
          animation.onfinish = () => {
            animation.cancel();
            node.classList.remove('section-reveal','is-revealed','is-reveal-pending','is-reveal-fade-only');
            delete node._revealTargetOpacity;
          };
        });
        observer.unobserve(entry.target);
      });
    },{rootMargin:'0px 0px -12% 0px',threshold:0});
    const prepare = (trigger,nodes,label) => {
      if (!trigger || !nodes.length) return;
      trigger.dataset.revealSection = label;
      trigger._revealNodes = nodes;
      nodes.forEach(node => {
        node._revealTargetOpacity = getComputedStyle(node).opacity;
        node.classList.add('section-reveal','is-reveal-pending');
      });
      observer.observe(trigger);
    };
    document.querySelectorAll('.page-index .adaptive').forEach(root => {
      const nodes = [...root.querySelectorAll(':scope > .node')];
      const headings = nodes.filter(node => {
        const style = getComputedStyle(node);
        return node.classList.contains('text') && sectionNames.has(normalize(node.textContent)) && style.fontFamily.includes('Merriweather') && Number.parseFloat(style.fontSize) <= 20;
      }).map(node => ({node,top:Number.parseFloat(node.style.top)})).sort((a,b) => a.top-b.top);
      const footer = nodes.find(node => node.classList.contains('frame') && /24,24,24|24, 24, 24/.test(node.style.backgroundColor) && Number.parseFloat(node.style.top) > (headings.at(-1)?.top || 0));
      headings.forEach((heading,index) => {
        const start = heading.top - 60;
        const end = index + 1 < headings.length ? headings[index+1].top - 60 : footer ? Number.parseFloat(footer.style.top) : Number.parseFloat(root.style.height);
        const sectionNodes = nodes.filter(node => {
          const top = Number.parseFloat(node.style.top);
          const isStaticZoomPhoto = node.classList.contains('photo-effect') && !node.matches('.project-card-photo,.gallery-card,.service-drum-photo');
          return top >= start && top < end && !isStaticZoomPhoto;
        });
        heading.node.classList.add('is-reveal-fade-only');
        prepare(heading.node,sectionNodes,normalize(heading.node.textContent));
      });
    });
    document.querySelectorAll('.vector-page').forEach(root => {
      const photos = [...root.querySelectorAll(':scope > .raster-photo')];
      photos.forEach((photo,index) => prepare(photo,[photo],`Фотография ${index+1}`));
      if (!photos.length) {
        const page = root.querySelector(':scope > .figma-page');
        prepare(page,[page].filter(Boolean),'Содержимое страницы');
      }
    });
    const map = document.querySelector('#yandex-map');
    prepare(map,[map].filter(Boolean),'Карта офисов');
  };
  const initHistoryCaptions = () => {
    document.querySelectorAll('.page-index :is(.v1400,.v1024)').forEach(root => {
      const objects = root.querySelector('[data-name="объектов"]');
      const heritage = root.querySelector('[data-name="культурного наследия"]');
      if (!objects || !heritage) return;
      objects.innerHTML = 'объектов<br>культурного наследия';
      heritage.remove();
      const heading = root.querySelector(':is(.n609_2778,.n609_3385)');
      const tail = heading?.querySelector('span:last-child');
      if (tail) tail.innerHTML = 'от Валаама<br>до Италии';
    });
  };
  initHistoryCaptions();
  const homeSectionHeading = (root,name) => [...root.querySelectorAll(':scope > .text')].find(node => node.dataset.name?.replace(/\s+/g,' ').trim() === name);
  const initSectionSubtitles = () => {
    const names = ['Наша история','В цифрах','Реставрационные услуги','Проекты','Галерея','Вакансии','Аккредитации','Новости'];
    document.querySelectorAll('.page-index .adaptive').forEach(root => {
      names.forEach(name => {
        const heading = homeSectionHeading(root,name);
        if (!heading) return;
        heading.classList.add('section-subtitle');
        heading.setAttribute('aria-hidden','true');
        heading.tabIndex = -1;
      });
    });
  };
  const initHomeFullBleed = () => {
    const configs = {
      v1400:{width:1400,padding:24,numberLeft:51,numberRight:50},
      v1024:{width:1024,padding:22,numberLeft:50,numberRight:50},
      v768:{width:768,padding:18,numberLeft:19,numberRight:19},
      v390:{width:390,padding:16,numberLeft:22,numberRight:18},
    };
    const nextNames = {
      'В цифрах':'Реставрационные услуги',
      'Проекты':'Галерея',
      'Галерея':'Вакансии',
      'Аккредитации':'Новости',
    };
    const top = node => Number.parseFloat(node.style.top) || 0;
    const left = node => Number.parseFloat(getComputedStyle(node).left) || 0;
    const width = node => Number.parseFloat(getComputedStyle(node).width) || 0;
    const spread = (items,contentLeft,contentRight,config) => {
      const scale = config.width/(contentRight-contentLeft);
      if (!Number.isFinite(scale) || scale <= 0) return null;
      const scaleX = value => (value-contentLeft)*scale;
      items.forEach(node => {
        if (node.classList.contains('group')) return;
        const x = left(node);
        const w = width(node);
        if (w <= 0 || (Math.abs(x) < .5 && Math.abs(w-config.width) < 1)) return;
        let nextX = scaleX(x);
        let nextW = w*scale;
        if (node.classList.contains('text') || node.classList.contains('news-square') || node.classList.contains('gallery-control')) {
          const touchesLeft = Math.abs(x-contentLeft) < 16;
          const touchesRight = Math.abs(x+w-contentRight) < 16;
          if (touchesLeft && touchesRight) {
            nextX = config.padding;
            nextW = config.width-config.padding*2;
          } else if (touchesLeft) {
            nextW -= config.padding-nextX;
            nextX = config.padding;
          } else if (touchesRight) {
            nextX = config.width-config.padding-nextW;
          }
          if (nextX < config.padding) {
            nextW -= config.padding-nextX;
            nextX = config.padding;
          }
          if (nextX+nextW > config.width-config.padding) {
            nextW = Math.max(0,config.width-config.padding-nextX);
          }
        }
        node.style.setProperty('left',`${nextX}px`,'important');
        node.style.setProperty('width',`${nextW}px`,'important');
      });
      return scaleX;
    };
    document.querySelectorAll('.page-index .adaptive').forEach(root => {
      const version = Object.keys(configs).find(name => root.classList.contains(name));
      const config = configs[version];
      if (!config) return;
      const nodes = [...root.querySelectorAll(':scope > .node')];
      const headerLine = nodes.filter(node => node.classList.contains('rectangle') && top(node) < 150 && width(node) >= 80).sort((a,b) => top(a)-top(b))[0];
      if (headerLine) {
        const headerNodes = nodes.filter(node => top(node) <= top(headerLine)+1 && getComputedStyle(node).display !== 'none');
        spread(headerNodes,left(headerLine),left(headerLine)+width(headerLine),config);
        if (version === 'v1400' || version === 'v1024') {
          const byName = name => headerNodes.find(node => node.dataset.name === name);
          const logo = byName('Проспект-В');
          const button = byName('ОБСУДИТЬ ПРОЕКТ');
          const navigation = byName('Navigation');
          const backdrop = byName('Frame 45');
          const menuItems = ['Проекты','Команда','Вакансии','ОФИСЫ'].map(byName).filter(Boolean);
          if (logo && button && navigation && menuItems.length === 4) {
            const gap = version === 'v1400' ? 48 : 32;
            const backdropPadding = 24;
            const menuLeft = Math.max(left(logo)+width(logo)+gap,backdrop ? left(backdrop)+backdropPadding : 0);
            const menuRight = Math.min(left(button)-gap,backdrop ? left(backdrop)+width(backdrop)-backdropPadding : Infinity);
            const freeSpace = menuRight-menuLeft-menuItems.reduce((sum,node) => sum+width(node),0);
            const itemGap = Math.max(24,freeSpace/(menuItems.length-1));
            let itemLeft = menuLeft;
            menuItems.forEach(node => {
              node.style.setProperty('left',`${itemLeft}px`,'important');
              itemLeft += width(node)+itemGap;
            });
            navigation.style.setProperty('left',`${menuLeft}px`,'important');
            navigation.style.setProperty('width',`${menuRight-menuLeft}px`,'important');
          }
        }
      }
      const galleryAnchor = nodes.find(node => node.dataset.name === 'Frame 237');
      Object.keys(nextNames).concat('Новости').forEach(name => {
        const heading = name === 'Галерея' ? homeSectionHeading(root,name) || galleryAnchor : homeSectionHeading(root,name);
        if (!heading) return;
        const next = name === 'Проекты' ? homeSectionHeading(root,'Галерея') || galleryAnchor || homeSectionHeading(root,'Вакансии') : nextNames[name] ? homeSectionHeading(root,nextNames[name]) : null;
        const footer = name === 'Новости' ? nodes.find(node => node.classList.contains('frame') && /24,24,24|24, 24, 24/.test(node.style.backgroundColor) && top(node) > top(heading)) : null;
        const end = footer ? top(footer) : next ? top(next) : null;
        if (end === null) return;
        const sectionNodes = nodes.filter(node => (node !== heading || heading.classList.contains('frame')) && top(node) >= top(heading)-1 && top(node) < end-1 && getComputedStyle(node).display !== 'none');
        let contentLeft;
        let contentRight;
        if (name === 'В цифрах') {
          contentLeft = config.numberLeft;
          contentRight = config.width-config.numberRight;
        } else {
          const structural = sectionNodes.filter(node => {
            if (!node.classList.contains('frame') && !node.classList.contains('rectangle')) return false;
            const value = width(node);
            return value >= 80 && value < config.width-1;
          }).sort((a,b) => width(b)-width(a));
          const container = structural[0];
          if (!container) return;
          contentLeft = left(container);
          contentRight = contentLeft+width(container);
        }
        const scaleX = spread(sectionNodes,contentLeft,contentRight,config);
        if (name === 'Галерея' && scaleX) {
          const scale = config.width/(contentRight-contentLeft);
          root._gallerySlots?.forEach(slot => {
            slot.left = `${scaleX(Number.parseFloat(slot.left))}px`;
            slot.width = `${Number.parseFloat(slot.width)*scale}px`;
          });
        }
        if (name === 'Новости') {
          root.querySelectorAll('.news-square:not(.node)').forEach(square => { square.style.right = `${config.padding}px`; });
        }
      });
    });
  };
  const initVacancyGrid = () => {
    const configs = {
      v1400:{rootWidth:1400,start:52,height:340,padding:24,titleX:24,titleW:400,reqX:460,reqW:480,metaX:976,metaW:400,titleSize:30,titleLine:35,monoSize:16,monoLine:20,metaOffset:0},
      v1024:{rootWidth:1024,start:48,height:360,padding:22,titleX:22,titleW:470,reqX:532,reqW:470,metaX:22,metaW:470,titleSize:25,titleLine:29,monoSize:14,monoLine:18,metaOffset:100},
      v768:{rootWidth:768,start:76,height:340,padding:18,titleX:18,titleW:350,reqX:400,reqW:350,metaX:18,metaW:350,titleSize:24,titleLine:28,monoSize:13,monoLine:16.5,metaOffset:90},
      v390:{rootWidth:390,start:76,height:210,padding:18,titleX:16,titleW:358,reqX:16,reqW:358,metaX:16,metaW:358,titleSize:22,titleLine:26,monoSize:13,monoLine:18,metaOffset:82},
    };
    const top = node => Number.parseFloat(node.style.top) || 0;
    document.querySelectorAll('.page-index .adaptive').forEach(root => {
      const version = Object.keys(configs).find(name => root.classList.contains(name));
      const config = configs[version];
      const heading = homeSectionHeading(root,'Вакансии');
      const next = homeSectionHeading(root,'Аккредитации');
      if (!config || !heading || !next) return;
      const nodes = [...root.querySelectorAll(':scope > .node')];
      const sectionNodes = nodes.filter(node => top(node) >= top(heading)-1 && top(node) < top(next)-1);
      sectionNodes.forEach(node => { node.style.translate = '0px'; });
      const dividers = sectionNodes.filter(node => node.classList.contains('rectangle') && Number.parseFloat(node.style.height) <= 1.1).sort((a,b) => top(a)-top(b)).slice(0,4);
      if (dividers.length < 4) return;
      const ranges = dividers.map(top);
      sectionNodes.filter(node => node.classList.contains('frame')).forEach(node => { node.style.display = 'none'; });
      const start = top(heading) + config.start;
      dividers.forEach((divider,index) => {
        Object.assign(divider.style,{left:'0px',top:`${start+index*config.height}px`,width:`${config.rootWidth}px`,height:'1px',backgroundColor:'#dedede',transform:'none'});
      });
      const place = (node,x,y,width,height = 'auto') => {
        if (!node) return;
        node.style.setProperty('left',`${x}px`,'important');
        node.style.setProperty('top',`${y}px`,'important');
        node.style.setProperty('width',`${width}px`,'important');
        node.style.setProperty('height',height,'important');
      };
      for (let index = 0; index < 3; index += 1) {
        const contentTop = start + index*config.height + config.padding;
        const cards = nodes.filter(node => top(node) > ranges[index] && top(node) < ranges[index+1] && node.classList.contains('text'));
        const title = cards.find(node => getComputedStyle(node).fontFamily.includes('Merriweather'));
        const requirementLabel = cards.find(node => node.dataset.name === 'Требования:');
        const requirement = cards.find(node => node !== requirementLabel && node.textContent.trim().length > 150);
        const workLabel = cards.find(node => node.dataset.name === 'Место работы:');
        const employmentLabel = cards.find(node => node.dataset.name === 'Занятость:');
        const valueAfter = label => {
          if (!label) return null;
          return cards.filter(node => node !== label && node !== title && node !== requirement && !['Требования:','Место работы:','Занятость:'].includes(node.dataset.name) && top(node) > top(label) && top(node) < top(label)+140).sort((a,b) => top(a)-top(b))[0];
        };
        const workValue = valueAfter(workLabel);
        const employmentValue = valueAfter(employmentLabel);
        place(title,config.titleX,contentTop,config.titleW);
        if (title) Object.assign(title.style,{fontSize:`${config.titleSize}px`,lineHeight:`${config.titleLine}px`,letterSpacing:'-.03em'});
        place(requirementLabel,config.reqX,contentTop,config.reqW);
        place(requirement,config.reqX,contentTop+34,config.reqW);
        [requirementLabel,requirement,workLabel,workValue,employmentLabel,employmentValue].forEach(node => {
          if (node) Object.assign(node.style,{fontSize:`${config.monoSize}px`,lineHeight:`${config.monoLine}px`,letterSpacing:'0'});
        });
        const compact = version === 'v390';
        const metaTop = contentTop+(compact ? 76 : config.metaOffset);
        place(workLabel,config.metaX,metaTop,config.metaW);
        place(workValue,config.metaX,metaTop+(compact ? 26 : 34),config.metaW);
        place(employmentLabel,config.metaX,metaTop+(compact ? 58 : 82),config.metaW);
        place(employmentValue,config.metaX,metaTop+(compact ? 84 : 116),config.metaW);
      }
      const button = sectionNodes.find(node => node.classList.contains('button-text') && node.dataset.name === 'ВСЕ ВАКАНСИИ');
      if (button && (version === 'v768' || version === 'v390')) {
        button.style.top = `${start+3*config.height+20}px`;
      } else if (button) {
        button.style.setProperty('left','auto','important');
        button.style.setProperty('right',`${config.padding}px`,'important');
      }
    });
  };
  const initNewsSquares = () => {
    const top = node => Number.parseFloat(node.style.top) || 0;
    const left = node => Number.parseFloat(node.style.left) || 0;
    document.querySelectorAll('.page-index .adaptive').forEach(root => {
      const heading = homeSectionHeading(root,'Новости');
      if (!heading) return;
      const nodes = [...root.querySelectorAll(':scope > .node')];
      const footer = nodes.find(node => node.classList.contains('frame') && /24,24,24|24, 24, 24/.test(node.style.backgroundColor) && top(node) > top(heading));
      const end = footer ? top(footer) : Infinity;
      const dates = nodes.filter(node => node.classList.contains('text') && /^\d{2}\.\d{2}\.\d{4}$/.test(node.textContent.trim()) && top(node) > top(heading) && top(node) < end).sort((a,b) => top(a)-top(b));
      const titles = nodes.filter(node => {
        if (!node.classList.contains('text') || top(node) <= top(heading) || top(node) >= end) return false;
        return getComputedStyle(node).fontFamily.includes('Geist') && !/^\d{2}\./.test(node.textContent.trim()) && node.dataset.name !== 'Все новости';
      }).sort((a,b) => top(a)-top(b));
      const version = ['v1400','v1024','v768','v390'].find(name => root.classList.contains(name));
      const right = {v1400:1350,v1024:975,v768:748,v390:370}[version];
      const size = {v1400:28,v1024:24,v768:24,v390:22}[version];
      dates.forEach((date,index) => {
        const title = titles[index];
        const anchor = title || date;
        const row = nodes.filter(node => node.classList.contains('frame') && Math.abs(left(node)-left(anchor)) < 3 && top(node) <= top(anchor)+2 && top(node) >= top(anchor)-25).sort((a,b) => Math.abs(top(a)-top(anchor))-Math.abs(top(b)-top(anchor)))[0];
        if (row?.querySelector(':scope > .news-square')) return;
        const square = document.createElement('span');
        square.className = 'news-square';
        square.setAttribute('aria-hidden','true');
        square.textContent = '↗';
        if (row) {
          row.append(square);
        } else {
          square.classList.add('node');
          const anchorHeight = Number.parseFloat(anchor.style.height) || size;
          Object.assign(square.style,{left:`${right-size}px`,right:'auto',top:`${top(anchor)+(anchorHeight-size)/2}px`,width:`${size}px`,height:`${size}px`,transform:'none'});
          root.append(square);
        }
      });
    });
  };
  initVacancyGrid();
  initNewsSquares();
  initHomeFullBleed();
  const initHomePolish = () => {
    const configs = {
      v1400:{width:1400,padding:24,gap:24,dateColumn:124,square:28},
      v1024:{width:1024,padding:22,gap:22,dateColumn:112,square:24},
      v768:{width:768,padding:18,gap:18,dateColumn:0,square:24},
      v390:{width:390,padding:16,gap:0,dateColumn:0,square:22},
    };
    const normalize = value => value.replace(/\s+/g,' ').trim();
    const top = node => Number.parseFloat(node.style.top) || 0;
    const left = node => Number.parseFloat(getComputedStyle(node).left) || 0;
    const width = node => Number.parseFloat(getComputedStyle(node).width) || 0;
    const place = (node,x,w) => {
      if (!node) return;
      node.style.setProperty('left',`${x}px`,'important');
      node.style.setProperty('width',`${w}px`,'important');
      node.style.setProperty('right','auto','important');
    };
    document.querySelectorAll('.page-index .adaptive').forEach(root => {
      const version = Object.keys(configs).find(name => root.classList.contains(name));
      const config = configs[version];
      if (!config) return;
      const nodes = [...root.querySelectorAll(':scope > .node')];
      const heading = name => homeSectionHeading(root,name);
      const section = (name,nextName) => {
        const start = heading(name);
        const next = nextName ? heading(nextName) : null;
        if (!start) return {start,nodes:[]};
        return {start,nodes:nodes.filter(node => top(node) >= top(start)-1 && (!next || top(node) < top(next)-1))};
      };

      ['В цифрах','Аккредитации'].forEach((name,index) => {
        const nextName = index === 0 ? 'Реставрационные услуги' : 'Новости';
        section(name,nextName).nodes.forEach(node => {
          if (node.classList.contains('frame')) {
            node.style.setProperty('border-color','#dedede','important');
            ['Top','Right','Bottom','Left'].forEach(side => {
              if (Number.parseFloat(getComputedStyle(node)[`border${side}Width`]) > 0) node.style.setProperty(`border-${side.toLowerCase()}-width`,'1px','important');
            });
          }
          if (node.classList.contains('rectangle') && Number.parseFloat(getComputedStyle(node).height) <= 2) {
            node.style.setProperty('height','1px','important');
            node.style.setProperty('background-color','#dedede','important');
          }
        });
      });

      const projects = section('Проекты','Галерея');
      const projectTitle = projects.nodes.find(node => normalize(node.dataset.name || '').toLowerCase().startsWith('работы выполнены аттестованными'));
      const projectButton = projects.nodes.find(node => node.classList.contains('button-text') && normalize(node.textContent).toUpperCase() === 'БОЛЬШЕ ПРОЕКТОВ');
      const projectHeader = projectTitle ? projects.nodes.filter(node => {
        const height = Number.parseFloat(getComputedStyle(node).height);
        return node.classList.contains('frame') && Math.abs(top(node)-top(projectTitle)) < 2 && width(node) > config.width*.8 && height >= 60 && height <= 180;
      }).sort((a,b) => Number.parseFloat(getComputedStyle(b).height)-Number.parseFloat(getComputedStyle(a).height))[0] : null;
      if (projectTitle) {
        let titleWidth = width(projectTitle);
        if (version === 'v1024' && projectButton) {
          titleWidth = Math.min(titleWidth,config.width-2*(config.padding+width(projectButton)+24));
          projectTitle.style.setProperty('font-size','20px','important');
          projectTitle.style.setProperty('line-height','24px','important');
          projectTitle.querySelectorAll('span').forEach(span => {
            span.style.setProperty('font-size','20px','important');
            span.style.setProperty('line-height','24px','important');
          });
        }
        place(projectTitle,(config.width-titleWidth)/2,titleWidth);
        projectTitle.style.setProperty('height','auto','important');
        projectTitle.style.setProperty('text-align','center','important');
      }
      if (projectButton && projectHeader) projectButton.style.setProperty('top',`${top(projectHeader)+Number.parseFloat(getComputedStyle(projectHeader).height)-24-Number.parseFloat(getComputedStyle(projectButton).height)}px`,'important');

      const vacancies = section('Вакансии','Аккредитации');
      const vacancyButton = vacancies.nodes.find(node => node.classList.contains('button-text') && normalize(node.textContent).toUpperCase() === 'ВСЕ ВАКАНСИИ');
      const vacancyDividers = vacancies.nodes.filter(node => node.classList.contains('rectangle') && Number.parseFloat(getComputedStyle(node).height) <= 2).sort((a,b) => top(a)-top(b)).slice(0,4);
      const lastVacancyDivider = vacancyDividers.at(-1);
      if (vacancyButton && vacancyDividers[0]) vacancyButton.style.setProperty('top',`${top(vacancyDividers[0])-24-vacancyButton.getBoundingClientRect().height}px`,'important');
      const formStart = vacancies.nodes.find(node => ['Frame 238','Frame 1000002681'].includes(node.dataset.name));
      if (formStart && lastVacancyDivider) {
        const sectionGap = {v1400:120,v1024:90,v768:65,v390:35}[version];
        const formTarget = top(lastVacancyDivider)+sectionGap;
        const formDelta = top(formStart)-formTarget;
        if (Math.abs(formDelta) > 1) {
          const start = top(formStart);
          vacancies.nodes.forEach(node => {
            if (node !== vacancyButton && !vacancyDividers.includes(node) && top(node) >= start-1) node.style.top = `${top(node)-formDelta}px`;
          });
        }
      }

      const newsHeading = heading('Новости');
      if (!newsHeading) return;
      const footer = nodes.find(node => node.classList.contains('frame') && /24,24,24|24, 24, 24/.test(getComputedStyle(node).backgroundColor) && top(node) > top(newsHeading));
      const newsNodes = nodes.filter(node => top(node) >= top(newsHeading)-1 && (!footer || top(node) < top(footer)-1));
      const dividers = newsNodes.filter(node => node.classList.contains('rectangle') && Number.parseFloat(getComputedStyle(node).height) <= 2).sort((a,b) => top(a)-top(b));
      const firstDivider = dividers[0];
      if (!firstDivider) return;
      const stacked = version === 'v768' || version === 'v390';
      const columnWidth = (config.width-config.padding*2-config.gap)/2;
      const listLeft = version === 'v390' ? 0 : config.padding+columnWidth+config.gap;
      const listRight = version === 'v390' ? config.width : config.width-config.padding;
      const listWidth = listRight-listLeft;
      const photo = newsNodes.find(node => node.classList.contains('photo-effect'));
      if (photo && version !== 'v390') place(photo,config.padding,columnWidth);
      dividers.forEach(node => {
        place(node,listLeft,listWidth);
        node.style.setProperty('height','1px','important');
        node.style.setProperty('background-color','#dedede','important');
        node.style.setProperty('transform','none','important');
      });
      const rowFrames = newsNodes.filter(node => {
        if (!node.classList.contains('frame') || top(node) < top(firstDivider)-1) return false;
        return !(!stacked && version !== 'v390' && left(node) < 1 && width(node) > config.width*.9 && Number.parseFloat(getComputedStyle(node).height) > 400);
      }).sort((a,b) => top(a)-top(b));
      rowFrames.forEach(node => {
        place(node,listLeft,listWidth);
        node.style.setProperty('border-color','#dedede','important');
      });
      const dates = newsNodes.filter(node => node.classList.contains('text') && /^\d{2}\.\d{2}\.\d{4}$/.test(node.textContent.trim())).sort((a,b) => top(a)-top(b));
      const titles = newsNodes.filter(node => {
        if (!node.classList.contains('text') || node.classList.contains('button-text') || node.classList.contains('section-subtitle')) return false;
        return getComputedStyle(node).fontFamily.includes('Geist') && !/^\d{2}\./.test(node.textContent.trim());
      }).sort((a,b) => top(a)-top(b));
      const inner = version === 'v390' ? config.padding : 0;
      dates.forEach((node,index) => {
        const dateWidth = stacked ? listWidth-inner*2 : config.dateColumn-12;
        place(node,listLeft+inner,dateWidth);
        node.dataset.newsRole = 'date';
        node.style.setProperty('text-align',version === 'v390' ? 'right' : 'left','important');
        const title = titles[index];
        if (!title) return;
        const titleLeft = stacked ? listLeft+inner : listLeft+config.dateColumn;
        const titleWidth = stacked
          ? listWidth-inner*2-(version === 'v390' ? 0 : config.square+14)
          : listWidth-config.dateColumn-config.square-18;
        place(title,titleLeft,titleWidth);
        title.dataset.newsRole = 'title';
        title.style.setProperty('height','auto','important');
      });
      const squares = [...root.querySelectorAll('.news-square')].sort((a,b) => a.getBoundingClientRect().top-b.getBoundingClientRect().top);
      squares.forEach(node => {
        node.style.setProperty('transform','none','important');
        if (node.parentElement === root) {
          node.style.setProperty('left',`${listRight-config.square}px`,'important');
          node.style.setProperty('right','auto','important');
        } else {
          node.style.setProperty('left','auto','important');
          node.style.setProperty('right','0','important');
        }
      });
      const rowPadding = version === 'v1400' ? 18 : version === 'v1024' ? 16 : 14;
      const rowGap = stacked ? 8 : 0;
      const maxTitleHeight = Math.max(0,...titles.map(node => node.getBoundingClientRect().height));
      const maxDateHeight = Math.max(0,...dates.map(node => node.getBoundingClientRect().height));
      const rowHeight = Math.ceil(Math.max(maxTitleHeight+(stacked ? maxDateHeight+rowGap : 0),stacked ? 0 : maxDateHeight,config.square)+rowPadding*2);
      const firstTop = top(firstDivider);
      const lastDivider = dividers.at(-1);
      const oldLastTop = top(lastDivider);
      const newLastTop = firstTop+(dividers.length-1)*rowHeight;
      dividers.forEach((node,index) => node.style.setProperty('top',`${firstTop+index*rowHeight}px`,'important'));
      if (rowFrames.length === titles.length) rowFrames.forEach((node,index) => {
        node.style.setProperty('top',`${firstTop+index*rowHeight}px`,'important');
        node.style.setProperty('height',`${rowHeight}px`,'important');
      });
      titles.forEach((title,index) => {
        const rowTop = firstTop+index*rowHeight;
        title.style.setProperty('top',`${rowTop+rowPadding}px`,'important');
        const date = dates[index];
        if (date) date.style.setProperty('top',`${rowTop+rowPadding+(stacked ? maxTitleHeight+rowGap : 0)}px`,'important');
        const square = squares[index];
        if (square) square.style.setProperty('top',`${rowTop+(stacked ? rowPadding : (rowHeight-square.getBoundingClientRect().height)/2)}px`,'important');
      });
      const newsDelta = newLastTop-oldLastTop;
      if (Math.abs(newsDelta) > .5) {
        nodes.forEach(node => {
          if (top(node) > oldLastTop+1) node.style.top = `${top(node)+newsDelta}px`;
        });
        root.style.height = `${Number.parseFloat(root.style.height)+newsDelta}px`;
      }
      const newsButton = nodes.find(node => node.classList.contains('button-text') && normalize(node.textContent).toLowerCase() === 'все новости');
      if (newsButton) newsButton.style.setProperty('top',`${top(firstDivider)-24-newsButton.getBoundingClientRect().height}px`,'important');
    });
  };
  initHomePolish();
  const initContactForm = () => {
    const configs = {
      v1400:{width:1400,height:560},
      v1024:{width:1024,height:540},
      v768:{width:768,height:790},
      v390:{width:390,height:470},
    };
    const top = node => Number.parseFloat(node?.style.top) || 0;
    document.querySelectorAll('.page-index .adaptive').forEach(root => {
      const version = Object.keys(configs).find(name => root.classList.contains(name));
      const config = configs[version];
      const startNode = [...root.querySelectorAll(':scope > .node')].find(node => ['Frame 238','Frame 1000002681'].includes(node.dataset.name));
      const next = homeSectionHeading(root,'Аккредитации');
      if (!config || !startNode || !next || root.querySelector(':scope > .contact-form')) return;
      const start = top(startNode);
      const end = top(next);
      [...root.querySelectorAll(':scope > .node')].forEach(node => {
        if (top(node) >= start-1 && top(node) < end-1) node.style.display = 'none';
      });
      const form = document.createElement('form');
      form.className = `node contact-form contact-form-${version}`;
      form.action = 'mailto:info@prospect-w.ru';
      form.method = 'post';
      form.enctype = 'text/plain';
      form.style.top = `${start}px`;
      form.style.left = '0px';
      form.style.width = `${config.width}px`;
      form.style.height = `${config.height}px`;
      form.innerHTML = `
        <h2 class="contact-form-heading">Обсудить сотрудничество</h2>
        <div class="contact-form-rule" aria-hidden="true"></div>
        <a class="contact-form-brand" href="index.html" aria-label="Проспект-В — на главную">ПРОСПЕКТ-В</a>
        <div class="contact-form-photos" aria-label="Фотографии реставрационных работ">
          <div class="contact-form-photo contact-form-photo-stairs" role="img" aria-label="Реставрация исторической винтовой лестницы"></div>
          <div class="contact-form-photo contact-form-photo-detail" role="img" aria-label="Реставрация архитектурной лепнины"></div>
        </div>
        <div class="contact-form-fields">
          <label class="contact-field"><input name="ФИО" type="text" autocomplete="name" placeholder="ФИО" required aria-label="ФИО"></label>
          <label class="contact-field contact-field-phone"><span class="contact-phone-prefix" aria-hidden="true">🇷🇺&nbsp;⌄&nbsp;&nbsp;+7</span><input name="Телефон" type="tel" autocomplete="tel" inputmode="tel" placeholder="Телефон" required aria-label="Телефон"></label>
          <label class="contact-field"><input name="Эл. почта" type="email" autocomplete="email" placeholder="Эл. почта" required aria-label="Электронная почта"></label>
          <label class="contact-field"><textarea name="Сообщение" rows="1" placeholder="Введите сообщение" required aria-label="Сообщение"></textarea></label>
          <label class="contact-file"><input name="Файл" type="file"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.4 11.6-8.9 8.9a6 6 0 0 1-8.5-8.5l9.6-9.6a4 4 0 0 1 5.7 5.7l-9.6 9.6a2 2 0 0 1-2.8-2.8l8.9-8.9"/></svg><span>Прикрепить файл</span></label>
          <label class="contact-consent"><input name="Согласие" type="checkbox" required><span>Я согласен на обработку <strong>персональных данных</strong></span></label>
          <button class="contact-submit" type="submit">ОТПРАВИТЬ <span aria-hidden="true">↗</span></button>
        </div>`;
      root.append(form);
    });
  };
  initContactForm();
  const initRemoveNumbersSection = () => {
    const top = node => Number.parseFloat(node.style.top) || 0;
    document.querySelectorAll('.page-index .adaptive').forEach(root => {
      const nodes = [...root.querySelectorAll(':scope > .node')];
      const heading = homeSectionHeading(root,'В цифрах');
      const next = homeSectionHeading(root,'Реставрационные услуги');
      if (!heading || !next) return;
      const start = top(heading);
      const end = top(next);
      const span = end-start;
      if (span <= 0) return;
      nodes.forEach(node => {
        const y = top(node);
        if (y >= start && y < end) node.remove();
        else if (y >= end) node.style.top = `${y-span}px`;
      });
      root.style.height = `${(Number.parseFloat(root.style.height) || 0)-span}px`;
    });
  };
  initRemoveNumbersSection();
  if (document.fonts?.ready) document.fonts.ready.then(() => requestAnimationFrame(initHomePolish));
  initSectionSubtitles();
  const initHomeSectionSpacing = () => {
    const roots = [...document.querySelectorAll('.page-index .adaptive')];
    const targets = {v1400:120,v1024:90,v768:65,v390:35};
    const projectGaps = {v1400:64,v1024:56,v768:42,v390:34};
    const top = node => Number.parseFloat(node?.style.top) || 0;
    const physicalTop = node => Number.parseFloat(getComputedStyle(node).top) || top(node);
    const height = node => {
      if (getComputedStyle(node).display === 'none') return 0;
      return Number.parseFloat(getComputedStyle(node).height) || 0;
    };
    const isLayoutContent = node => {
      const style = getComputedStyle(node);
      if (style.display === 'none' || style.visibility === 'hidden' || height(node) <= 0 || node.classList.contains('service-legacy')) return false;
      if (node.matches('.frame,.group,.vector')) return node.matches('.project-card,.gallery-stage,.gallery-card,.photo-effect,.service-drum,.russia-map');
      return true;
    };
    const layout = () => {
      const root = roots.find(item => getComputedStyle(item).display !== 'none');
      if (!root) return;
      const version = Object.keys(targets).find(name => root.classList.contains(name));
      const target = targets[version];
      const nodes = [...root.querySelectorAll(':scope > .node')];
      const canonicalTop = new Map(nodes.map(node => [node,top(node)]));
      const drum = root.querySelector(':scope > .service-drum');
      const galleryAnchor = nodes.find(node => node.dataset.name === 'Frame 237');
      const projectHeading = homeSectionHeading(root,'Проекты');
      const projectTitle = nodes.find(node => (node.dataset.name || '').replace(/\s+/g,' ').trim().toLowerCase().startsWith('работы выполнены аттестованными'));
      const firstProjectCard = root.querySelector(':scope > .project-card');
      const vacancyHeading = homeSectionHeading(root,'Вакансии');
      const vacancyButton = nodes.find(node => node.classList.contains('button-text') && node.textContent.trim().toUpperCase() === 'ВСЕ ВАКАНСИИ');
      const newsHeading = homeSectionHeading(root,'Новости');
      const newsButton = nodes.find(node => node.classList.contains('button-text') && node.textContent.replace(/\s+/g,' ').trim().toLowerCase() === 'все новости');
      const newsButtonFrame = newsButton ? nodes.find(node => node.classList.contains('frame') && node.dataset.name === 'button' && Math.abs(canonicalTop.get(node)-canonicalTop.get(newsButton)) < 2) : null;
      const sections = [
        {node:homeSectionHeading(root,'Наша история')},
        {node:homeSectionHeading(root,'Реставрационные услуги') || drum,visible:drum},
        {node:projectHeading,visible:projectTitle || firstProjectCard || projectHeading},
        {node:galleryAnchor || homeSectionHeading(root,'Галерея'),visible:galleryAnchor},
        {node:vacancyHeading,visible:vacancyButton || vacancyHeading},
        {node:homeSectionHeading(root,'Аккредитации')},
        {node:newsHeading,visible:newsButton || newsHeading},
      ].filter(section => section.node);
      const groupMap = new Map();
      sections.forEach((section,index) => {
        const start = canonicalTop.get(section.node);
        const end = index+1 < sections.length ? canonicalTop.get(sections[index+1].node) : Infinity;
        nodes.forEach(node => {
          const y = canonicalTop.get(node);
          if (y >= start-1 && y < end-1) groupMap.set(node,index);
        });
      });
      const serviceIndex = sections.findIndex(section => section.visible === drum);
      const projectIndex = sections.findIndex(section => section.node === projectHeading);
      const galleryIndex = sections.findIndex(section => section.visible === galleryAnchor);
      const newsIndex = sections.findIndex(section => section.node === newsHeading);
      if (drum && serviceIndex >= 0) groupMap.set(drum,serviceIndex);
      if (galleryIndex >= 0) {
        const galleryStage = root.querySelector(':scope > .gallery-stage');
        if (galleryStage) groupMap.set(galleryStage,galleryIndex);
        root.querySelectorAll(':scope > .gallery-card').forEach(card => groupMap.set(card,galleryIndex));
        root.querySelectorAll(':scope > .gallery-control').forEach(control => groupMap.set(control,galleryIndex));
      }
      if (newsIndex >= 0) {
        if (newsButton) groupMap.set(newsButton,newsIndex);
        if (newsButtonFrame) groupMap.set(newsButtonFrame,newsIndex);
      }
      nodes.forEach(node => {
        node.style.marginTop = '';
        const currentTop = Number.parseFloat(getComputedStyle(node).top);
        if (Number.isFinite(currentTop)) node.style.setProperty('top',`${currentTop}px`,'important');
      });
      if (galleryIndex >= 0) {
        const stage = root.querySelector(':scope > .gallery-stage');
        const cards = [...root.querySelectorAll(':scope > .gallery-card')];
        const active = cards.find(card => card.dataset.active === 'true') || cards[Math.floor(cards.length/2)];
        if (stage && active) {
          const delta = physicalTop(stage)+(height(stage)-height(active))/2-physicalTop(active);
          if (Math.abs(delta) > .01) {
            cards.forEach(card => card.style.setProperty('top',`${top(card)+delta}px`,'important'));
            root._gallerySlots?.forEach(slot => { slot.top = `${(Number.parseFloat(slot.top) || 0)+delta}px`; });
          }
        }
      }
      const shiftSection = (sectionIndex,delta) => {
        nodes.forEach(node => {
          if (groupMap.get(node) >= sectionIndex) node.style.setProperty('top',`${top(node)+delta}px`,'important');
        });
        if (galleryIndex >= sectionIndex) root._gallerySlots?.forEach(slot => {
          slot.top = `${(Number.parseFloat(slot.top) || 0)+delta}px`;
        });
        root.style.height = `${(Number.parseFloat(root.style.height) || 0)+delta}px`;
      };
      if (projectTitle && firstProjectCard) {
        const headerBottom = physicalTop(projectTitle)+height(projectTitle);
        const excess = physicalTop(firstProjectCard)-headerBottom-projectGaps[version];
        if (excess > 1) nodes.forEach(node => {
          if (groupMap.get(node) === projectIndex && canonicalTop.get(node) >= canonicalTop.get(firstProjectCard)-1) node.style.setProperty('top',`${top(node)-excess}px`,'important');
        });
      }
      sections.slice(0,-1).forEach((section,index) => {
        const next = sections[index+1];
        const sectionNodes = nodes.filter(node => groupMap.get(node) === index && isLayoutContent(node));
        const bottom = Math.max(physicalTop(section.node)+height(section.node),...sectionNodes.map(node => physicalTop(node)+height(node)));
        const nextStart = next.visible ? physicalTop(next.visible) : physicalTop(next.node);
        const delta = bottom+target-nextStart;
        if (Math.abs(delta) > .01) shiftSection(index+1,delta);
      });
      root.dataset.sectionGap = String(target);
    };
    layout();
    if (document.fonts?.ready) document.fonts.ready.then(() => requestAnimationFrame(layout));
    let frame = 0;
    addEventListener('resize',() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(layout);
    },{passive:true});
  };
  initHomeSectionSpacing();
  const initFooterGrid = () => {
    const configs = {
      v1400:{frame:'Frame 73',navX:380,navY:64,navStep:34,navWidth:107,contactX:711,contactY:65,emailY:90,addressY:145,phoneY:240},
      v1024:{frame:'Frame 1000002558',navX:395,navY:30,navStep:34,navWidth:107,contactX:522,contactY:30,emailY:55,addressY:110,phoneY:215,map:{left:610,top:290,width:330,height:188.6}},
      v768:{frame:'Frame 1000002587',navX:396,navY:27,navStep:34,navWidth:107,contactX:20,contactY:250,emailY:275,addressY:330,phoneY:440},
      v390:{frame:'Frame 1000002605',navX:274,navY:307,navStep:32,navWidth:96,contactX:20,contactY:307,emailY:330,addressY:382,phoneY:477,map:{left:20,top:535,width:350,height:140}},
    };
    const top = node => Number.parseFloat(node.style.top) || 0;
    document.querySelectorAll('.adaptive').forEach(root => {
      const version = Object.keys(configs).find(name => root.classList.contains(name));
      if (!version) return;
      const config = configs[version];
      const footer = [...root.querySelectorAll(':scope > .node')].find(node => node.dataset.name === config.frame && /24,24,24|24, 24, 24/.test(node.style.backgroundColor));
      if (!footer) return;
      const footerTop = top(footer);
      const footerBottom = footerTop+(Number.parseFloat(footer.style.height) || 0);
      const nodes = [...root.querySelectorAll(':scope > .node')].filter(node => top(node) >= footerTop-2 && top(node) <= footerBottom+30);
      const byName = name => nodes.find(node => node.dataset.name === name);
      const place = (node,{left,top:y,width,height,textAlign}) => {
        if (!node) return;
        if (left !== undefined) node.style.setProperty('left',`${left}px`,'important');
        if (y !== undefined) node.style.setProperty('top',`${footerTop+y}px`,'important');
        if (width !== undefined) node.style.setProperty('width',`${width}px`,'important');
        if (height !== undefined) node.style.setProperty('height',typeof height === 'number' ? `${height}px` : height,'important');
        if (textAlign) node.style.setProperty('text-align',textAlign,'important');
      };
      ['Главная','Проекты','Команда','Вакансии','ОФИСЫ'].forEach((name,index) => {
        place(byName(name),{left:config.navX,top:config.navY+index*config.navStep,width:config.navWidth,textAlign:version === 'v390' ? 'right' : 'left'});
      });
      place(byName('Контакты'),{left:config.contactX,top:config.contactY,width:240});
      const email = nodes.find(node => node.classList.contains('contact-text') && (node.dataset.name || '').startsWith('Эл. почта'));
      const address = nodes.find(node => node.classList.contains('contact-text') && (node.dataset.name || '').startsWith('Главный офис'));
      const phone = nodes.find(node => node.classList.contains('contact-text') && (node.dataset.name || '').startsWith('Телефон'));
      place(email,{left:config.contactX,top:config.emailY,width:240,height:'auto'});
      place(address,{left:config.contactX,top:config.addressY,width:240,height:'auto'});
      place(phone,{left:config.contactX,top:config.phoneY,width:240,height:'auto'});
      if (config.map) place(root.querySelector(':scope > .russia-map'),{...config.map});
      if (version !== 'v390') return;
      place(byName('Name input background'),{left:40,top:131,width:310,height:1});
      place(byName('Phone input background'),{left:40,top:162,width:310,height:1});
      place(byName('Rectangle 2085655880'),{left:20,top:695,width:350,height:1});
      ['Политика конфиденциальности','Условия использования','Политика cookie'].forEach((name,index) => {
        place(byName(name),{left:20,top:711+index*18,width:350,textAlign:'left'});
      });
      const copyright = nodes.find(node => (node.dataset.name || '').startsWith('© 2009'));
      place(copyright,{left:20,top:775,width:350,textAlign:'center'});
      place(byName('Создано Суховецкой Валерией'),{left:20,top:797,width:350,textAlign:'center'});
    });
  };
  initFooterGrid();
  if (document.fonts?.ready) document.fonts.ready.then(() => requestAnimationFrame(initFooterGrid));
  initSectionReveals();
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
  const applyGeistMonoLight = () => {
    document.querySelectorAll('*').forEach(element => {
      const style = getComputedStyle(element);
      if (style.fontFamily.includes('Geist Mono') && style.fontWeight === '400') element.style.fontWeight = '300';
    });
  };
  applyGeistMonoLight();
  requestAnimationFrame(initHomePolish);
})();
