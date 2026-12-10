// Menu on small screens
const nav = document.querySelector('.site-nav');
const toggle = document.querySelector('.menu-toggle');

if (nav && toggle) {
  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open);
    toggle.textContent = open ? 'Close' : 'Menu';
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
}

// Inquiry forms post to Formspree without leaving the page
document.querySelectorAll('form[data-inquiry]').forEach((form) => {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const label = button.textContent;
    const reset = (text) => {
      button.textContent = text;
      button.disabled = false;
      setTimeout(() => { button.textContent = label; }, 4000);
    };

    button.textContent = 'Sending…';
    button.disabled = true;

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        form.reset();
        button.textContent = 'Thank you. I’ll be in touch.';
        return;
      }
      const data = await res.json().catch(() => ({}));
      reset(data.errors?.[0]?.message || 'Something went wrong. Please try again.');
    } catch {
      reset('Network error. Please try again.');
    }
  });
});
