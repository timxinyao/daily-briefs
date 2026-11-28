(() => {
  const brand = document.querySelector('.brand');
  const drawer = document.createElement('dialog');
  if (!brand || location.protocol === 'file:' || !drawer.showModal) return;

  const root = document.documentElement;
  const archiveURL = new URL(brand.href);
  archiveURL.hash = '';
  const pageDirectory = new URL('.', location.href).pathname;

  drawer.id = 'archive-drawer';
  drawer.className = 'drawer';
  drawer.setAttribute('aria-labelledby', 'drawer-title');
  drawer.innerHTML = `
    <header class="drawer-header">
      <div class="topbar-inner">
        <h2 id="drawer-title">目录</h2>
        <button type="button" class="bar-btn drawer-close" aria-label="关闭目录" autofocus>
          <svg class="bar-icon" width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
            <path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M1 1l20 20M21 1 1 21"/>
          </svg>
        </button>
      </div>
    </header>
    <div class="drawer-inner"></div>`;
  document.body.append(drawer);
  brand.setAttribute('aria-haspopup', 'dialog');
  brand.setAttribute('aria-controls', drawer.id);
  brand.setAttribute('aria-expanded', 'false');

  const drawerInner = drawer.querySelector('.drawer-inner');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let scrollY = 0;
  let loading = false;
  let slide = null;
  let closing = false;

  function openDrawer() {
    scrollY = window.scrollY;
    drawer.showModal();
    drawer.scrollTop = 0;
    root.style.setProperty('--drawer-scroll-offset', `${-scrollY}px`);
    root.classList.add('drawer-open');
    brand.setAttribute('aria-expanded', 'true');

    if (!reducedMotion.matches && drawer.animate) {
      slide = drawer.animate([
        { transform: 'translateX(-100%)' },
        { transform: 'translateX(0)' },
      ], {
        duration: 240,
        easing: getComputedStyle(root).getPropertyValue('--motion-curve').trim(),
        fill: 'both',
      });
    }
  }

  function closeDrawer() {
    if (!drawer.open || closing) return;
    closing = true;
    if (!slide || reducedMotion.matches) {
      drawer.close();
      return;
    }

    // Reverse from the current position if the opening motion is still running.
    slide.reverse();
    slide.onfinish = () => {
      if (slide?.playbackRate < 0) drawer.close();
    };
  }

  reducedMotion.addEventListener('change', () => {
    if (!reducedMotion.matches || !slide) return;
    slide.cancel();
    slide = null;
    if (closing) drawer.close();
  });

  async function loadArchive() {
    const homepageList = document.querySelector('main .archive-list');
    if (homepageList) return homepageList.cloneNode(true);

    const response = await fetch(archiveURL, { mode: 'same-origin', redirect: 'error' });
    if (!response.ok) throw new Error('Archive unavailable');
    const template = document.createElement('template');
    template.innerHTML = await response.text();
    return template.content.querySelector('.archive-list');
  }

  brand.addEventListener('click', async (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (loading || root.classList.contains('drawer-open')) return;

    loading = true;
    try {
      if (!drawerInner.querySelector('.archive-list')) {
        const list = await loadArchive();
        const links = list?.querySelectorAll('.archive-row[href]');
        if (!links?.length) throw new Error('Archive is empty');

        list.removeAttribute('id');
        for (const link of links) {
          const dayURL = new URL(link.getAttribute('href'), archiveURL);
          if (dayURL.origin !== location.origin || !dayURL.pathname.startsWith(pageDirectory)) {
            throw new Error('Invalid archive link');
          }
          link.href = dayURL.pathname.slice(pageDirectory.length) + dayURL.search + dayURL.hash;
          if (dayURL.pathname === location.pathname) link.setAttribute('aria-current', 'page');
        }
        drawerInner.append(list);
      }

      openDrawer();
    } catch {
      location.assign(brand.href);
    } finally {
      loading = false;
    }
  });

  drawer.querySelector('.drawer-close').addEventListener('click', closeDrawer);
  drawer.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeDrawer();
  });
  drawer.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey) return;
    if (event.target.closest('.archive-row[aria-current="page"]')) {
      event.preventDefault();
      closeDrawer();
    }
  });

  drawer.addEventListener('close', () => {
    slide?.cancel();
    slide = null;
    closing = false;
    root.classList.remove('drawer-open');
    root.style.removeProperty('--drawer-scroll-offset');
    brand.setAttribute('aria-expanded', 'false');
    const y = scrollY;
    brand.focus({ preventScroll: true });
    window.scrollTo(0, y);
    requestAnimationFrame(() => window.scrollTo(0, y));
  });
})();
