import { useState, useEffect, useCallback } from 'react';
import translations from '../i18n/translations.json';

export type Lang = 'en' | 'hi' | 'es';

/**
 * i18n hook for the Insert Disk 404 UI.
 * Detects language on first load, persists changes to localStorage,
 * and provides a simple translation function.
 */
export function useI18n(): {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
} {
  const detectLang = (): Lang => {
    const stored = localStorage.getItem('m3_lang') as Lang | null;
    if (stored && ['en', 'hi', 'es'].includes(stored)) return stored;
    const nav = navigator.language || '';
    if (nav.startsWith('hi')) return 'hi';
    if (nav.startsWith('es')) return 'es';
    return 'en';
  };

  const [lang, setLangState] = useState<Lang>(detectLang);

  // Persist on change.
  useEffect(() => {
    localStorage.setItem('m3_lang', lang);
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
  }, []);

  const t = useCallback(
    (key: string): string => {
      // Resolve dot‑separated keys.
      const parts = key.split('.');
      const lookup = (obj: any) => parts.reduce((acc, p) => (acc && acc[p] ? acc[p] : undefined), obj);
      const value = lookup(translations[lang]) ?? lookup(translations['en']);
      return typeof value === 'string' ? value : key;
    },
    [lang]
  );

  return { lang, setLang, t };
}
