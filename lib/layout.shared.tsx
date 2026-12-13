import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { i18n, withLocale } from './i18n';

export function baseOptions(lang: string): BaseLayoutProps {
  return {
    nav: {
      title: 'Rezeis / Reiwa',
      url: withLocale(lang, '/'),
    },
    themeSwitch: { enabled: false },
  };
}

export { i18n };
