export type Lang = 'en' | 'hi' | 'es';

export function useI18n() {
  const lang: Lang = 'en';
  const setLang = (_l: Lang) => {};
  const t = (key: string) => key;
  return { lang, setLang, t } as const;
}
