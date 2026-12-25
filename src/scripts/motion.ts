const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const REVEAL_SELECTORS = [
  '.hero__content', '.booking', '.about__slider', '.about__content',
  '.services__title', '.service-card', '.coming__content', '.coming__image',
  '.see-you__content', '.see-you__btn', '.bath__image', '.bath__content',
  '.stats__item', '.reviews__title', '.review-card', '.reviews__image',
  '.faq__title', '.faq-item', '.contacts__left', '.contacts__right',
  '.baths-hero__content', '.baths-hero__image', '.bath-card', '.extra__title',
  '.extra-card', '.bath-hero__content', '.bath-hero__image', '.price-table',
  '.bath-included__grid', '.bath-gallery__item', '.info-box', '.terr-hero__content',
  '.terr-hero__image', '.terr-header', '.format-card', '.kitchen-card',
  '.hotel-hero__content', '.hotel-booking-form', '.room-card', '.condition-box',
  '.extra-service-box', '.romantic-package__image', '.romantic-item', '.rest-card',
  '.afisha-hero__content', '.afisha-card', '.contacts-hero__content',
  '.contacts-info__left', '.social-link', '.contacts-map__left', '.contacts-map__image',
  '.cta-bar__inner'
].join(',');

let lightbox: HTMLDivElement | null = null;

function buildLightbox() {
  if (lightbox) return lightbox;
  lightbox = document.createElement('div');
  lightbox.className = 'lightbox';
  lightbox.innerHTML = '<button class="lightbox__close" type="button" aria-label="Закрыть">×</button><img alt="" />';
  document.body.appendChild(lightbox);
  const close = () => {
    lightbox?.classList.remove('is-open');
    document.body.style.overflow = '';
  };
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || (e.target as HTMLElement).closest('.lightbox__close')) close();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  return lightbox;
}

function initReveal() {
  const nodes = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTORS));
  if (!nodes.length) return;
  if (reduce) { nodes.forEach((n) => n.classList.add('in')); return; }

  const vh = window.innerHeight;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      (entry.target as HTMLElement).classList.add('in');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  nodes.forEach((node, i) => {
    node.classList.add('reveal');
    node.style.setProperty('--d', String(i % 6));
    if (node.getBoundingClientRect().top < vh * 0.92) node.classList.add('in');
    else observer.observe(node);
  });

  document.querySelectorAll<HTMLElement>('.service-card__image, .bath-card__image, .afisha-card__image, .rest-card__image, .extra-card__image, .kitchen-card__image').forEach((el) => {
    el.classList.add('img-reveal');
    if (el.getBoundingClientRect().top < vh * 0.95) { el.classList.add('in'); return; }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { el.classList.add('in'); obs.unobserve(el); } });
    }, { threshold: 0.2 });
    obs.observe(el);
  });
}

function initParallax() {
  if (reduce) return;
  const items = Array.from(document.querySelectorAll<HTMLElement>(
    '.bath__image img, .baths-hero__image img, .bath-hero__image img, .terr-hero__image img, .coming__image img, .reviews__image img, .contacts-map__image img'
  ));
  if (!items.length) return;
  items.forEach((img) => { img.style.height = '118%'; img.style.top = '-9%'; });
  let raf = 0;
  const update = () => {
    raf = 0;
    const vh = window.innerHeight;
    items.forEach((img) => {
      const rect = img.parentElement!.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > vh + 100) return;
      const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
      img.style.transform = `translate3d(0, ${(-progress * 22).toFixed(2)}px, 0)`;
    });
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  window.addEventListener('scroll', onScroll, { passive: true });
  update();
}

function initHeader() {
  const header = document.querySelector('.header');
  if (!header) return;
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initCounters() {
  if (reduce) return;
  const nodes = Array.from(document.querySelectorAll<HTMLElement>('.stats__number'));
  if (!nodes.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target as HTMLElement;
      obs.unobserve(el);
      const raw = el.textContent ?? '';
      const num = parseFloat(raw.replace(/[^\d.]/g, ''));
      if (!num || Number.isNaN(num)) return;
      const suffix = raw.replace(/[\d.,]/g, '');
      const decimals = (raw.split('.')[1] ?? '').length;
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min((now - start) / 1200, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (num * eased).toFixed(decimals) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.5 });
  nodes.forEach((n) => obs.observe(n));
}

function initLightbox() {
  const images = document.querySelectorAll<HTMLImageElement>('.bath-gallery__item img');
  if (!images.length) return;
  const box = buildLightbox();
  const pic = box.querySelector('img')!;
  images.forEach((img) => {
    img.parentElement?.addEventListener('click', () => {
      pic.src = img.src;
      pic.alt = img.alt;
      box.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    });
  });
}

function initCounter() {
  const counter = document.querySelector<HTMLElement>('.booking__counter');
  if (!counter) return;
  const value = counter.querySelector('.booking__counter-value') as HTMLElement | null;
  const buttons = counter.querySelectorAll<HTMLButtonElement>('.booking__counter-btn');
  if (!value || buttons.length < 2) return;
  const clamp = (n: number) => Math.min(20, Math.max(1, n));
  buttons[0].addEventListener('click', () => (value.textContent = String(clamp(parseInt(value.textContent ?? '1', 10) - 1))));
  buttons[1].addEventListener('click', () => (value.textContent = String(clamp(parseInt(value.textContent ?? '1', 10) + 1))));
}

function init() {
  initReveal();
  initParallax();
  initHeader();
  initCounters();
  initLightbox();
  initCounter();
}

init();
document.addEventListener('astro:page-load', init);

/* ---------- прогресс и магнитные кнопки ---------- */
function initProgress() {
  const bar = document.createElement('div');
  bar.id = 'progress';
  document.body.appendChild(bar);
  const update = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = h > 0 ? `${(window.scrollY / h) * 100}%` : '0';
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

function initMagnetic() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll<HTMLElement>('.bath__btn, .cta-bar__btn, .see-you__btn, .bath-hero__btn--gold').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / 7;
      const y = (e.clientY - r.top - r.height / 2) / 7;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
  });
}

document.addEventListener('astro:page-load', () => { initProgress(); initMagnetic(); });
if (document.readyState !== 'loading') { initProgress(); initMagnetic(); }
