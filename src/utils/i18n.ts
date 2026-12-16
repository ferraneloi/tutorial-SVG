import ca from '../i18n/ca.json';
import es from '../i18n/es.json';

export type Lang = 'ca' | 'es';

const translations: Record<Lang, typeof ca> = { ca, es };

export function getLang(): Lang {
  if (typeof window === 'undefined') return 'ca';
  try {
    const saved = localStorage.getItem('svg_lang');
    if (saved === 'ca' || saved === 'es') return saved;
  } catch {
    // localStorage unavailable
  }
  return 'ca';
}

export function setLang(lang: Lang): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('svg_lang', lang);
    window.dispatchEvent(new CustomEvent('lang-changed', { detail: { lang } }));
  } catch {
    // localStorage unavailable
  }
}

export function t(key: string, lang?: Lang): string {
  const currentLang = lang || getLang();
  const dict = translations[currentLang] || translations.ca;
  const keys = key.split('.');
  let val: any = dict;
  for (const k of keys) {
    if (val && typeof val === 'object' && k in val) {
      val = val[k];
    } else {
      return key;
    }
  }
  return typeof val === 'string' ? val : key;
}

export function getTranslations(lang: Lang) {
  return translations[lang] || translations.ca;
}
