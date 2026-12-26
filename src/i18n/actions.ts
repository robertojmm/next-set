'use server';

import { cookies } from 'next/headers';

import { isLanguage, LANGUAGE_COOKIE, type Language } from './language';

const ONE_YEAR = 60 * 60 * 24 * 365;

export async function changeLanguage(language: Language): Promise<void> {
  if (isLanguage(language)) {
    (await cookies()).set(LANGUAGE_COOKIE, language, { maxAge: ONE_YEAR, sameSite: 'lax' });
  }
}
