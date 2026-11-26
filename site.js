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

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Keep native disclosure semantics and keyboard activation. Measure each answer
// at its current width so that wrapping and rapid reversals use the right height.
for (const item of document.querySelectorAll('.faq-item')) {
  const summary = item.querySelector('summary');
  let animation;
  let expanding;
  const finish = () => {
    if (!animation) return;
    item.open = expanding;
    animation.cancel();
    animation = null;
    item.classList.remove('faq-moving');
  };
  reducedMotion.addEventListener('change', finish);
  summary.addEventListener('click', event => {
    if (reducedMotion.matches || !item.animate) return;
    event.preventDefault();
    expanding = animation ? !expanding : !item.open;
    const start = item.getBoundingClientRect().height;
    animation?.cancel();
    item.open = expanding;
    const end = item.getBoundingClientRect().height;
    item.open = true;
    item.classList.add('faq-moving');
    animation = item.animate([{height: start + 'px'}, {height: end + 'px'}],
      {duration: 240, easing: 'cubic-bezier(.23,1,.32,1)'});
    animation.onfinish = finish;
  });
}

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const entrances = new Map();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add(entrances.get(entry.target));
      observer.unobserve(entry.target);
    }
  }, {threshold: 0.12});
  for (const [selector, effect] of [
    ['.n15-154', 'chart-enter'],
    ['section.section:not(#home) > :first-child', 'block-enter']
  ]) {
    for (const element of document.querySelectorAll(selector)) {
      entrances.set(element, effect);
      observer.observe(element);
    }
  }
}

// Replay the embedded details when their illustration comes back into view.
if ('IntersectionObserver' in window) {
  const artworkObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.classList.toggle('art-playing', entry.intersectionRatio >= 0.2);
    }
  }, {threshold: [0, 0.2]});
  document.querySelectorAll('.moving-art').forEach(art => artworkObserver.observe(art));
}
