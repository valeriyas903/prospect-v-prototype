(() => {
  const toggle = document.querySelector('.menu-toggle');
  if (toggle && toggle.querySelectorAll('span').length !== 4) {
    toggle.innerHTML = '<span></span><span></span><span></span><span></span>';
  }
  const menu = document.querySelector('.mobile-menu');
  if (menu && !menu.querySelector('.mobile-menu-contact')) {
    const contact = document.createElement('button');
    contact.type = 'button';
    contact.className = 'mobile-menu-contact button-text';
    contact.dataset.name = 'ОБСУДИТЬ ПРОЕКТ';
    contact.textContent = 'Обсудить проект';
    menu.append(contact);
  }
  const closeMenu = () => {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Открыть меню');
    menu.classList.remove('is-open');
    document.body.classList.remove('mobile-menu-open');
  };
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      menu.classList.toggle('is-open', open);
      document.body.classList.toggle('mobile-menu-open', open);
    });
    menu.querySelectorAll('a,.mobile-menu-contact').forEach(link => link.addEventListener('click', closeMenu));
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
    const images = [
      {src:'gallery-architecture-1.webp',position:'50% 45%',alt:'Арка с классическими скульптурами'},
      {src:'gallery-architecture-2.webp',position:'35% 50%',alt:'Скульптуры на историческом фасаде'},
      {src:'gallery-architecture-3.webp',position:'50% 50%',alt:'Деталь реставрации архитектурного орнамента'},
      {src:'gallery-architecture-4.webp',position:'50% 50%',alt:'Винтовая лестница с кованым ограждением'},
      {src:'gallery-architecture-5.webp',position:'50% 50%',alt:'Дворцовый интерьер с арочными дверями'},
      {src:'gallery-architecture-6.webp',position:'50% 50%',alt:'Парадная лестница исторического здания'},
      {src:'gallery-architecture-7.webp',position:'50% 50%',alt:'Историческое окно с декоративной решёткой'},
      {src:'gallery-architecture-8.webp',position:'50% 50%',alt:'Свет в интерьере собора'},
      {src:'gallery-architecture-9.webp',position:'50% 50%',alt:'Входная группа отреставрированного фасада'},
      {src:'gallery-architecture-10.webp',position:'50% 50%',alt:'Расписной потолок с лепным декором'},
      {src:'gallery-architecture-11.webp',position:'50% 50%',alt:'Ручная реставрация архитектурной детали'},
      {src:'gallery-architecture-12.webp',position:'50% 50%',alt:'Купол исторической галереи'},
      {src:'gallery-architecture-13.webp',position:'50% 50%',alt:'Колонны и арки исторического фасада'},
    ];
    document.querySelectorAll('.page-index .adaptive.v1400,.page-index .adaptive.v1024').forEach(root => {
      const stage = root.querySelector('.frame[data-name="Frame 58"]');
      if (!stage) return;
      const group = root.querySelector('.group[data-name="Group 28"]');
      if (group) {
        const left = Number.parseFloat(group.style.left);
        const top = Number.parseFloat(group.style.top);
        const right = left + Number.parseFloat(group.style.width);
        const bottom = top + Number.parseFloat(group.style.height);
        root.querySelectorAll(':scope > .node').forEach(el => {
          const x = Number.parseFloat(el.style.left);
          const y = Number.parseFloat(el.style.top);
          if (x >= left-1 && y >= top-1 && x+Number.parseFloat(el.style.width) <= right+1 && y+Number.parseFloat(el.style.height) <= bottom+1 && getComputedStyle(el).backgroundImage !== 'none') el.remove();
        });
        group.remove();
      }
      const cards = images.map((image,index) => {
        const el = document.createElement('div');
        el.className = 'node rectangle photo-effect gallery-card';
        el.dataset.name = `Фотография галереи ${index+1}`;
        el.style.backgroundSize = 'cover';
        el.style.backgroundRepeat = 'no-repeat';
        root.append(el);
        return el;
      });
      const previous = root.querySelector('.frame[data-name="Frame 248"]');
      const next = root.querySelector('.frame[data-name="Frame 247"]');
      const decorative = new Set([previous,next,...root.querySelectorAll('[data-name="bi:arrow-right-square"],[data-name="Frame 210"],[data-name="bytesize:arrow-right"]')].filter(Boolean));
      root.querySelectorAll('.vector[data-name="Vector 3"]').forEach(vector => {
        const x = Number.parseFloat(vector.style.left);
        const y = Number.parseFloat(vector.style.top);
        if ([previous,next].filter(Boolean).some(control => Math.abs(x-Number.parseFloat(control.style.left)) < 20 && Math.abs(y-Number.parseFloat(control.style.top)) < 20)) decorative.add(vector);
      });
      decorative.forEach(el => el.remove());
      stage.style.setProperty('background','transparent','important');

      const version = root.classList.contains('v1400') ? 'v1400' : 'v1024';
      const cardWidth = version === 'v1400' ? 228 : 172;
      const cardHeight = version === 'v1400' ? 330 : 250;
      const radius = version === 'v1400' ? 560 : 390;
      const dragDistance = version === 'v1400' ? 260 : 205;
      const stageLeft = Number.parseFloat(stage.style.left);
      const stageWidth = Number.parseFloat(stage.style.width);
      const stageHeight = Number.parseFloat(stage.style.height);
      let current = 0;
      let target = 0;
      let startRotation = 0;
      let startX = 0;
      let lastX = 0;
      let lastTime = 0;
      let velocity = 0;
      let lean = 0;
      let blur = 0;
      let dragging = false;
      let pointerMoved = false;
      let spinning = false;
      let frame = 0;
      const spinSpeed = .00012;

      stage.classList.add('gallery-stage');
      stage.setAttribute('role','region');
      stage.setAttribute('aria-roledescription','карусель');
      stage.tabIndex = 0;
      const live = document.createElement('span');
      live.className = 'gallery-live';
      live.setAttribute('aria-live','polite');
      stage.append(live);
      const updateSpinState = () => {
        stage.classList.toggle('is-spinning',spinning);
        stage.dataset.spinning = String(spinning);
        stage.setAttribute('aria-label',`Галерея проектов. Нажмите, чтобы ${spinning ? 'остановить' : 'запустить'} вращение. Перетаскивайте фотографии мышью или используйте клавиши со стрелками.`);
      };
      updateSpinState();

      cards.forEach((el,index) => {
        const image = images[index];
        el.classList.add('gallery-card');
        el.setAttribute('role','img');
        el.setAttribute('aria-label',image.alt);
        el.dataset.galleryIndex = index;
        el.style.setProperty('--photo-image',`url('assets/${image.src}')`);
        const photo = document.createElement('img');
        photo.className = 'gallery-card-image';
        photo.src = `assets/${image.src}`;
        photo.alt = '';
        photo.draggable = false;
        photo.decoding = 'async';
        photo.style.objectPosition = image.position;
        el.append(photo);
        el.style.left = `${stageLeft+stageWidth/2-cardWidth/2}px`;
        el.style.width = `${cardWidth}px`;
        el.style.height = `${cardHeight}px`;
      });

      const activeIndex = () => ((Math.round(current)%cards.length)+cards.length)%cards.length;
      const announce = () => {
        const index = activeIndex();
        stage.dataset.activeIndex = String(index);
        live.textContent = `Фотография ${index+1} из ${cards.length}: ${images[index].alt}`;
      };
      const render = () => {
        const baseTop = Number.parseFloat(stage.style.top)+(Number.parseFloat(stage.style.height)-cardHeight)/2;
        const active = activeIndex();
        stage.dataset.activeIndex = String(active);
        const angleStep = 360/cards.length;
        cards.forEach((el,index) => {
          const angle = ((((index-current)*angleStep)+180)%360+360)%360-180;
          const radians = angle*Math.PI/180;
          const cosine = Math.cos(radians);
          const frontness = (cosine+1)/2;
          const translateX = Math.sin(radians)*radius;
          const translateZ = (cosine-1)*radius*.9;
          const facingAngle = angle > 90 ? angle-180 : angle < -90 ? angle+180 : angle;
          const rotateY = facingAngle;
          const rotateZ = reducedMotion ? 0 : -lean*(.45+.55*frontness);
          const cardBlur = reducedMotion ? 0 : blur*(.45+.55*(1-frontness))+(1-frontness)*.55;
          const opacity = .38+.62*frontness;
          el.style.top = `${baseTop}px`;
          el.style.transform = `perspective(1100px) translate3d(${translateX}px,0,${translateZ}px) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`;
          el.querySelector('.gallery-card-image').style.filter = `blur(${cardBlur}px) sepia(.48) saturate(.68) contrast(.94) brightness(1.04)`;
          el.style.opacity = String(opacity);
          el.style.visibility = 'visible';
          el.style.zIndex = String(Math.round(frontness*100));
          el.dataset.angle = angle.toFixed(2);
          el.setAttribute('aria-hidden',String(opacity === 0 || index !== active));
          if (index === active) el.dataset.active = 'true';
          else delete el.dataset.active;
        });
      };
      const settle = () => {
        cancelAnimationFrame(frame);
        if (reducedMotion) {
          current = target;
          lean = 0;
          blur = 0;
          render();
          announce();
          return;
        }
        const tick = () => {
          const delta = target-current;
          current += delta*.14;
          lean *= .82;
          blur *= .76;
          render();
          if (Math.abs(delta) > .001 || Math.abs(lean) > .05 || blur > .05) frame = requestAnimationFrame(tick);
          else {
            current = target;
            lean = 0;
            blur = 0;
            render();
            announce();
          }
        };
        frame = requestAnimationFrame(tick);
      };
      const startSpin = () => {
        cancelAnimationFrame(frame);
        if (reducedMotion) {
          target = Math.round(current)+1;
          settle();
          return;
        }
        spinning = true;
        lean = 0;
        blur = 0;
        updateSpinState();
        let previousTime = performance.now();
        const tick = now => {
          if (!spinning) return;
          const elapsed = Math.min(50,Math.max(0,now-previousTime));
          previousTime = now;
          current += elapsed*spinSpeed;
          target = current;
          render();
          frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      };
      const toggleSpin = () => {
        cancelAnimationFrame(frame);
        if (spinning) {
          spinning = false;
          updateSpinState();
          target = Math.round(current);
          settle();
        } else startSpin();
      };
      root.addEventListener('pointerdown',event => {
        if ((event.pointerType === 'mouse' && event.button !== 0) || !event.target.closest('.gallery-card,.gallery-stage')) return;
        cancelAnimationFrame(frame);
        dragging = true;
        pointerMoved = false;
        startX = lastX = event.clientX;
        lastTime = event.timeStamp;
        startRotation = current;
        velocity = 0;
        stage.classList.add('is-dragging');
        stage.focus({preventScroll:true});
        stage.setPointerCapture(event.pointerId);
        event.preventDefault();
      });
      root.addEventListener('pointermove',event => {
        if (!dragging) return;
        if (Math.abs(event.clientX-startX) > 5 && !pointerMoved) {
          pointerMoved = true;
          if (spinning) {
            spinning = false;
            updateSpinState();
          }
        }
        const deltaTime = Math.max(8,event.timeStamp-lastTime);
        const instantVelocity = (event.clientX-lastX)/deltaTime;
        velocity = velocity*.65+instantVelocity*.35;
        current = startRotation-(event.clientX-startX)/dragDistance;
        target = current;
        lean = reducedMotion ? 0 : Math.max(-14,Math.min(14,velocity*14));
        blur = reducedMotion ? 0 : Math.min(5,Math.abs(velocity)*3.2);
        lastX = event.clientX;
        lastTime = event.timeStamp;
        render();
        event.preventDefault();
      });
      const endDrag = (event,cancelled = false) => {
        if (!dragging) return;
        dragging = false;
        stage.classList.remove('is-dragging');
        if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
        if (!pointerMoved && !cancelled) {
          target = current;
          toggleSpin();
          return;
        }
        if (spinning) {
          spinning = false;
          updateSpinState();
        }
        target = Math.round(current-(reducedMotion ? 0 : velocity*.55));
        settle();
      };
      root.addEventListener('pointerup',event => endDrag(event));
      root.addEventListener('pointercancel',event => endDrag(event,true));
      stage.addEventListener('keydown',event => {
        if (event.key === ' ' || event.key === 'Enter') {
          event.preventDefault();
          toggleSpin();
          return;
        }
        if (!['ArrowLeft','ArrowRight','Home'].includes(event.key)) return;
        event.preventDefault();
        cancelAnimationFrame(frame);
        if (spinning) {
          spinning = false;
          updateSpinState();
        }
        target = event.key === 'Home' ? 0 : Math.round(target)+(event.key === 'ArrowRight' ? 1 : -1);
        settle();
      });
      render();
      announce();
      root.dataset.galleryReady = 'true';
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
    if (innerWidth < 900 || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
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
          const isDynamicBlock = node.matches('.gallery-stage,.gallery-card,.service-drum');
          return top >= start && top < end && !isStaticZoomPhoto && !isDynamicBlock;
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
        if (node.classList.contains('group') || node.classList.contains('gallery-card')) return;
        const x = left(node);
        const w = width(node);
        if (w <= 0 || (Math.abs(x) < .5 && Math.abs(w-config.width) < 1)) return;
        let nextX = scaleX(x);
        let nextW = w*scale;
        if (node.classList.contains('text') || node.classList.contains('news-square')) {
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
        spread(sectionNodes,contentLeft,contentRight,config);
        if (name === 'Новости') {
          root.querySelectorAll('.news-square:not(.node)').forEach(square => { square.style.right = `${config.padding}px`; });
        }
      });
    });
  };
  const initVacancyGrid = () => {
    const configs = {
      v1400:{rootWidth:1400,start:52,height:340,padding:24,titleX:24,titleW:400,reqX:460,reqW:480,metaX:976,metaW:400,titleSize:30,titleLine:35,monoSize:16,monoLine:20,metaOffset:0},
      v1024:{rootWidth:1024,start:48,height:300,padding:20,titleX:22,titleW:470,reqX:532,reqW:470,metaX:22,metaW:470,titleSize:23,titleLine:27,monoSize:13,monoLine:17,metaOffset:84},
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
  initVacancyGrid();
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
      if (photo) photo.classList.add('news-photo');
      if (photo && version !== 'v390') place(photo,config.padding,columnWidth);
      dividers.forEach(node => {
        place(node,listLeft,listWidth);
        node.style.setProperty('height','1px','important');
        node.style.setProperty('background-color','#dedede','important');
        node.style.setProperty('transform','none','important');
      });
      const rowFrames = newsNodes.filter(node => node.classList.contains('frame') && /^Frame (60|61|62|63|64|65|66)$/.test(node.dataset.name || '')).sort((a,b) => top(a)-top(b));
      rowFrames.forEach(node => {
        place(node,listLeft,listWidth);
        node.style.setProperty('border-color','#dedede','important');
        node.style.setProperty('transform','none','important');
        node.dataset.newsRow = 'true';
      });
      newsNodes.filter(node => node.classList.contains('frame') && !node.dataset.newsRow).forEach(node => {
        node.style.setProperty('pointer-events','none','important');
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
        node.style.setProperty('height','20px','important');
        node.style.setProperty('text-align',version === 'v390' ? 'right' : 'left','important');
        const title = titles[index];
        if (!title) return;
        const titleLeft = stacked ? listLeft+inner : listLeft+config.dateColumn;
        const titleWidth = stacked ? listWidth-inner*2 : listWidth-config.dateColumn;
        place(title,titleLeft,titleWidth);
        title.dataset.newsRole = 'title';
        const titleSize = {v1400:18,v1024:18,v768:16,v390:14}[version];
        const titleLine = {v1400:22,v1024:22,v768:20,v390:17}[version];
        title.style.setProperty('font-size',`${titleSize}px`,'important');
        title.style.setProperty('line-height',`${titleLine}px`,'important');
        title.querySelectorAll('span').forEach(span => {
          span.style.setProperty('font-size',`${titleSize}px`,'important');
          span.style.setProperty('line-height',`${titleLine}px`,'important');
        });
        title.style.setProperty('display','-webkit-box','important');
        title.style.setProperty('-webkit-box-orient','vertical','important');
        title.style.setProperty('-webkit-line-clamp','2','important');
        title.style.setProperty('overflow','hidden','important');
        title.style.setProperty('text-overflow','ellipsis','important');
        title.style.setProperty('white-space','normal','important');
        title.querySelectorAll('span').forEach(span => span.style.setProperty('white-space','normal','important'));
      });
      const cssHeight = node => Number.parseFloat(getComputedStyle(node).height) || 0;
      const photoHeight = photo && version !== 'v390' ? cssHeight(photo) : 0;
      const rowHeight = photoHeight ? photoHeight/(dividers.length-1) : {v1400:84,v1024:84,v768:100,v390:90}[version];
      const rowGap = stacked ? 8 : 0;
      const titleLineHeight = Math.max(0,...titles.map(node => Number.parseFloat(getComputedStyle(node).lineHeight) || 0));
      const titleSlot = titleLineHeight*2;
      const maxDateHeight = Math.max(0,...dates.map(cssHeight));
      const stackedContentHeight = titleSlot+rowGap+maxDateHeight;
      const alignmentReference = rowFrames[0] || firstDivider;
      const alignmentDelta = photoHeight ? top(photo)-top(alignmentReference) : 0;
      const firstTop = top(firstDivider)+alignmentDelta;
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
        title.style.setProperty('height',`${titleSlot}px`,'important');
        title.style.setProperty('top',`${stacked ? rowTop+(rowHeight-stackedContentHeight)/2 : rowTop+(rowHeight-titleSlot)/2}px`,'important');
        const date = dates[index];
        if (date) {
          const dateTop = stacked
            ? rowTop+(rowHeight-stackedContentHeight)/2+titleSlot+rowGap
            : rowTop+(rowHeight-cssHeight(date))/2;
          date.style.setProperty('top',`${dateTop}px`,'important');
        }
      });
      const newsDelta = newLastTop-oldLastTop;
      if (Math.abs(newsDelta) > .5) {
        nodes.forEach(node => {
          if (top(node) > oldLastTop+1) node.style.top = `${top(node)+newsDelta}px`;
        });
        root.style.height = `${Number.parseFloat(root.style.height)+newsDelta}px`;
      }
      let newsButton = nodes.find(node => node.classList.contains('button-text') && normalize(node.textContent).toLowerCase() === 'все новости');
      if (!newsButton && version === 'v390') {
        newsButton = document.createElement('div');
        newsButton.className = 'node text button-text';
        newsButton.dataset.name = 'Все новости';
        newsButton.textContent = 'Все новости';
        root.append(newsButton);
      }
      if (newsButton) {
        newsButton.style.setProperty('top',`${top(firstDivider)-24-cssHeight(newsButton)}px`,'important');
        if (version === 'v390') {
          newsButton.style.setProperty('left','auto','important');
          newsButton.style.setProperty('right','20px','important');
        }
      }
    });
  };
  initHomePolish();
  const initAccreditationTypography = () => {
    const top = node => Number.parseFloat(node?.style.top) || 0;
    const pairs = [
      {title:'Лицензия Министерства',description:'«Бессрочная лицензия',frame:'Frame 54'},
      {title:'Свидетельства о',description:'«Допуск к',frame:'Frame 55'},
    ];
    document.querySelectorAll('.page-index .adaptive').forEach(root => {
      const start = homeSectionHeading(root,'Аккредитации');
      const end = homeSectionHeading(root,'Новости');
      if (!start || !end) return;
      const nodes = [...root.querySelectorAll(':scope > .node')].filter(node => top(node) >= top(start)-1 && top(node) < top(end)-1);
      const compact = root.classList.contains('v1024');
      const titleSize = compact ? 24 : 28;
      const titleLine = compact ? 29 : 34;
      const cards = [];
      pairs.forEach((pair,pairIndex) => {
        const title = nodes.find(node => node.classList.contains('text') && (node.dataset.name || '').startsWith(pair.title));
        const description = nodes.find(node => node.classList.contains('text') && (node.dataset.name || '').startsWith(pair.description));
        const frame = nodes.find(node => node.classList.contains('frame') && node.dataset.name === pair.frame);
        if (!title || !description || !frame) return;
        if (compact) {
          const frameLeft = 22+pairIndex*(479+22);
          frame.style.setProperty('left',`${frameLeft}px`,'important');
          frame.style.setProperty('width','479px','important');
          [title,description].forEach(node => {
            node.style.setProperty('left',`${frameLeft+16}px`,'important');
            node.style.setProperty('width','447px','important');
          });
          title.style.setProperty('top',`${top(frame)+16}px`,'important');
        }
        title.dataset.accreditationTitle = 'true';
        title.style.setProperty('font-family','Merriweather','important');
        title.style.setProperty('font-size',`${titleSize}px`,'important');
        title.style.setProperty('font-weight','400','important');
        title.style.setProperty('line-height',`${titleLine}px`,'important');
        title.style.setProperty('letter-spacing',`${-.03*titleSize}px`,'important');
        title.style.setProperty('height',compact ? '87px' : 'auto','important');
        title.style.setProperty('text-wrap','balance','important');
        if (root.classList.contains('v390') && pair.frame === 'Frame 55' && !title.textContent.includes('\u00ad')) {
          title.innerHTML = title.innerHTML.replace('саморегулируемых','само&shy;регулируемых');
          title.style.setProperty('hyphens','manual','important');
        }
        title.querySelectorAll('span').forEach(span => {
          span.style.setProperty('font-family','Merriweather','important');
          span.style.setProperty('font-size',`${titleSize}px`,'important');
          span.style.setProperty('font-weight','400','important');
          span.style.setProperty('line-height',`${titleLine}px`,'important');
        });
        if (compact) {
          [description,...description.querySelectorAll('span')].forEach(node => {
            node.style.setProperty('font-size','16px','important');
            node.style.setProperty('line-height','24px','important');
          });
          description.style.setProperty('height','auto','important');
        }
        const descriptionTop = top(title)+(compact ? 87 : title.getBoundingClientRect().height)+12;
        description.style.setProperty('top',`${descriptionTop}px`,'important');
        const requiredHeight = descriptionTop+description.getBoundingClientRect().height-top(frame)+(compact ? 16 : 20);
        frame.style.setProperty('height',`${requiredHeight}px`,'important');
        cards.push({frame,title,description});
      });
      if (cards.length !== pairs.length) return;
      const equalHeight = Math.max(...cards.map(card => card.frame.getBoundingClientRect().height));
      const equalWidth = Math.min(...cards.map(card => card.frame.getBoundingClientRect().width));
      cards.forEach(card => {
        card.frame.style.setProperty('height',`${equalHeight}px`,'important');
        card.frame.style.setProperty('width',`${equalWidth}px`,'important');
      });
      if (root.classList.contains('v390')) {
        const [first,second] = cards;
        const delta = top(first.frame)+equalHeight+20-top(second.frame);
        if (Math.abs(delta) > .01) {
          [second.frame,second.title,second.description].forEach(node => {
            node.style.setProperty('top',`${top(node)+delta}px`,'important');
          });
        }
      }
    });
  };
  initAccreditationTypography();
  if (document.fonts?.ready) document.fonts.ready.then(() => requestAnimationFrame(initAccreditationTypography));
  const initNewsPageLinks = () => {
    const open = () => { window.location.href = 'news.html'; };
    document.querySelectorAll('.page-index .button-text').forEach(button => {
      if (button.textContent.replace(/\s+/g,' ').trim().toLowerCase() !== 'все новости') return;
      button.setAttribute('role','link');
      button.setAttribute('tabindex','0');
      button.style.cursor = 'pointer';
      button.addEventListener('click',open);
      button.addEventListener('keydown',event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        open();
      });
    });
    document.querySelectorAll('.page-index .v390').forEach(root => {
      root.querySelectorAll('[data-news-row="true"]').forEach((row,index) => {
        const title = root.querySelectorAll('[data-news-role="title"]')[index];
        row.setAttribute('role','link');
        row.setAttribute('tabindex','0');
        row.setAttribute('aria-label',title ? `Открыть новость: ${title.textContent.trim()}` : 'Открыть страницу новостей');
        row.style.cursor = 'pointer';
        row.addEventListener('keydown',event => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          open();
        });
      });
      root.querySelectorAll('[data-news-role="title"],[data-news-role="date"]').forEach(node => { node.style.cursor = 'pointer'; });
      root.addEventListener('click',event => {
        if (event.target.closest('.button-text')) return;
        const card = event.target.closest('[data-news-row="true"],[data-news-role="title"],[data-news-role="date"]');
        if (card && root.contains(card)) open();
      });
    });
  };
  initNewsPageLinks();
  const initProjectsPageLink = () => {
    const open = () => { window.location.href = 'projects.html'; };
    document.querySelectorAll('.page-index .button-text').forEach(button => {
      if (button.textContent.replace(/\s+/g,' ').trim().toUpperCase() !== 'БОЛЬШЕ ПРОЕКТОВ') return;
      button.setAttribute('role','link');
      button.setAttribute('tabindex','0');
      button.setAttribute('aria-label','Больше проектов — перейти на страницу проектов');
      button.style.cursor = 'pointer';
      button.style.setProperty('pointer-events','auto','important');
      button.style.setProperty('z-index','12','important');
      button.addEventListener('click',open);
      button.addEventListener('keydown',event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        open();
      });
    });
  };
  initProjectsPageLink();
  const contactFormMarkup = (withAngel = false) => `
    <h2 class="contact-form-heading">Обсудить сотрудничество</h2>
    <div class="contact-form-rule" aria-hidden="true"></div>
    <div class="contact-form-intro">
      <img class="contact-form-avatar" src="assets/contact-staircase.webp" alt="Скульптура в арочной нише исторической лестницы" width="1800" height="1013" loading="lazy">
      <p class="contact-form-description">Если&nbsp;вам интересна работа в&nbsp;нашей компании или&nbsp;вы хотели&nbsp;бы предложить другое сотрудничество, пожалуйста напишите нам.</p>
    </div>
    ${withAngel ? '<div class="contact-form-middle"><img src="assets/contact-angel.webp" alt="Скульптурная группа с ангелом" width="1800" height="1005" loading="lazy"></div>' : ''}
    <div class="contact-form-fields">
      <label class="contact-field"><input name="ФИО" type="text" autocomplete="name" placeholder="ФИО" required aria-label="ФИО"></label>
      <label class="contact-field"><input name="Телефон" type="tel" autocomplete="tel" inputmode="tel" placeholder="Телефон" required aria-label="Телефон"></label>
      <label class="contact-field"><input name="Эл. почта" type="email" autocomplete="email" placeholder="Эл.&nbsp;почта" required aria-label="Электронная почта"></label>
      <label class="contact-field"><textarea name="Сообщение" rows="1" placeholder="Введите сообщение" required aria-label="Сообщение"></textarea></label>
      <label class="contact-consent"><input name="Согласие" type="checkbox" required><span>Я согласен на&nbsp;обработку <strong>персональных данных</strong></span></label>
      <button class="contact-submit" type="submit"><span class="contact-submit-label">ОТПРАВИТЬ</span><span class="contact-submit-arrow" aria-hidden="true">→</span></button>
    </div>`;
  const initContactForm = () => {
    const configs = {
      v1400:{width:1400,height:500},
      v1024:{width:1024,height:500},
      v768:{width:768,height:650},
      v390:{width:390,height:650},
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
      form.innerHTML = contactFormMarkup(version === 'v1400' || version === 'v1024');
      root.append(form);
    });
  };
  initContactForm();
  const initContactDrawer = () => {
    const layer = document.createElement('div');
    layer.className = 'contact-drawer-layer';
    layer.hidden = true;
    layer.innerHTML = `
      <div class="contact-drawer-backdrop" data-contact-close></div>
      <aside class="contact-drawer" role="dialog" aria-modal="true" aria-labelledby="contact-drawer-title">
        <button class="contact-drawer-close" type="button" aria-label="Закрыть форму" data-contact-close>
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M3 3l16 16M19 3L3 19"/></svg>
        </button>
      </aside>`;
    const drawer = layer.querySelector('.contact-drawer');
    const form = document.createElement('form');
    form.className = 'contact-form contact-drawer-form';
    form.action = 'mailto:info@prospect-w.ru';
    form.method = 'post';
    form.enctype = 'text/plain';
    form.innerHTML = contactFormMarkup();
    form.querySelector('.contact-form-heading').id = 'contact-drawer-title';
    drawer.append(form);
    document.body.append(layer);
    let previousFocus = null;
    let closeTimer = 0;
    const close = () => {
      if (layer.hidden) return;
      layer.classList.remove('is-open');
      document.body.classList.remove('contact-drawer-open');
      clearTimeout(closeTimer);
      closeTimer = setTimeout(() => { layer.hidden = true; },320);
      if (previousFocus?.isConnected) previousFocus.focus({preventScroll:true});
    };
    const open = trigger => {
      clearTimeout(closeTimer);
      previousFocus = trigger;
      layer.hidden = false;
      document.body.classList.add('contact-drawer-open');
      requestAnimationFrame(() => {
        layer.classList.add('is-open');
        layer.querySelector('.contact-drawer-close').focus({preventScroll:true});
      });
    };
    document.querySelectorAll('.button-text[data-name="ОБСУДИТЬ ПРОЕКТ"]').forEach(trigger => {
      trigger.classList.add('contact-drawer-trigger');
      trigger.setAttribute('role','button');
      trigger.setAttribute('tabindex','0');
      trigger.setAttribute('aria-haspopup','dialog');
      trigger.setAttribute('aria-controls','contact-drawer-title');
      trigger.addEventListener('click',event => {
        event.preventDefault();
        open(trigger);
      });
      trigger.addEventListener('keydown',event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        open(trigger);
      });
    });
    layer.querySelectorAll('[data-contact-close]').forEach(control => control.addEventListener('click',close));
    document.addEventListener('keydown',event => {
      if (layer.hidden) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = [...drawer.querySelectorAll('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),a[href]')];
      const first = focusable[0];
      const last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    });
  };
  initContactDrawer();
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
      const accreditationIndex = sections.findIndex(section => section.node?.dataset.name === 'Аккредитации');
      if (accreditationIndex >= 0) {
        nodes.filter(node => ['Frame 54','Frame 55'].includes(node.dataset.name)
          || ['Лицензия Министерства','«Бессрочная лицензия','Свидетельства о','«Допуск к'].some(prefix => (node.dataset.name || '').startsWith(prefix)))
          .forEach(node => groupMap.set(node,accreditationIndex));
      }
      if (galleryIndex >= 0) {
        const galleryStage = root.querySelector(':scope > .gallery-stage');
        if (galleryStage) groupMap.set(galleryStage,galleryIndex);
        root.querySelectorAll(':scope > .gallery-card').forEach(card => groupMap.set(card,galleryIndex));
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
          if (Math.abs(delta) > .01) cards.forEach(card => card.style.setProperty('top',`${top(card)+delta}px`,'important'));
        }
      }
      const shiftSection = (sectionIndex,delta) => {
        nodes.forEach(node => {
          if (groupMap.get(node) >= sectionIndex) node.style.setProperty('top',`${top(node)+delta}px`,'important');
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
      v1400:{frame:'Frame 73',navX:380,navY:64,navStep:34,navWidth:107,contactX:711,contactY:65,emailY:90,addressY:145,phoneY:224,formTop:51,dividerGap:16,map:{left:959,top:51,width:393,height:224.6}},
      v1024:{frame:'Frame 1000002558',navX:395,navY:30,navStep:34,navWidth:107,contactX:522,contactY:30,emailY:55,addressY:110,phoneY:190,formTop:240,dividerGap:54,map:{left:520,top:240,width:330,height:188.6}},
      v768:{frame:'Frame 1000002587',navX:396,navY:27,navStep:34,navWidth:107,contactX:492,contactY:27,emailY:52,addressY:107,phoneY:187,formTop:27,dividerGap:28,map:{left:187.5,top:250,width:393,height:224.6}},
      v390:{frame:'Frame 1000002605',navX:274,navY:320,navStep:32,navWidth:96,contactX:20,contactY:320,emailY:343,addressY:395,phoneY:460,formTop:86,dividerGap:16},
    };
    const top = node => Number.parseFloat(node.style.top) || 0;
    document.querySelectorAll('.adaptive').forEach(root => {
      const version = Object.keys(configs).find(name => root.classList.contains(name));
      if (!version) return;
      const config = configs[version];
      const footerCandidates = [...root.querySelectorAll(':scope > .node')].filter(node => /24,24,24|24, 24, 24/.test(node.style.backgroundColor));
      const footer = footerCandidates.find(node => node.dataset.name === config.frame) || footerCandidates.sort((a,b) => top(a)-top(b)).at(-1);
      if (!footer) return;
      const footerTop = top(footer);
      const footerBottom = footerTop+(Number.parseFloat(footer.style.height) || 0);
      const nodes = [...root.querySelectorAll(':scope > .node')].filter(node => top(node) >= footerTop-2 && top(node) <= footerBottom+30);
      footer.classList.add('site-footer');
      nodes.forEach(node => node.classList.add('footer-content'));
      const byName = name => nodes.find(node => node.dataset.name === name);
      const place = (node,{left,top:y,width,height,textAlign}) => {
        if (!node) return;
        if (left !== undefined) node.style.setProperty('left',`${left}px`,'important');
        if (y !== undefined) node.style.setProperty('top',`${footerTop+y}px`,'important');
        if (width !== undefined) node.style.setProperty('width',`${width}px`,'important');
        if (height !== undefined) node.style.setProperty('height',typeof height === 'number' ? `${height}px` : height,'important');
        if (textAlign) node.style.setProperty('text-align',textAlign,'important');
      };
      const cssHeight = node => Number.parseFloat(getComputedStyle(node).height) || 0;
      const textSize = {v1400:16,v1024:16,v768:14,v390:12}[version];
      const textLine = {v1400:20,v1024:20,v768:18,v390:16}[version];
      const labelSize = {v1400:10,v1024:10,v768:9,v390:9}[version];
      const labelLine = {v1400:12,v1024:12,v768:11,v390:11}[version];
      const setTextMetrics = (node,size,line) => {
        if (!node) return;
        node.style.setProperty('font-size',`${size}px`,'important');
        node.style.setProperty('line-height',`${line}px`,'important');
        node.style.setProperty('letter-spacing','-.03em','important');
      };
      ['Главная','Проекты','Команда','Вакансии','ОФИСЫ'].forEach((name,index) => {
        const node = byName(name);
        place(node,{left:config.navX,top:config.navY+index*config.navStep,width:config.navWidth,height:textLine,textAlign:version === 'v390' ? 'right' : 'left'});
        setTextMetrics(node,textSize,textLine);
      });
      place(byName('Контакты'),{left:config.contactX,top:config.contactY,width:240,height:textLine});
      setTextMetrics(byName('Контакты'),textSize,textLine);
      const email = nodes.find(node => node.classList.contains('contact-text') && (node.dataset.name || '').startsWith('Эл. почта'));
      const address = nodes.find(node => node.classList.contains('contact-text') && (node.dataset.name || '').startsWith('Главный офис'));
      const phone = nodes.find(node => node.classList.contains('contact-text') && (node.dataset.name || '').startsWith('Телефон'));
      place(email,{left:config.contactX,top:config.emailY,width:240,height:'auto'});
      place(address,{left:config.contactX,top:config.addressY,width:240,height:'auto'});
      place(phone,{left:config.contactX,top:config.phoneY,width:240,height:'auto'});
      [email,address,phone].filter(Boolean).forEach(node => {
        [...node.querySelectorAll('span')].forEach((span,index) => setTextMetrics(span,index === 0 ? labelSize : textSize,index === 0 ? labelLine : textLine));
      });
      const contactBottom = config.phoneY+cssHeight(phone);
      place(byName('Frame 71'),{left:config.contactX,top:config.contactY,height:contactBottom-config.contactY});
      place(byName('Frame 70'),{left:config.contactX,top:config.emailY,height:contactBottom-config.emailY});
      const map = root.querySelector(':scope > .russia-map');
      if (config.map) {
        map?.style.removeProperty('display');
        place(map,{...config.map});
      } else if (map) map.style.setProperty('display','none','important');
      const miniPanel = nodes.find(node => ['Frame 220','Frame 1000002604'].includes(node.dataset.name) && /255,255,255|255, 255, 255/.test(node.style.backgroundColor));
      const legacyMiniButton = nodes.find(node => node.classList.contains('button-text') && node.dataset.name === 'Стать партнёром');
      if (miniPanel && legacyMiniButton && !root.querySelector(':scope > .footer-mini-form')) {
        const panelLeft = Number.parseFloat(miniPanel.style.left) || 0;
        const panelTop = top(miniPanel);
        const panelWidth = Number.parseFloat(miniPanel.style.width) || 0;
        const panelHeight = Number.parseFloat(miniPanel.style.height) || 0;
        const legacyBottom = top(legacyMiniButton)+(Number.parseFloat(legacyMiniButton.style.height) || 24);
        nodes.forEach(node => {
          const nodeLeft = Number.parseFloat(node.style.left) || 0;
          const nodeWidth = Number.parseFloat(node.style.width) || 0;
          const insideX = nodeLeft < panelLeft+panelWidth && nodeLeft+nodeWidth > panelLeft;
          if (insideX && top(node) >= panelTop-1 && top(node) <= legacyBottom+1) node.style.setProperty('display','none','important');
        });
        const miniForm = document.createElement('form');
        miniForm.className = `node footer-mini-form footer-mini-form-${version}`;
        miniForm.action = 'mailto:info@prospect-w.ru';
        miniForm.method = 'post';
        miniForm.enctype = 'text/plain';
        miniForm.setAttribute('aria-label','Мини-форма обратной связи');
        miniForm.style.left = `${panelLeft}px`;
        miniForm.style.top = `${panelTop}px`;
        miniForm.style.width = `${panelWidth}px`;
        miniForm.style.height = `${panelHeight}px`;
        miniForm.innerHTML = `
          <label class="footer-mini-field"><input name="ФИО" type="text" autocomplete="name" placeholder="ФИО" required aria-label="ФИО"></label>
          <label class="footer-mini-field"><input name="Телефон" type="tel" autocomplete="tel" inputmode="tel" placeholder="Телефон" required aria-label="Телефон"></label>
          <label class="footer-mini-consent"><input name="Согласие" type="checkbox" required><span>Я согласен на&nbsp;обработку персональных данных</span></label>
          <button class="footer-mini-submit" type="submit"><span>ОТПРАВИТЬ</span><span aria-hidden="true">→</span></button>`;
        root.append(miniForm);
      }
      place(root.querySelector(':scope > .footer-mini-form'),{top:config.formTop});
      const divider = byName('Rectangle 2085655880');
      const mainContent = [root.querySelector(':scope > .russia-map'),root.querySelector(':scope > .footer-mini-form'),phone,byName('ОФИСЫ')].filter(node => node && getComputedStyle(node).display !== 'none');
      if (divider && mainContent.length) {
        const contentBottom = Math.max(...mainContent.map(node => top(node)+cssHeight(node)))-footerTop;
        const dividerY = contentBottom+config.dividerGap;
        const legalSize = version === 'v390' ? 8 : version === 'v768' ? 10 : 12;
        const legalLine = version === 'v390' ? 12 : 14;
        place(divider,{top:dividerY,height:1});
        ['Политика конфиденциальности','Условия использования','Политика cookie'].forEach((name,index) => {
          const node = byName(name);
          place(node,{top:dividerY+17+(version === 'v390' ? index*22 : 0),height:legalLine,...(version === 'v390' ? {left:20,width:350,textAlign:'left'} : {})});
          setTextMetrics(node,legalSize,legalLine);
        });
      }
      if (version !== 'v390') return;
      place(byName('Name input background'),{left:40,top:131,width:310,height:1});
      place(byName('Phone input background'),{left:40,top:162,width:310,height:1});
      const copyright = nodes.find(node => (node.dataset.name || '').startsWith('© 2009'));
      const creator = byName('Создано Суховецкой Валерией');
      place(copyright,{left:20,top:596,width:350,height:12,textAlign:'center'});
      place(creator,{left:20,top:618,width:350,height:12,textAlign:'center'});
      setTextMetrics(copyright,8,12);
      setTextMetrics(creator,8,12);
      const footerDelta = 641-cssHeight(footer);
      if (Math.abs(footerDelta) > .01) {
        footer.style.setProperty('height','641px','important');
        root.style.height = `${(Number.parseFloat(root.style.height) || 0)+footerDelta}px`;
      }
    });
  };
  initFooterGrid();
  if (document.fonts?.ready) document.fonts.ready.then(() => requestAnimationFrame(initFooterGrid));
  const initHistoryVideo = () => {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const entries = [];
    document.querySelectorAll('.page-index :is(.v1400,.v1024)').forEach(root => {
      const frame = root.querySelector(':scope > :is(.n609_2777,.n609_3383)');
      if (!frame) return;
      frame.classList.add('history-video-frame');
      const video = document.createElement('video');
      video.className = 'history-video';
      video.muted = true;
      video.defaultMuted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'none';
      video.poster = 'assets/history-restoration.webp';
      video.dataset.src = 'assets/history-restoration.mp4';
      video.setAttribute('aria-hidden','true');
      frame.append(video);
      entries.push({root,frame,video});
    });
    if (!entries.length) return;
    const visibility = new WeakMap();
    const sync = () => entries.forEach(({root,video,frame}) => {
      const shouldPlay = getComputedStyle(root).display !== 'none' && visibility.get(frame) === true && !reducedMotion.matches && !document.hidden;
      if (shouldPlay) {
        if (!video.src) {
          video.src = video.dataset.src;
          video.load();
        }
        video.play().catch(() => {});
      } else video.pause();
    });
    const observer = new IntersectionObserver(items => {
      items.forEach(item => visibility.set(item.target,item.isIntersecting));
      sync();
    },{rootMargin:'120px 0px',threshold:.12});
    entries.forEach(({frame}) => observer.observe(frame));
    reducedMotion.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    addEventListener('resize',sync,{passive:true});
    sync();
  };
  initHistoryVideo();
  initSectionReveals();
  const fitMobile = () => {
    document.querySelectorAll('.adaptive').forEach(page => {
      const baseWidth = Number.parseFloat(page.dataset.width) || 390;
      const visible = getComputedStyle(page).display !== 'none';
      if (innerWidth < 900 && visible && innerWidth < baseWidth) {
        const scale = innerWidth/baseWidth;
        page.style.transform = `scale(${scale})`;
        page.style.marginBottom = `${page.offsetHeight*(scale-1)}px`;
      } else {
        page.style.transform = '';
        page.style.marginBottom = '';
      }
    });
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

  /* Финальная мобильная сетка применяется после всех legacy-раскладок. */
  const initMobileLayout = () => {
    if (innerWidth >= 900) return;
    const top = node => Number.parseFloat(node?.style.top) || 0;
    const cssHeight = node => Number.parseFloat(getComputedStyle(node).height) || 0;
    const cssWidth = node => Number.parseFloat(getComputedStyle(node).width) || 0;
    const cssLeft = node => Number.parseFloat(getComputedStyle(node).left) || 0;
    const setTop = (node,value) => node?.style.setProperty('top',`${value}px`,'important');
    const setLeft = (node,value) => node?.style.setProperty('left',`${value}px`,'important');
    const setWidth = (node,value) => node?.style.setProperty('width',`${value}px`,'important');
    const normalize = value => (value || '').replace(/\s+/g,' ').trim().toLowerCase();
    document.querySelectorAll('.page-index .adaptive:is(.v390,.v768)').forEach(root => {
      if (getComputedStyle(root).display === 'none' || root.dataset.mobileLayoutApplied === 'true') return;
      root.dataset.mobileLayoutApplied = 'true';
      const mobile = root.classList.contains('v390');
      const rootWidth = mobile ? 390 : 768;
      const padding = mobile ? 20 : 18;
      const contentWidth = rootWidth-padding*2;
      root.querySelectorAll('.is-hover,.card-hover,.is-photo-hover').forEach(node => node.classList.remove('is-hover','card-hover','is-photo-hover'));
      root.querySelectorAll('.section-reveal').forEach(node => {
        node.getAnimations().forEach(animation => animation.cancel());
        node.classList.remove('section-reveal','is-reveal-pending','is-revealed','is-reveal-fade-only');
      });

      const cards = [...root.querySelectorAll(':scope > .project-card')].sort((a,b) => top(a)-top(b));
      if (cards.length) {
        const equalHeight = Math.max(...cards.map(cssHeight));
        const firstTop = top(cards[0]);
        const button = [...root.querySelectorAll(':scope > .button-text')].find(node => normalize(node.textContent) === 'больше проектов');
        const oldButtonTop = button ? top(button) : 0;
        const buttonFrame = button ? [...root.querySelectorAll(':scope > .frame[data-name="Discuss Project"]')].find(node => Math.abs(top(node)-oldButtonTop) < 3) : null;
        cards.forEach((card,index) => {
          const oldTop = top(card);
          const oldLeft = cssLeft(card);
          const oldWidth = cssWidth(card);
          const oldHeight = cssHeight(card);
          const newTop = firstTop+index*(equalHeight+20);
          const delta = newTop-oldTop;
          const members = [...root.querySelectorAll(':scope > .node')].filter(node => node !== card && top(node) >= oldTop-1 && top(node) < oldTop+oldHeight-1);
          members.forEach(node => {
            const relativeLeft = cssLeft(node)-oldLeft;
            setLeft(node,padding+relativeLeft*(contentWidth/oldWidth));
            setWidth(node,cssWidth(node)*(contentWidth/oldWidth));
            node.style.setProperty('right','auto','important');
            setTop(node,top(node)+delta);
          });
          setLeft(card,padding);
          setWidth(card,contentWidth);
          card.style.setProperty('right','auto','important');
          setTop(card,newTop);
          card.style.setProperty('height',`${equalHeight}px`,'important');
          const photo = members.find(node => node.classList.contains('photo-effect'));
          if (photo) {
            if (!mobile) photo.style.setProperty('height',`${equalHeight}px`,'important');
            const photoTop = newTop+equalHeight-cssHeight(photo);
            setTop(photo,photoTop);
            members.filter(node => node.classList.contains('text') && /^\[(?:\d{4}|A-\d+)\]$/.test(node.textContent.trim())).forEach(node => {
              setTop(node,photoTop-10-cssHeight(node));
            });
          }
        });
        if (button) {
          const last = cards.at(-1);
          const buttonTop = top(last)+cssHeight(last)+24;
          setTop(button,buttonTop);
          setLeft(button,(rootWidth-cssWidth(button))/2);
          button.style.setProperty('right','auto','important');
          if (buttonFrame) {
            setTop(buttonFrame,buttonTop);
            setLeft(buttonFrame,(rootWidth-cssWidth(buttonFrame))/2);
          }
          const next = homeSectionHeading(root,'Вакансии');
          if (next) {
            const oldNextTop = top(next);
            const delta = buttonTop+cssHeight(button)+35-oldNextTop;
            if (Math.abs(delta) > .01) {
              [...root.querySelectorAll(':scope > .node')].forEach(node => {
                if (node !== button && node !== buttonFrame && top(node) >= oldNextTop-1) setTop(node,top(node)+delta);
              });
              root.style.height = `${(Number.parseFloat(root.style.height) || 0)+delta}px`;
            }
          }
        }
      }

      const newsHeading = homeSectionHeading(root,'Новости');
      const accreditationFrames = [...root.querySelectorAll(':scope > .frame')].filter(node => ['Frame 54','Frame 55'].includes(node.dataset.name));
      if (newsHeading && accreditationFrames.length) {
        const oldNewsTop = top(newsHeading);
        const accreditationBottom = Math.max(...accreditationFrames.map(node => top(node)+cssHeight(node)));
        const delta = accreditationBottom+35-oldNewsTop;
        if (Math.abs(delta) > .01) {
          [...root.querySelectorAll(':scope > .node')].forEach(node => {
            if (top(node) >= oldNewsTop-1) setTop(node,top(node)+delta);
          });
          root.style.height = `${(Number.parseFloat(root.style.height) || 0)+delta}px`;
        }
      }

      if (newsHeading) {
        const rows = [...root.querySelectorAll(':scope > [data-news-row="true"]')].sort((a,b) => top(a)-top(b));
        const button = [...root.querySelectorAll(':scope > .button-text')].find(node => normalize(node.textContent) === 'все новости');
        const footer = [...root.querySelectorAll(':scope > .frame')].filter(node => /24,24,24|24, 24, 24/.test(getComputedStyle(node).backgroundColor) && top(node) > top(newsHeading)).sort((a,b) => top(a)-top(b))[0];
        if (rows.length && button && footer) {
          const oldButtonTop = top(button);
          const buttonFrame = [...root.querySelectorAll(':scope > .frame[data-name="button"]')].find(node => Math.abs(top(node)-oldButtonTop) < 3);
          const buttonTop = top(rows.at(-1))+cssHeight(rows.at(-1))+24;
          setTop(button,buttonTop);
          setLeft(button,(rootWidth-cssWidth(button))/2);
          button.style.setProperty('right','auto','important');
          if (buttonFrame) {
            setTop(buttonFrame,buttonTop);
            setLeft(buttonFrame,(rootWidth-cssWidth(buttonFrame))/2);
          }
          const oldFooterTop = top(footer);
          const delta = buttonTop+cssHeight(button)+35-oldFooterTop;
          if (Math.abs(delta) > .01) {
            [...root.querySelectorAll(':scope > .node')].forEach(node => {
              if (top(node) >= oldFooterTop-2) setTop(node,top(node)+delta);
            });
            root.style.height = `${(Number.parseFloat(root.style.height) || 0)+delta}px`;
          }
        }
        root.querySelectorAll(':scope > .frame[data-name="button"]').forEach(node => {
          if (cssLeft(node) >= rootWidth) node.style.setProperty('display','none','important');
        });
        const footerTop = top(footer);
        [...root.querySelectorAll(':scope > .node')].forEach(node => {
          if (top(node) < footerTop-2) return;
          if (cssLeft(node) >= rootWidth || cssLeft(node)+cssWidth(node) <= 0) node.style.setProperty('display','none','important');
        });
      }
    });
    fitMobile();
  };
  let mobileLayoutFrame = 0;
  addEventListener('resize',() => {
    cancelAnimationFrame(mobileLayoutFrame);
    mobileLayoutFrame = requestAnimationFrame(initMobileLayout);
  },{passive:true});
  const scheduleMobileLayout = () => requestAnimationFrame(() => requestAnimationFrame(initMobileLayout));
  if (document.fonts?.ready) document.fonts.ready.then(scheduleMobileLayout);
  else scheduleMobileLayout();

  /* Ровные двухколоночные данные проектов без наложений подписей и значений. */
  const initProjectCardContentAlignment = () => {
    const cssNumber = (node,property) => Number.parseFloat(getComputedStyle(node)[property]) || 0;
    const set = (node,property,value) => node.style.setProperty(property,`${value}px`,'important');
    const normalize = value => (value || '').replace(/\s+/g,' ').trim();
    document.querySelectorAll('.page-index .adaptive').forEach(root => {
      if (getComputedStyle(root).display === 'none') return;
      const mobile = root.classList.contains('v390');
      const tablet = root.classList.contains('v768');
      root.querySelectorAll(':scope > .project-card').forEach(card => {
        const cardRect = card.getBoundingClientRect();
        const texts = [...root.querySelectorAll(':scope > .text')].filter(node => {
          const rect = node.getBoundingClientRect();
          const x = (rect.left+rect.right)/2;
          const y = (rect.top+rect.bottom)/2;
          return x >= cardRect.left-1 && x <= cardRect.right+1 && y >= cardRect.top-1 && y <= cardRect.bottom+1;
        });
        const labelNames = ['Заказчик:','Адрес:','Работы:'];
        const used = new Set();
        const rows = labelNames.map(name => {
          const label = texts.find(node => normalize(node.dataset.name) === name);
          if (!label) return null;
          const labelTop = cssNumber(label,'top');
          const value = texts.filter(node => {
            if (node === label || used.has(node) || labelNames.includes(normalize(node.dataset.name))) return false;
            if (/^\[(?:\d{4}|A-\d+)\]$/.test(normalize(node.textContent))) return false;
            if (!getComputedStyle(node).fontFamily.includes('Geist Mono')) return false;
            const delta = cssNumber(node,'top')-labelTop;
            return mobile ? delta >= 25 && delta <= 40 : Math.abs(delta) <= 3;
          }).sort((a,b) => {
            const target = mobile ? 31 : 0;
            return Math.abs(cssNumber(a,'top')-labelTop-target)-Math.abs(cssNumber(b,'top')-labelTop-target);
          })[0];
          if (!value) return null;
          used.add(value);
          return {label,value,top:labelTop};
        }).filter(Boolean);
        if (!rows.length) return;

        if (mobile) {
          const contentLeft = Math.min(...rows.map(row => cssNumber(row.label,'left')));
          const contentWidth = cssNumber(card,'width')-(contentLeft-cssNumber(card,'left'))*2;
          let labelTop = rows[0].top;
          rows.forEach(row => {
            [row.label,row.value].forEach(node => {
              set(node,'left',contentLeft);
              set(node,'width',contentWidth);
            });
            set(row.label,'top',labelTop);
            const valueTop = labelTop+31;
            set(row.value,'top',valueTop);
            labelTop = valueTop+cssNumber(row.value,'height')+10;
          });
        } else {
          const labelWidth = tablet ? 76 : 88;
          const columnGap = 16;
          const rowGap = tablet ? 12 : 10;
          const photos = [...root.querySelectorAll(':scope > .photo-effect')].filter(photo => {
            const rect = photo.getBoundingClientRect();
            return rect.top >= cardRect.top-1 && rect.bottom <= cardRect.bottom+1 && rect.left >= cardRect.left-1 && rect.right <= cardRect.right+1;
          });
          const photoRight = Math.max(0,...photos.map(photo => cssNumber(photo,'left')+cssNumber(photo,'width')));
          let valueLeft = tablet ? cssNumber(card,'left')+474.6*(cssNumber(card,'width')/732) : Math.max(...rows.map(row => cssNumber(row.value,'left')));
          valueLeft = Math.max(valueLeft,photoRight+16+labelWidth+columnGap);
          const valueRight = Math.max(...rows.map(row => cssNumber(row.value,'left')+cssNumber(row.value,'width')));
          rows.forEach(row => {
            set(row.label,'left',valueLeft-columnGap-labelWidth);
            set(row.label,'width',labelWidth);
            set(row.value,'left',valueLeft);
            set(row.value,'width',Math.max(80,valueRight-valueLeft));
          });
          let rowTop = rows[0].top;
          rows.forEach(row => {
            set(row.label,'top',rowTop);
            set(row.value,'top',rowTop);
            rowTop += Math.max(cssNumber(row.label,'height'),cssNumber(row.value,'height'))+rowGap;
          });
        }

        const year = texts.find(node => /^\[\d{4}\]$/.test(normalize(node.textContent)));
        const code = texts.find(node => /^\[A-\d+\]$/.test(normalize(node.textContent)));
        if (year && code) {
          const yearRight = cssNumber(year,'left')+cssNumber(year,'width');
          const codeLeft = cssNumber(code,'left');
          const codeRight = codeLeft+cssNumber(code,'width');
          const verticalOverlap = Math.min(cssNumber(year,'top')+cssNumber(year,'height'),cssNumber(code,'top')+cssNumber(code,'height'))-Math.max(cssNumber(year,'top'),cssNumber(code,'top'));
          if (verticalOverlap > 0 && codeLeft < yearRight+16) {
            set(code,'left',yearRight+16);
            set(code,'width',Math.max(40,codeRight-yearRight-16));
          }
        }
      });
    });
  };
  const scheduleProjectCardContentAlignment = () => requestAnimationFrame(() => requestAnimationFrame(initProjectCardContentAlignment));
  if (document.fonts?.ready) document.fonts.ready.then(scheduleProjectCardContentAlignment);
  else scheduleProjectCardContentAlignment();
  addEventListener('resize',scheduleProjectCardContentAlignment,{passive:true});

  /* Scramble для текстовых ссылок и кнопок без рамки, только в активном viewport. */
  const initScrambleViewport = () => {
    const hoverMedia = matchMedia('(hover:hover) and (pointer:fine) and (min-width:900px)');
    const motionMedia = matchMedia('(prefers-reduced-motion:reduce)');
    const alphabet = [...'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯабвгдеёжзийклмнопрстуфхцчшщъыьэюяABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'];
    const states = new WeakMap();
    const excluded = '.menu-toggle,.service-drum,.gallery-stage,.gallery-card,.contact-drawer-close,.site-footer,.footer-content,footer,.page-news-index';
    const targets = [...document.querySelectorAll('a[href],button,.button-text')].filter((node,index,nodes) => {
      if (nodes.indexOf(node) !== index || node.closest(excluded) || !node.textContent.trim()) return false;
      if (document.body.classList.contains('page-news-index') && node.matches('a[href]')) return false;
      const style = getComputedStyle(node);
      return ['Top','Right','Bottom','Left'].every(side => Number.parseFloat(style[`border${side}Width`]) === 0);
    });
    const restore = node => {
      const state = states.get(node);
      if (!state) return;
      cancelAnimationFrame(state.frame);
      state.segments.forEach(segment => { segment.node.nodeValue = segment.original; });
      node.style.minWidth = state.minWidth;
      if (state.width) node.style.setProperty('width',state.width,state.widthPriority);
      else node.style.removeProperty('width');
      node.classList.remove('is-scrambling');
      states.delete(node);
    };
    const start = node => {
      if (!hoverMedia.matches || motionMedia.matches || states.has(node)) return;
      const bounds = node.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > innerHeight || bounds.right < 0 || bounds.left > innerWidth) return;
      const walker = document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
      const segments = [];
      let current;
      while ((current = walker.nextNode())) {
        if (!current.nodeValue.trim()) continue;
        segments.push({node:current,original:current.nodeValue});
      }
      if (!segments.length) return;
      const total = segments.reduce((sum,segment) => sum+[...segment.original].filter(char => /[\p{L}\p{N}]/u.test(char)).length,0);
      if (!total) return;
      const state = {segments,frame:0,minWidth:node.style.minWidth,width:node.style.getPropertyValue('width'),widthPriority:node.style.getPropertyPriority('width')};
      states.set(node,state);
      node.style.minWidth = `${bounds.width}px`;
      node.style.setProperty('width',`${bounds.width}px`,'important');
      node.classList.add('is-scrambling');
      const started = performance.now();
      const duration = Math.min(720,360+total*12);
      let lastFrame = 0;
      const render = now => {
        if (now-lastFrame >= 28) {
          lastFrame = now;
          const progress = Math.min(1,(now-started)/duration);
          const revealed = Math.floor(progress*total);
          let cursor = 0;
          segments.forEach(segment => {
            segment.node.nodeValue = [...segment.original].map(char => {
              if (!/[\p{L}\p{N}]/u.test(char)) return char;
              const index = cursor++;
              return index < revealed ? char : alphabet[Math.floor(Math.random()*alphabet.length)];
            }).join('');
          });
          if (progress === 1) {
            restore(node);
            return;
          }
        }
        state.frame = requestAnimationFrame(render);
      };
      state.frame = requestAnimationFrame(render);
    };
    targets.forEach(node => {
      node.classList.add('scramble-viewport');
      node.dataset.scrambleReady = 'true';
      if (!node.getAttribute('aria-label')) node.setAttribute('aria-label',node.textContent.replace(/\s+/g,' ').trim());
      node.addEventListener('pointerenter',() => start(node));
      node.addEventListener('pointerleave',() => restore(node));
      node.addEventListener('focus',() => start(node));
      node.addEventListener('blur',() => restore(node));
    });
  };
  initScrambleViewport();

})();
