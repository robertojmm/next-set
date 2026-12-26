import { cookies, headers } from 'next/headers';
import { cache } from 'react';

import { LANGUAGE_COOKIE, type Language, pickLanguage } from './language';
import { TEXTS, type Texts } from './texts';

export const getLanguage = cache(async (): Promise<Language> => {
  const [cookieStore, requestHeaders] = await Promise.all([cookies(), headers()]);

  return pickLanguage(
    cookieStore.get(LANGUAGE_COOKIE)?.value,
    requestHeaders.get('accept-language'),
  );
});

export async function getTexts(): Promise<Texts> {
  return TEXTS[await getLanguage()];
}
