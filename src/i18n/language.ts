export const LANGUAGES = ['en', 'es'] as const;
export const LANGUAGE_COOKIE = 'language';

export type Language = (typeof LANGUAGES)[number];

export const LOCALES: Record<Language, string> = { en: 'en-GB', es: 'es-ES' };

export function isLanguage(value: unknown): value is Language {
  return LANGUAGES.some(language => language === value);
}

export function pickLanguage(
  chosen: string | undefined,
  acceptLanguage: string | null | undefined,
): Language {
  if (isLanguage(chosen)) {
    return chosen;
  }

  const preferred = (acceptLanguage ?? '')
    .split(',')
    .map(entry => entry.trim().split(/[-;]/)[0].toLowerCase());

  return preferred.find(isLanguage) ?? 'en';
}
