(() => {
  const items = [...document.querySelectorAll('.news-item')];
  const close = item => {
    item.classList.remove('is-open');
    item.querySelector('.news-item-toggle').setAttribute('aria-expanded','false');
    item.querySelector('.news-item-content').setAttribute('aria-hidden','true');
  };
  items.forEach(item => {
    const button = item.querySelector('.news-item-toggle');
    button.addEventListener('click',() => {
      const open = !item.classList.contains('is-open');
      items.forEach(close);
      if (!open) return;
      item.classList.add('is-open');
      button.setAttribute('aria-expanded','true');
      item.querySelector('.news-item-content').setAttribute('aria-hidden','false');
    });
  });
})();
