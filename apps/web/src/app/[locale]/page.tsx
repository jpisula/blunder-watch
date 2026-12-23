import { notFound } from 'next/navigation';
import { copy, isLocale } from '../../i18n';
import { BoardIllustration } from '../../components/board-illustration';

export default async function Home({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = copy[locale];
  return (
    <section className="welcome text-center">
      <BoardIllustration />
      <h1>
        {t.title}
        <span aria-hidden="true">.</span>
      </h1>
      <p>{t.description}</p>
    </section>
  );
}
