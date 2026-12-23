import Image from 'next/image';
import { cookies } from 'next/headers';
import type { Metadata } from 'next';
import { parseEnvironment } from '../../config/environment';
import { copy, isLocale } from '../../i18n';
import { SiteControls } from '../../components/site-controls';
import '../globals.css';

export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  const t = isLocale(locale) ? copy[locale] : copy.pl.notFound;
  return {
    title: `BlunderWatch · ${t.title}`,
    description: t.description,
    robots: { index: false, follow: false },
    icons: { icon: '/bw-knight.svg' },
  };
}

export default async function Layout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale: segment } = await params;
  // Pages signal 404. Keep the localized shell around errors on unprefixed URLs.
  const locale = isLocale(segment) ? segment : 'pl';
  const t = copy[locale];
  const environment = parseEnvironment(process.env.BW_ENV);
  const theme = (await cookies()).get('bw-theme')?.value === 'dark' ? 'dark' : 'light';
  return (
    <html lang={locale} data-theme={theme}>
      <body>
        <a className="skip" href="#content">
          {t.skip}
        </a>
        <header className="site-header">
          <div className="shell flex h-full items-center justify-between">
            <a href={`/${locale}`} aria-label={t.home} className="brand inline-flex items-center">
              <Image src="/bw-knight.svg" alt="" width={34} height={36} unoptimized />
              BlunderWatch
            </a>
            <SiteControls locale={locale} initialTheme={theme} />
          </div>
        </header>
        <main id="content" className="grid place-items-center" tabIndex={-1}>
          {children}
        </main>
        <footer className="shell flex items-center justify-between gap-3">
          <small>© {new Date().getUTCFullYear()} BlunderWatch</small>
          <small className="environment">{t[environment]}</small>
        </footer>
      </body>
    </html>
  );
}
