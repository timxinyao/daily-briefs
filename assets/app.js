(() => {
  const controls = 'a[href], button:not(:disabled), summary';
  const minimumPress = 100;
  let pressed = null;
  let releaseTimer = 0;

  function clearPress() {
    window.clearTimeout(releaseTimer);
    releaseTimer = 0;
    pressed?.control.classList.remove('is-pressed');
    pressed = null;
  }

  // Delegate so the same feedback applies to archive rows inserted by the drawer.
  document.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    clearPress();
    const control = event.target.closest(controls);
    if (!control) return;
    pressed = { control, id: event.pointerId, started: performance.now() };
    control.classList.add('is-pressed');
  }, { capture: true, passive: true });

  document.addEventListener('pointerup', (event) => {
    if (pressed?.id !== event.pointerId) return;
    const remaining = minimumPress - (performance.now() - pressed.started);
    if (remaining <= 0) {
      clearPress();
    } else {
      // Keep a quick tap visible through at least one paint before releasing it.
      pressed.id = null;
      releaseTimer = window.setTimeout(clearPress, remaining);
    }
  }, true);
  document.addEventListener('pointercancel', (event) => {
    if (pressed?.id === event.pointerId) clearPress();
  }, true);
  document.addEventListener('pointerleave', (event) => {
    if (pressed?.id === event.pointerId && pressed.control === event.target) clearPress();
  }, true);
  document.addEventListener('pointermove', (event) => {
    if (pressed?.id !== event.pointerId || event.pointerType === 'mouse') return;
    // Touch may keep targeting the control after the pointer has moved outside it.
    const { left, right, top, bottom } = pressed.control.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right ||
        event.clientY < top || event.clientY > bottom) clearPress();
  }, { capture: true, passive: true });
  window.addEventListener('blur', clearPress);
  window.addEventListener('pagehide', clearPress);

  const wrap = document.querySelector('.wrap');
  const refreshButton = document.querySelector('[data-action="refresh"]');
  if (wrap && refreshButton) {
    const refreshKey = 'daily-briefs:refresh';
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let refreshTimer = 0;

    function finishFadeIn(event) {
      if (event.target === wrap && event.animationName === 'refresh-in') {
        wrap.classList.remove('is-refreshed');
      }
    }
    wrap.addEventListener('animationend', finishFadeIn);
    wrap.addEventListener('animationcancel', finishFadeIn);

    try {
      if (sessionStorage.getItem(refreshKey) === location.href) {
        sessionStorage.removeItem(refreshKey);
        const navigation = performance.getEntriesByType('navigation')[0];
        if (!reducedMotion.matches && (!navigation || navigation.type === 'reload')) {
          wrap.classList.add('is-refreshed');
        }
      }
    } catch {
      // Some browser modes disallow storage. The fade before reload still works.
    }

    refreshButton.addEventListener('click', () => {
      if (refreshTimer) return;
      wrap.classList.remove('is-refreshed');
      wrap.classList.add('is-refreshing');
      refreshButton.classList.add('is-refreshing');
      refreshTimer = window.setTimeout(() => {
        try {
          sessionStorage.setItem(refreshKey, location.href);
        } catch {
          // A blocked write must not prevent reload.
        }
        location.reload();
      }, reducedMotion.matches ? 150 : 340);
    });
    refreshButton.hidden = false;

    window.addEventListener('pagehide', () => window.clearTimeout(refreshTimer));
    window.addEventListener('pageshow', (event) => {
      if (!event.persisted || !refreshTimer) return;
      refreshTimer = 0;
      wrap.classList.remove('is-refreshing');
      refreshButton.classList.remove('is-refreshing');
    });
  }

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
