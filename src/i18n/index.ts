import en from './en.json';
import ar from './ar.json';

export const languages = { fr: 'Français', en: 'English', ar: 'العربية' } as const;
export type Language = keyof typeof languages;
const storageKey = 'terracity.language';
function readLanguage(): Language {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'en' || saved === 'ar') return saved;
  } catch { /* Stockage privé indisponible. */ }
  return 'fr';
}
export const language = readLanguage();
const catalogs: Record<'ar' | 'en', typeof en> = { en, ar };

export function tr(key: keyof typeof en, ...values: (string | number)[]): string {
  const pattern = language === 'fr' ? key : catalogs[language][key];
  let index = 0;
  return pattern.replaceAll('{}', () => String(values[index++])).replaceAll('&apos;', "'");
}

if (typeof document !== 'undefined') {
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  document.title = 'TerraCity Idle';
}

// Les définitions des bâtiments et les formateurs sont construits au chargement.
// Le choix se fait depuis l’accueil, où la ville est déjà en pause et sauvegardée.
export function changeLanguage(next: Language) {
  if (next === language) return;
  localStorage.setItem(storageKey, next);
  window.location.reload();
}