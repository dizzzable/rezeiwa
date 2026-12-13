import { defineI18n } from 'fumadocs-core/i18n';

export const i18n = defineI18n({
  defaultLanguage: 'ru',
  languages: ['ru', 'en'],
  hideLocale: 'default-locale',
  parser: 'dot',
});

export function language(path: string) {
  return /^\/en(?:\/|$)/.test(path) ? 'en' : 'ru';
}

export function withLocale(lang: string, path: string) {
  return (lang === 'en' ? '/en' : '') + path.replace(/^\/en(?=\/|$)/, '');
}

export const localeKey = 'rezeis-docs.locale';

// Explicit article links always win. Only the site root negotiates the initial language.
export const detectLanguage = `try {
  if (location.pathname === '/' && !/bot|crawl|spider/i.test(navigator.userAgent)) {
    const lang = localStorage.getItem('${localeKey}') || navigator.languages.map(l=>l.split('-')[0]).find(l=>l==='ru'||l==='en');
    if (lang === 'en') location.replace('/en/' + location.search + location.hash);
  }
} catch {}`;
