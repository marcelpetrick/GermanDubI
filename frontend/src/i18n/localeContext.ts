import { createContext, use } from 'react';

import type { Locale, Translate } from './locales';

export interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: Translate;
}

export const LocaleContext = createContext<LocaleContextValue | null>(null);

/** Return the translator and the active locale. */
export function useLocale(): LocaleContextValue {
  const value = use(LocaleContext);
  if (!value) throw new Error('useLocale must be used inside a LocaleProvider.');
  return value;
}

/** Return just the translate function, which is what most components need. */
export function useT(): Translate {
  return useLocale().t;
}
