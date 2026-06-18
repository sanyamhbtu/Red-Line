import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import './globals.css';
import { AuthProvider } from '@/components/AuthProvider';
import { PendoInitializer } from '@/components/PendoInitializer';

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
        <Script id="pendo-install" strategy="beforeInteractive">{`
(function(apiKey){
    (function(p,e,n,d,o){var v,w,x,y,z;o=p[d]=p[d]||{};o._q=o._q||[];
    v=['initialize','identify','updateOptions','pageLoad','track','trackAgent'];for(w=0,x=v.length;w<x;++w)(function(m){
    o[m]=o[m]||function(){o._q[m===v[0]?'unshift':'push']([m].concat([].slice.call(arguments,0)));};})(v[w]);
    y=e.createElement(n);y.async=!0;y.src='https://cdn.pendo.io/agent/static/'+apiKey+'/pendo.js';
    z=e.getElementsByTagName(n)[0];z.parentNode.insertBefore(y,z);})(window,document,'script','pendo');
})('779335e7-81de-4cf9-ba00-8c3a52f7d46a');
`}</Script>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AuthProvider>
          <PendoInitializer />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
