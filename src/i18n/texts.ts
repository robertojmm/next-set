import { en } from './en';
import { es } from './es';
import type { Language } from './language';

export type Texts = typeof en;

export const TEXTS: Record<Language, Texts> = { en, es };
