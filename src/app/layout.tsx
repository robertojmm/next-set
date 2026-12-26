import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

import { LanguageProvider } from '@/i18n/language-provider';
import { getLanguage, getTexts } from '@/i18n/server';
import { RestProvider } from '@/rest/rest-provider';

import './globals.css';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { default: 'Next Set', template: '%s · Next Set' },
    description: (await getTexts()).appDescription,
    appleWebApp: { capable: true, title: 'Next Set', statusBarStyle: 'black' },
  };
}

export const maxDuration = 300;

export const viewport: Viewport = {
  themeColor: '#0a0a0a',
  colorScheme: 'dark',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const language = await getLanguage();

  return (
    <html lang={language}>
      <body className="min-h-dvh bg-neutral-950 text-neutral-100 antialiased">
        <LanguageProvider language={language}>
          <RestProvider>{children}</RestProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
