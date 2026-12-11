(() => {
  const vacancies = {
    manager: {
      location: 'Санкт-Петербург / на объекте',
      employment: 'Полная',
      requirements: [
        'Образование в области управления строительством, архитектуры или промышленного и гражданского строительства.',
        'Опыт управления реставрационными или строительными проектами от 3 лет.',
        'Членство в НОСТРОЙ приветствуется.',
        'Отличные организаторские и переговорные навыки.',
        'Умение читать сложные архитектурные и конструктивные чертежи.'
      ]
    },
    leading: {
      location: 'Санкт-Петербург / гибрид',
      employment: 'Полная',
      requirements: [
        'Магистратура по архитектуре или сохранению исторического наследия.',
        'Опыт реставрации или приспособления объектов от 5 лет.',
        'Действующая аттестация Минкультуры России.',
        'Глубокое знание исторических строительных материалов, технологий и методов укрепления конструкций.',
        'Навыки руководства командой и управления проектами.'
      ]
    },
    artist: {
      location: 'Санкт-Петербург / проектная работа',
      employment: 'Полная / по договору',
      requirements: [
        'Образование или профессиональная квалификация в области изобразительного искусства, реставрации или смежной сфере.',
        'Практический опыт реставрации исторических интерьеров от 2 лет.',
        'Аттестация Минкультуры России или соответствие требованиям для её получения.',
        'Глубокое знание исторических пигментов, связующих и техник нанесения.',
        'Внимание к деталям и бережное отношение к исторической подлинности.'
      ]
    }
  };

  const layouts = {
    v1400: {
      desktop: true,
      requirements: { left: 380, width: 620 },
      meta: { left: 1040, width: 310 },
      jobs: [
        { id: 'leading', top: 220, height: 300 },
        { id: 'manager', top: 596, height: 310 },
        { id: 'artist', top: 968, height: 350 }
      ]
    },
    v1024: {
      requirements: { left: 284, width: 430 },
      meta: { left: 752, width: 240 },
      jobs: [
        { id: 'manager', top: 194, height: 300 },
        { id: 'leading', top: 546, height: 310 },
        { id: 'artist', top: 882, height: 340 }
      ]
    },
    v768: {
      requirements: { left: 396, width: 352 },
      meta: { left: 20, width: 250 },
      jobs: [
        { id: 'manager', top: 162, metaTop: 390, height: 250 },
        { id: 'leading', top: 564, metaTop: 790, height: 280 },
        { id: 'artist', top: 964, metaTop: 1224, height: 310 }
      ]
    },
    v390: {
      requirements: { left: 20, width: 350 },
      meta: { left: 20, width: 350 },
      jobs: [
        { id: 'manager', top: 340, metaTop: 205, height: 305, metaHeight: 125 },
        { id: 'leading', top: 885, metaTop: 752, height: 290, metaHeight: 125 },
        { id: 'artist', top: 1464, metaTop: 1293, height: 350, metaHeight: 150 }
      ]
    }
  };

  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const place = (node, left, top, width) => {
    node.style.left = `${left}px`;
    node.style.top = `${top}px`;
    node.style.width = `${width}px`;
  };
  const mask = (root, left, top, width, height) => {
    const node = element('div', 'vacancy-copy-mask');
    node.setAttribute('aria-hidden', 'true');
    place(node, left, top, width);
    node.style.height = `${height}px`;
    root.append(node);
  };
  const requirementsBlock = (vacancy, desktop) => {
    const node = element('div', `vacancy-copy vacancy-copy-requirements${desktop ? ' vacancy-copy-desktop' : ''}`);
    node.append(element('span', 'vacancy-copy-label', 'Требования:'));
    const list = element('ul', 'vacancy-copy-list');
    vacancy.requirements.forEach(requirement => list.append(element('li', '', requirement)));
    node.append(list);
    return node;
  };
  const metaBlock = (vacancy, desktop) => {
    const node = element('div', `vacancy-copy vacancy-copy-meta${desktop ? ' vacancy-copy-desktop' : ''}`);
    const location = element('div', 'vacancy-copy-meta-group');
    location.append(element('span', 'vacancy-copy-label', 'Место работы:'));
    location.append(element('span', 'vacancy-copy-value', vacancy.location));
    const employment = element('div', 'vacancy-copy-meta-group');
    employment.append(element('span', 'vacancy-copy-label', 'Занятость:'));
    employment.append(element('span', 'vacancy-copy-value', vacancy.employment));
    node.append(location, employment);
    return node;
  };

  document.querySelectorAll('.page-vacancies .vector-page').forEach(root => {
    const version = Object.keys(layouts).find(name => root.classList.contains(name));
    if (!version) return;
    const layout = layouts[version];
    layout.jobs.forEach(jobLayout => {
      const vacancy = vacancies[jobLayout.id];
      const req = layout.requirements;
      const meta = layout.meta;
      mask(root, req.left - 10, jobLayout.top - 10, req.width + 20, jobLayout.height);
      const reqNode = requirementsBlock(vacancy, layout.desktop);
      place(reqNode, req.left, jobLayout.top, req.width);
      root.append(reqNode);

      const metaTop = jobLayout.metaTop ?? jobLayout.top;
      const metaHeight = jobLayout.metaHeight ?? (layout.desktop ? 210 : 175);
      mask(root, meta.left - 10, metaTop - 10, meta.width + 20, metaHeight);
      const metaNode = metaBlock(vacancy, layout.desktop);
      place(metaNode, meta.left, metaTop, meta.width);
      root.append(metaNode);
    });
    root.dataset.vacancyFontWeight = '300';
  });
})();
