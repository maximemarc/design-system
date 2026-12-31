import { createContext, useContext } from 'react';

export type Locale = 'fr' | 'en';

const LocaleContext = createContext<Locale>('fr');

/**
 * Langue des textes que les composants écrivent eux-mêmes (« Fermer », « Succès », conseils du mot
 * de passe…) : `<LocaleProvider value="en">` autour de l'application. Sans fournisseur : français.
 * Les textes reçus en props ne sont pas concernés : c'est à l'application de les traduire.
 */
export const LocaleProvider = LocaleContext.Provider;

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

/** Textes d'un composant dans la langue courante : `useMessages({ fr: {…}, en: {…} })`. */
export function useMessages<T>(messages: Record<Locale, T>): T {
  return messages[useContext(LocaleContext)];
}
