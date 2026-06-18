import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AuthProvider } from '@/components/AuthProvider';

export const viewport: Viewport = {
  themeColor: '#B85C38',
};

export const metadata: Metadata = {
  title: 'Redline — Structured Design Critique',
  description: 'AI-powered design critique sessions. No more "make it pop." Redline guides reviewers to give feedback that actually helps.',
  keywords: ['design critique', 'design feedback', 'UX review', 'product design', 'structured feedback'],
  openGraph: {
    title: 'Redline — Structured Design Critique',
    description: 'Design critique sessions that actually work. Guided feedback, AI clustering, actionable reports.',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Redline — Structured Design Critique',
    description: 'No more "make it pop." Run design critiques that actually produce useful feedback.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
