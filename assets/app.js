(() => {
  document.querySelectorAll('[data-action="refresh"]').forEach((button) => {
    button.addEventListener('click', () => {
      location.reload();
    });
    button.hidden = false;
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
  if (largeTitle && navTitle && topbar) {
    const root = document.documentElement;
    let frame = 0;

    function updateTitle() {
      frame = 0;
      if (root.classList.contains('drawer-open')) return;
      const titleBottom = largeTitle.getBoundingClientRect().bottom;
      const barBottom = topbar.getBoundingClientRect().bottom;
      root.classList.toggle('compact-title', titleBottom <= barBottom);
    }

    function scheduleTitleUpdate() {
      if (!frame) frame = requestAnimationFrame(updateTitle);
    }

    window.addEventListener('scroll', scheduleTitleUpdate, { passive: true });
    window.addEventListener('resize', scheduleTitleUpdate);
    window.addEventListener('pageshow', scheduleTitleUpdate);
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(scheduleTitleUpdate);
      observer.observe(topbar);
      observer.observe(largeTitle);
    }
    scheduleTitleUpdate();
  }
})();
