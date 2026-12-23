import type { Metadata } from 'next';
import { locale as getLocale } from 'next/root-params';
import { copy, isLocale } from '../../i18n';
import { MissingBoard } from '../../components/missing-board';
import styles from './not-found.module.css';

async function errorLocale() {
  const segment = await getLocale();
  return isLocale(segment) ? segment : 'pl';
}

export async function generateMetadata(): Promise<Metadata> {
  const t = copy[await errorLocale()].notFound;
  return { title: `BlunderWatch · ${t.title}`, description: t.description };
}

export default async function NotFound() {
  const locale = await errorLocale();
  const t = copy[locale].notFound;
  return (
    <section className={styles.missing}>
      <MissingBoard />
      <h1>
        <span className="sr-only">404 – </span>
        {t.heading}
        <span aria-hidden="true">.</span>
      </h1>
      <p>{t.description}</p>
      <a href={`/${locale}`} className={styles.home}>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20 12H4m7-7-7 7 7 7" />
        </svg>
        {t.back}
      </a>
    </section>
  );
}
