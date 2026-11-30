'use client';

import { useState, useEffect, useCallback } from 'react';
import translations from '../i18n/translations.json';

export type Lang = 'en' | 'hi' | 'es';
export type LangCode = 'EN' | 'HI' | 'ES';

export interface UseI18nResult {
  lang: LangCode;
  setLang: (l: LangCode | Lang) => void;
  t: (key: string) => string;
}

function normalizeLangCode(value: string | null | undefined): LangCode {
  const lower = (value ?? '').toLowerCase();
  if (lower.startsWith('hi')) return 'HI';
  if (lower.startsWith('es')) return 'ES';
  return 'EN';
}

/**
 * Unified SSR-safe i18n hook compatible with both uppercase LangCode ('EN'|'HI'|'ES')
 * and lowercase Lang ('en'|'hi'|'es') callers.
 */
export function useI18n(): UseI18nResult {
  const [lang, setLangState] = useState<LangCode>('EN');

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem('m3_lang');
      if (stored && ['en', 'hi', 'es', 'EN', 'HI', 'ES'].includes(stored)) {
        setLangState(normalizeLangCode(stored));
        return;
      }
      setLangState(normalizeLangCode(window.navigator.language));
    } catch {
      // Ignore storage failures
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem('m3_lang', lang.toLowerCase());
    } catch {
      // Ignore storage failures
    }
  }, [lang]);

  const setLang = useCallback((next: LangCode | Lang) => {
    setLangState(normalizeLangCode(next));
  }, []);

  const t = useCallback(
    (key: string): string => {
      const lowerKey = lang.toLowerCase() as Lang;
      const parts = key.split('.');
      const lookup = (obj: unknown): unknown =>
        parts.reduce<unknown>(
          (acc, part) =>
            acc && typeof acc === 'object' && part in acc
              ? (acc as Record<string, unknown>)[part]
              : undefined,
          obj
        );
      const dict = translations as Record<Lang, unknown>;
      const value = lookup(dict[lowerKey]) ?? lookup(dict.en);
      return typeof value === 'string' ? value : key;
    },
    [lang]
  );

  return { lang, setLang, t };
}
