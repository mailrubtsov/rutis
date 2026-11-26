const menuButton = document.querySelector('.menu-toggle');
const navigation = document.getElementById('main-navigation');
const compactLayout = matchMedia('(max-width: 999px)');

function setMenu(open) {
  navigation.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}

menuButton.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setMenu(false);
});
compactLayout.addEventListener('change', () => setMenu(false));
document.documentElement.classList.add('has-navigation');

for (const carousel of document.querySelectorAll('[data-carousel]')) {
  const pages = [...carousel.querySelectorAll(':scope > .slide')];
  const isCase = carousel.dataset.carousel === 'case';
  const total = isCase ? pages.reduce((sum, page) => sum + page.firstElementChild.firstElementChild.children.length, 0) : pages.length;
  const status = document.createElement('span');
  status.className = 'visually-hidden';
  status.setAttribute('role', 'status');
  carousel.append(status);
  let index = 0;

  function show(announce) {
    const single = compactLayout.matches;
    const pageIndex = isCase ? Math.floor(index / 2) : index;
    const page = pages[pageIndex];
    pages.forEach(item => { item.hidden = item !== page; });
    const cards = [...page.firstElementChild.firstElementChild.children];
    cards.forEach((card, i) => {
      card.hidden = single && i !== (isCase ? index % 2 : 0);
    });
    const count = page.querySelector('[data-carousel-count]');
    const number = n => String(n + 1).padStart(2, '0');
    if (isCase) {
      const range = single ? number(index) : number(index) + '–' + number(index + 1);
      count.textContent = range + ' / ' + String(total).padStart(2, '0') + ' case studies';
    }
    for (const dot of page.querySelectorAll('[data-slide]')) {
      if (Number(dot.dataset.slide) === index + 1) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    }
    if (announce) status.textContent = count.textContent;
    return page;
  }

  carousel.addEventListener('click', event => {
    const control = event.target.closest('[data-step], [data-slide]');
    if (!control) return;
    const step = isCase && !compactLayout.matches ? 2 : 1;
    index = control.hasAttribute('data-slide')
      ? Number(control.dataset.slide) - 1
      : (index + step * Number(control.dataset.step) + total) % total;
    const page = show(true);
    const attribute = control.hasAttribute('data-step') ? 'data-step' : 'data-slide';
    page.querySelector('[' + attribute + '="' + control.getAttribute(attribute) + '"]').focus({ preventScroll: true });
    if (compactLayout.matches && event.detail > 0) page.scrollIntoView({block: 'start', behavior:'instant'});
  });
  compactLayout.addEventListener('change', () => {
    if (isCase && !compactLayout.matches) index -= index % 2;
    show(false);
  });
  show(false);
}

document.addEventListener('click', event => {
  const review = event.target.closest('[data-review]');
  if (review) document.getElementById('review-' + review.dataset.review)?.showModal();
  const close = event.target.closest('[data-close]');
  if (close) close.closest('dialog').close();
  if (event.target.tagName === 'DIALOG') {
    const bounds = event.target.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) event.target.close();
  }
});

// The graph is visible by default. Only its line draws on first entry.
const chartLine = document.querySelector('.n15-154');
if (chartLine && 'IntersectionObserver' in window &&
    matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const chartObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    chartLine.classList.add('chart-enter');
    chartObserver.disconnect();
  }, { threshold: 0.35 });
  chartObserver.observe(chartLine);
}
