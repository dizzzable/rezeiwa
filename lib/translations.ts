import { i18n } from '@/lib/i18n';
import { uiTranslations, i18nProvider } from 'fumadocs-ui/i18n';

/** Подписи интерфейса Fumadocs плюс названия языков в переключателе. */
export const translations = i18n.translations().extend(uiTranslations()).add({
  ru: {
    displayName: 'Русский',
    'Choose a language(language switcher)': 'Выбрать язык',
    'Search(search trigger)': 'Поиск',
    'Search(search dialog)': 'Поиск',
    'No results found(search dialog)': 'Ничего не найдено',
    'Search failed(search dialog)': 'Не удалось выполнить поиск',
    'Open Search(search trigger)(aria-label)': 'Открыть поиск',
    'Close Search(search dialog)(aria-label)': 'Закрыть поиск',
    'On this page(table of contents)': 'На этой странице',
    'Table of Contents(inline table of contents)': 'Содержание',
    'Next Page(pagination)': 'Следующая страница',
    'Previous Page(pagination)': 'Предыдущая страница',
    'Open Sidebar(sidebar)(aria-label)': 'Открыть меню',
    'Close Sidebar(sidebar)(aria-label)': 'Закрыть меню',
    'Collapse Sidebar(sidebar)(aria-label)': 'Свернуть меню',
    'Copy Text(code block)(aria-label)': 'Скопировать текст',
    'Copy Anchor Link(heading anchor)(aria-label)': 'Скопировать ссылку на раздел',
  },
  en: {
    displayName: 'English',
  },
});

/** Значения i18n-провайдера для конкретного языка. */
export function providerFor(lang: string) {
  return i18nProvider(translations, lang);
}
