export const languages = { pl: 'Polski', en: 'English' } as const;

export type Locale = keyof typeof languages;
export function isLocale(value: string): value is Locale {
  return Object.hasOwn(languages, value);
}

const pl = {
  title: 'Serwis w budowie',
  description: 'Tworzymy nowe miejsce dla kibiców szachów.',
  home: 'BlunderWatch – strona główna',
  skip: 'Przejdź do treści',
  language: 'Zmień język',
  dark: 'Włącz ciemny motyw',
  light: 'Włącz jasny motyw',
  local: 'Wersja lokalna',
  staging: 'Wersja testowa',
  notFound: {
    title: '404 – Nie znaleziono strony',
    heading: 'To pole nie istnieje',
    description: 'Nie znaleźliśmy strony pod tym adresem.',
    back: 'Wróć na stronę główną',
  },
};

const en: typeof pl = {
  title: 'Under construction',
  description: 'We’re building a new home for chess fans.',
  home: 'BlunderWatch home',
  skip: 'Skip to content',
  language: 'Change language',
  dark: 'Switch to dark mode',
  light: 'Switch to light mode',
  local: 'Local build',
  staging: 'Staging build',
  notFound: {
    title: '404 – Page not found',
    heading: 'This square doesn’t exist',
    description: 'We couldn’t find a page at this address.',
    back: 'Back to home',
  },
};

export const copy = { pl, en } satisfies Record<Locale, typeof pl>;
