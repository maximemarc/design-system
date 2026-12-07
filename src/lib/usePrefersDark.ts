import { useSyncExternalStore } from 'react';

const query = '(prefers-color-scheme: dark)';

function subscribe(onChange: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const media = window.matchMedia(query);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

/** Apparence choisie dans le système, lue une fois (valeur initiale d'un état, par exemple). */
export function prefersDark() {
  return typeof window !== 'undefined' && !!window.matchMedia?.(query).matches;
}

/**
 * Suit l'apparence du système, et ses changements en direct. À utiliser comme thème par
 * défaut, un choix explicite de la personne restant une simple surcharge :
 * `const dark = choice ?? usePrefersDark();`
 */
export function usePrefersDark() {
  return useSyncExternalStore(subscribe, prefersDark, () => false);
}
