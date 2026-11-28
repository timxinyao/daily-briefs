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
    <div class="drawer-inner">
      <div class="drawer-header">
        <h2 id="drawer-title">目录</h2>
        <button type="button" class="drawer-close" aria-label="关闭目录" autofocus>×</button>
      </div>
    </div>`;
  document.body.append(drawer);
  brand.setAttribute('aria-haspopup', 'dialog');
  brand.setAttribute('aria-controls', drawer.id);
  brand.setAttribute('aria-expanded', 'false');

  const drawerInner = drawer.querySelector('.drawer-inner');
  let scrollY = 0;
  let loading = false;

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

      scrollY = window.scrollY;
      drawer.showModal();
      root.style.setProperty('--drawer-scroll-offset', `${-scrollY}px`);
      root.classList.add('drawer-open');
      brand.setAttribute('aria-expanded', 'true');
    } catch {
      location.assign(brand.href);
    } finally {
      loading = false;
    }
  });

  drawer.addEventListener('click', (event) => {
    if (event.target === drawer || event.target.closest('.drawer-close')) {
      drawer.close();
      return;
    }

    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey) return;
    if (event.target.closest('.archive-row[aria-current="page"]')) {
      event.preventDefault();
      drawer.close();
    }
  });

  drawer.addEventListener('close', () => {
    root.classList.remove('drawer-open');
    root.style.removeProperty('--drawer-scroll-offset');
    brand.setAttribute('aria-expanded', 'false');
    window.scrollTo(0, scrollY);
    brand.focus({ preventScroll: true });
  });
})();
