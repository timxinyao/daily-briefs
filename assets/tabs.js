(() => {
  const tabbar = document.querySelector('.tabbar');
  const topbar = document.querySelector('.topbar');
  if (!tabbar || !topbar) return;

  const items = [];
  for (const link of tabbar.querySelectorAll('a')) {
    const section = document.getElementById(link.hash.slice(1));
    link.hidden = !section;
    if (section) items.push({ link, section });
  }
  if (!items.length) {
    tabbar.hidden = true;
    document.documentElement.classList.remove('day-page');
    return;
  }

  const root = document.documentElement;
  const last = items[items.length - 1];
  let frame = 0;
  let scrollHold = 0;
  let settledClick = null;

  function isAtBottom() {
    return root.scrollHeight - root.clientHeight - window.scrollY <= 2;
  }

  function hasVisibleHeading(item, line) {
    // Section headings are visually hidden; use the section itself.
    const bounds = item.section.getBoundingClientRect();
    return bounds.bottom > line && bounds.top < tabbar.getBoundingClientRect().top;
  }

  function setCurrent(current) {
    for (const { link } of items) {
      if (link === current.link) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }

  function updateCurrent() {
    frame = 0;
    if (scrollHold || root.classList.contains('drawer-open')) return;

    const line = topbar.getBoundingClientRect().bottom + 1;
    const atBottom = isAtBottom();
    // Two headings can share the same scroll destination at the end of the page.
    if (settledClick && atBottom && window.scrollY === settledClick.y &&
        hasVisibleHeading(settledClick.item, line)) return;
    settledClick = null;

    let current = items[0];
    for (const item of items) {
      if (item.section.getBoundingClientRect().top <= line) current = item;
    }
    if (atBottom && window.scrollY > 0 && hasVisibleHeading(last, line)) current = last;
    setCurrent(current);
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(updateCurrent);
  }

  for (const item of items) {
    item.link.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey) return;
      event.preventDefault();
      setCurrent(item);

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      settledClick = null;
      clearTimeout(scrollHold);
      scrollHold = window.setTimeout(() => {
        scrollHold = 0;
        settledClick = { item, y: window.scrollY };
        scheduleUpdate();
      }, reducedMotion ? 0 : 650);
      item.section.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    });
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  document.querySelector('main').addEventListener('toggle', scheduleUpdate, true);
  scheduleUpdate();
})();
