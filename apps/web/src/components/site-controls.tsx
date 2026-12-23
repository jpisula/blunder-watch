'use client';

import { useState } from 'react';
import { copy, isLocale, languages, type Locale } from '../i18n';

type Theme = 'light' | 'dark';

export function SiteControls({ locale, initialTheme }: { locale: Locale; initialTheme: Theme }) {
  const [theme, setTheme] = useState(initialTheme);
  const t = copy[locale];
  const isDark = theme === 'dark';
  function toggleTheme() {
    const value = isDark ? 'light' : 'dark';
    document.documentElement.dataset.theme = value;
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `bw-theme=${value}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
    setTheme(value);
  }

  return (
    <div className="controls flex items-center gap-3 sm:gap-5">
      <label className="language">
        <span aria-hidden="true" className={`flag ${locale}`} />
        <span aria-hidden="true">{locale.toUpperCase()}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          width="14"
          height="14"
          stroke="currentColor"
          fill="none"
          strokeWidth="1.7"
        >
          <path d="m4 6 4 4 4-4" />
        </svg>
        <select
          aria-label={t.language}
          value={locale}
          onChange={(e) => {
            const value = e.currentTarget.value;
            if (!isLocale(value)) return;
            const url = new URL(window.location.href);
            const first = url.pathname.split('/')[1] ?? '';
            const rest = isLocale(first) ? url.pathname.slice(first.length + 1) : url.pathname;
            url.pathname = '/' + value + rest;
            window.location.assign(url);
          }}
        >
          {Object.entries(languages).map(([key, name]) => (
            <option key={key} value={key} lang={key}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <span className="rule" aria-hidden="true" />
      <button
        type="button"
        className="theme"
        onClick={toggleTheme}
        aria-label={isDark ? t.light : t.dark}
      >
        <svg
          aria-hidden="true"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {isDark ? (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19" />
            </>
          ) : (
            <path d="M20.8 14.2A9.1 9.1 0 0 1 9.8 3.1a9.1 9.1 0 1 0 11 11.1Z" />
          )}
        </svg>
      </button>
    </div>
  );
}
