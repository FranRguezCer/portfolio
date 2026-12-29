// The journey starts in Spanish and restores the visitor's language in place.

export {};

type Lang = 'en' | 'es';
const KEY = 'pp-lang';

function read(): Lang {
  try {
    const l = localStorage.getItem(KEY);
    if (l === 'en' || l === 'es') return l;
  } catch {
    /* ignore */
  }
  return document.documentElement.lang === 'es' ? 'es' : 'en';
}

function apply(lang: Lang): void {
  document.body.dataset.lang = lang;
  document.documentElement.lang = lang;
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    /* ignore */
  }

  // Plain text swap on every dual-attribute node.
  document.querySelectorAll<HTMLElement>('[data-en][data-es]').forEach((el) => {
    const value = el.dataset[lang];
    if (typeof value === 'string') el.textContent = value;
  });

  // aria-label swap.
  const ariaKey = lang === 'es' ? 'ariaEs' : 'ariaEn';
  document.querySelectorAll<HTMLElement>('[data-aria-en][data-aria-es]').forEach((el) => {
    const value = el.dataset[ariaKey];
    if (typeof value === 'string') el.setAttribute('aria-label', value);
  });

  // href swap (used by the bilingual CV link).
  const hrefKey = lang === 'es' ? 'hrefEs' : 'hrefEn';
  document.querySelectorAll<HTMLAnchorElement>('a[data-href-en][data-href-es]').forEach((a) => {
    const value = a.dataset[hrefKey];
    if (typeof value === 'string') a.href = value;
  });

  // Segmented toggle on-state.
  document.querySelectorAll<HTMLButtonElement>('.seg [data-lang]').forEach((btn) => {
    btn.classList.toggle('on', btn.dataset.lang === lang);
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
  });

  document.dispatchEvent(new CustomEvent('pp:lang', { detail: { lang } }));
}

function setup(): void {
  apply(read());
  document.querySelectorAll<HTMLButtonElement>('.seg [data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const l = btn.dataset.lang;
      if (l === 'en' || l === 'es') apply(l);
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setup, { once: true });
} else {
  setup();
}
