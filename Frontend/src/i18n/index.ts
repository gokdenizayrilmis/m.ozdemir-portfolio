import { DEFAULT_LOCALE, Locale } from './config';
import tr, { type Dictionary } from './dictionaries/tr';
import en from './dictionaries/en';
import ar from './dictionaries/ar';

const DICTIONARIES: Record<Locale, Dictionary> = {
  tr,
  en,
  ar,
};

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}

export type { Dictionary };
export * from './config';
