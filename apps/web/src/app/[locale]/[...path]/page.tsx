import { notFound } from 'next/navigation';

export { generateMetadata } from '../not-found';

// Throw inside the locale layout so the 404 retains the header and theme.
export default function MissingPage() {
  notFound();
}
