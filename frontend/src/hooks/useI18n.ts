'use client';

import { useCallback, useState } from 'react';

export type LangCode = 'EN' | 'HI' | 'ES';

export interface UseI18nResult {
  lang: LangCode;
  setLang: (l: LangCode) => void;
  t: (key: string) => string;
}

export function useI18n(): UseI18nResult {
  const [lang, setLang] = useState<LangCode>('EN');

  const t = useCallback((key: string) => key, []);

  return { lang, setLang, t };
}
