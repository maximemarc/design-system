import { type ReactNode } from 'react';

/**
 * En-tête de graphique d'évolution : titre et commandes (période…) sur une ligne, puis la date, la
 * grande valeur, et la variation (pastille DeltaBadge) avec ce à quoi elle se compare.
 */
export function ChartHeader({
  titre,
  actions,
  date,
  valeur,
  variation,
  libelleVariation,
}: {
  /** Titre de la tuile, avec son niveau de titre (<h2>…). */
  titre?: ReactNode;
  /** Commandes à droite du titre (sélecteur de période…). */
  actions?: ReactNode;
  /** Date de la valeur (« 7 déc. 2026 »). */
  date?: string;
  /** Valeur mise en avant, déjà formatée ; sans elle, l'en-tête se réduit au titre et aux commandes. */
  valeur?: string;
  /** Pastille de variation (DeltaBadge). */
  variation?: ReactNode;
  /** « Variation depuis janvier 2026 ». */
  libelleVariation?: string;
}) {
  return (
    <div className="chart-header">
      {(titre || actions) && (
        <div className="chart-header-top">
          {titre}
          {actions && <div className="chart-header-actions">{actions}</div>}
        </div>
      )}
      {valeur && (
        <div className="chart-header-figure">
          {date && <p className="chart-header-date">{date}</p>}
          <p className="chart-header-value">{valeur}</p>
          {(variation || libelleVariation) && (
            <p className="chart-header-delta">
              {variation}
              {libelleVariation && <span className="chart-header-delta-label">{libelleVariation}</span>}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
