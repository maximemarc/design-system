/* Fonctions et constantes du kit Finance (hors composants, pour le rechargement à chaud). */

/** Lit un nombre saisi en français (« 1 250,5 ») ; null si la saisie n'en est pas un. */
export const lireNombre = (texte: string) => {
  const nettoye = texte.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
  if (!/^-?\d*(\.\d*)?$/.test(nettoye) || nettoye === '' || nettoye === '-') return null;
  const valeur = Number(nettoye);
  return Number.isFinite(valeur) ? valeur : null;
};

/** Écrit un nombre à la française, sans zéros inutiles (« 18,6 », « 10000 »). */
export const ecrire = (valeur: number, decimales: number) =>
  Number(valeur.toFixed(decimales)).toString().replace('.', ',');

export type DifficultyLevel = 'atteint' | 'bonne-voie' | 'atteignable' | 'difficile';

export const libellesDifficulteParDefaut: Record<DifficultyLevel, string> = {
  atteint: 'Atteint',
  'bonne-voie': 'En bonne voie',
  atteignable: 'Atteignable',
  difficile: 'Difficile',
};

/** Ordre fixe des couleurs de série (jamais recyclé) ; au-delà, regrouper dans « Autres ». */
export const couleursEmpilees = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
];

/** Ids reliant un onglet du contrôle segmenté (variante `tabs`) à son panneau. */
export const segmentTabId = (idBase: string, value: string | number) => `${idBase}-onglet-${value}`;
export const segmentPanelId = (idBase: string, value: string | number) => `${idBase}-panneau-${value}`;
