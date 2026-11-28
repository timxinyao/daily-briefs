(() => {
  document.querySelectorAll('[data-action="refresh"]').forEach((button) => {
    button.addEventListener('click', () => {
      location.reload();
    });
  });

  const toggle = document.getElementById('toggle-expand');
  const items = document.querySelectorAll('main details.item');
  if (!toggle) {
    /* Catalog page: no expand control. */
  } else if (!items.length) {
    toggle.hidden = true;
  } else {
    const expandIcon = toggle.querySelector('.icon-expand');
    const collapseIcon = toggle.querySelector('.icon-collapse');

    function allOpen() {
      return Array.from(items).every((item) => item.open);
    }

    function sync() {
      const collapse = allOpen();
      toggle.setAttribute('aria-label', collapse ? '全部收起' : '全部展开');
      if (expandIcon) expandIcon.hidden = collapse;
      if (collapseIcon) collapseIcon.hidden = !collapse;
    }

    toggle.addEventListener('click', () => {
      const open = !allOpen();
      items.forEach((item) => {
        item.open = open;
      });
      sync();
    });

    const main = document.querySelector('main');
    if (main) {
      main.addEventListener('toggle', (event) => {
        if (event.target.matches('details.item')) sync();
      }, true);
    }

    toggle.hidden = false;
    sync();
  }

  const largeTitle = document.querySelector('.large-title');
  const navTitle = document.querySelector('.nav-title');
  const topbar = document.querySelector('.topbar');
  if (largeTitle && navTitle && topbar && 'IntersectionObserver' in window) {
    const apply = (visible) => {
      document.documentElement.classList.toggle('compact-title', !visible);
    };
    const observer = new IntersectionObserver((entries) => {
      apply(entries[0].isIntersecting);
    }, {
      threshold: 0,
      rootMargin: `-${Math.ceil(topbar.getBoundingClientRect().bottom)}px 0px 0px 0px`,
    });
    observer.observe(largeTitle);
  }
})();
