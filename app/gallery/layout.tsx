import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Gallery | Vishakahu Academy',
  description: 'View the visual journey of Vishakahu Academy through our gallery of tournaments, grading ceremonies, seminars, and daily dojo training.',
  alternates: {
    canonical: '/gallery',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function GalleryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
