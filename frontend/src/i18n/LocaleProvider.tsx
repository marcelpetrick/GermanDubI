/**
 * Interface translation.
 *
 * Deliberately dependency-free: four catalogues and a context are less code than the
 * configuration an i18n library would need at this size, and the catalogues are typed
 * against English so a missing key is a compile error rather than a blank in the UI.
 *
 * This translates the *interface* only. The dub is English to German whatever language the
 * buttons are in, which is why the language menu says so.
 */

import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';

import { LocaleContext, type LocaleContextValue } from './localeContext';
import { CATALOGUES, initialLocale, interpolate, type Locale, LOCALE_STORAGE_KEY } from './locales';

/** Provides the active interface language. */
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // A choice that cannot be stored still applies for this session.
    }
  }, []);

  const value = useMemo<LocaleContextValue>(() => {
    const catalogue = CATALOGUES[locale];
    return {
      locale,
      setLocale,
      t: (key, values) => interpolate(catalogue[key], values),
    };
  }, [locale, setLocale]);

  return <LocaleContext value={value}>{children}</LocaleContext>;
}
