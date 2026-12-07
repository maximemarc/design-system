import { type ReactNode } from 'react';

export type KeyFigure = {
  cle: string;
  label: string;
  /** Valeur déjà formatée. */
  valeur: ReactNode;
  /** Précision sous la valeur (« pour 60 000 € versés »). */
  note?: ReactNode;
  /** Met la valeur en avant (chiffre principal du groupe). */
  principal?: boolean;
};

/** Chiffres clés en grille : libellé, grande valeur, précision. Liste de définitions accessible. */
export function KeyFigures({ items, colonnes = 3 }: { items: KeyFigure[]; colonnes?: 2 | 3 | 4 }) {
  return (
    <dl className={`key-figures key-figures-${colonnes}`}>
      {items.map(item => (
        <div key={item.cle} className={item.principal ? 'is-principal' : undefined}>
          <dt>{item.label}</dt>
          <dd>
            {item.valeur}
            {item.note && <small>{item.note}</small>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
