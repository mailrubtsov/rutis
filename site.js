const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('nav');
function closeMenu() {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}
menuButton.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});
navigation.addEventListener('click', closeMenu);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    closeMenu();
    menuButton.focus();
  }
});
document.querySelectorAll('[data-carousel]').forEach(carousel => {
  const slides = [...carousel.children];
  let current = 0;
  carousel.addEventListener('click', event => {
    const control = event.target.closest('[data-step], [data-slide]');
    if (!control) return;
    const next = control.hasAttribute('data-slide')
      ? Number(control.dataset.slide) - 1
      : (current + Number(control.dataset.step) + slides.length) % slides.length;
    slides[current].hidden = true;
    slides[next].hidden = false;
    current = next;
    const selector = control.hasAttribute('data-step') ? '[data-step="' + control.dataset.step + '"]' : '[data-slide="' + (next+1) + '"]';
    slides[next].querySelector(selector)?.focus({preventScroll:true});
  });
});
document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-review]');
  if (trigger) document.getElementById('review-' + trigger.dataset.review)?.showModal();
  if (event.target.closest('[data-close]')) event.target.closest('dialog').close();
  if (event.target.tagName === 'DIALOG') event.target.close();
});
document.querySelector('#audit-form').addEventListener('submit', event => {
  event.preventDefault();
  event.currentTarget.querySelector('output').textContent = 'Online audit requests are currently unavailable. Your details have not been sent.';
});
