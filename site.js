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
      v768:{left:20,top:2607,width:728,height:622},
      v390:{left:22,top:2698,width:350,height:708},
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
            const opacity = distance === 0 ? 1 : distance === 1 ? .34 : distance === 2 ? .14 : 0;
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
          return top >= start && top < end;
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
  const initHomeSectionSpacing = () => {
    const roots = [...document.querySelectorAll('.page-index .adaptive')];
    const sectionNames = new Set(['Наша история','В цифрах','Реставрационные услуги','Проекты','Галерея','Вакансии','Аккредитации','Новости']);
    const normalize = value => value.replace(/\s+/g,' ').trim();
    const targets = {v1400:140,v1024:120,v768:90,v390:60};
    const states = new Map(roots.map(root => [root,{height:root.style.height,margins:new Map()}]));
    const reset = root => {
      const state = states.get(root);
      state.margins.forEach((margin,node) => { node.style.marginTop = margin; });
      state.margins.clear();
      root.style.height = state.height;
    };
    const layout = () => {
      roots.forEach(reset);
      const root = roots.find(item => getComputedStyle(item).display !== 'none');
      if (!root) return;
      const state = states.get(root);
      const target = targets[Object.keys(targets).find(name => root.classList.contains(name))];
      const nodes = [...root.querySelectorAll(':scope > .node')];
      const rect = node => {
        const r = node.getBoundingClientRect();
        return {top:r.top+scrollY,bottom:r.bottom+scrollY};
      };
      const headings = nodes.filter(node => {
        const style = getComputedStyle(node);
        return node.classList.contains('text') && sectionNames.has(normalize(node.textContent)) && style.fontFamily.includes('Merriweather') && Number.parseFloat(style.fontSize) <= 20;
      }).sort((a,b) => rect(a).top-rect(b).top);
      let totalShift = 0;
      headings.slice(0,-1).forEach((headingNode,index) => {
        const heading = rect(headingNode);
        const next = rect(headings[index+1]);
        const sectionNodes = nodes.filter(node => {
          const r = rect(node);
          return r.top >= heading.top-60 && r.top < next.top-60;
        });
        const bottom = Math.max(heading.bottom,...sectionNodes.map(node => rect(node).bottom));
        const delta = next.top-bottom-target;
        if (Math.abs(delta) < .01) return;
        nodes.filter(node => rect(node).top >= next.top-60).forEach(node => {
          if (!state.margins.has(node)) state.margins.set(node,node.style.marginTop);
          const margin = Number.parseFloat(node.style.marginTop) || 0;
          node.style.marginTop = `${margin-delta}px`;
        });
        totalShift += delta;
      });
      root.style.height = `${Number.parseFloat(state.height)-totalShift}px`;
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
  const initStaticPhotoZoom = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let photos = [];
    let frame = 0;
    const update = () => {
      frame = 0;
      photos.forEach(photo => {
        if (getComputedStyle(photo.closest('.adaptive')).display === 'none') return;
        const rect = photo.getBoundingClientRect();
        const progress = Math.min(1,Math.max(0,(innerHeight-rect.top)/(innerHeight+rect.height)));
        photo.style.setProperty('--static-zoom',(1+progress*.08).toFixed(4));
      });
    };
    const requestUpdate = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };
    const refresh = () => {
      photos.forEach(photo => {
        photo.classList.remove('static-zoom-photo');
        photo.style.removeProperty('--static-zoom');
      });
      photos = [...document.querySelectorAll('.page-index .photo-effect')].filter(photo => !photo.matches('.project-card-photo,.gallery-card,.service-drum-photo,.has-photo-wash'));
      photos.forEach(photo => photo.classList.add('static-zoom-photo'));
      requestUpdate();
    };
    refresh();
    addEventListener('scroll',requestUpdate,{passive:true});
    addEventListener('resize',refresh,{passive:true});
  };
  initStaticPhotoZoom();
})();
