/**
 * Theme selection: light, dark, or follow the system.
 *
 * The chosen theme is always resolved to a concrete `data-theme` on <html>, so the
 * stylesheet needs one definition per theme rather than a plain rule plus a
 * `prefers-color-scheme` copy that can drift out of step with it.
 *
 * The same resolution runs as an inline script in index.html before first paint. Without
 * it a dark-mode reader sees a white flash on every load.
 */

import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';

import {
  DARK_QUERY,
  prefersDark,
  readStoredPreference,
  type ResolvedTheme,
  STORAGE_KEY,
  ThemeContext,
  type ThemePreference,
} from './themeContext';

/** Provides the active theme and applies it to the document. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(readStoredPreference);
  const [systemDark, setSystemDark] = useState(prefersDark);

  // Subscribe to the OS preference once. Tracking it separately from the reader's choice
  // means the active theme is derived during render rather than written back by an effect.
  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      setSystemDark(event.matches);
    };
    media.addEventListener('change', onChange);
    return () => {
      media.removeEventListener('change', onChange);
    };
  }, []);

  const resolved: ResolvedTheme =
    preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;

  useEffect(() => {
    document.documentElement.dataset.theme = resolved;
  }, [resolved]);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // A preference that cannot be stored still applies for this session.
    }
  }, []);

  const value = useMemo(
    () => ({ preference, resolved, setPreference }),
    [preference, resolved, setPreference],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}
