const pourcent = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 2 });
const nombre = new Intl.NumberFormat('fr-FR');

/**
 * Pastille de variation : montant signé, puis flèche et pourcentage. Hausse en vert, baisse en rouge,
 * mais le sens est toujours porté aussi par le signe et la flèche (jamais par la couleur seule).
 */
export function DeltaBadge({
  montant,
  relative,
  format = valeur => nombre.format(valeur),
  formatRelatif = valeur => pourcent.format(valeur),
  inverse = false,
  className,
}: {
  /** Écart signé (dans l'unité de format). */
  montant: number;
  /** Écart relatif (0,05 = 5 %) ; null ou absent : pas de pourcentage. */
  relative?: number | null;
  /** Formate la valeur absolue du montant (le signe est ajouté ici). */
  format?: (valeur: number) => string;
  formatRelatif?: (valeur: number) => string;
  /** Une hausse est une mauvaise nouvelle (dettes, dépenses) : couleurs inversées, signes inchangés. */
  inverse?: boolean;
  className?: string;
}) {
  const sens = montant > 0 ? 'hausse' : montant < 0 ? 'baisse' : 'stable';
  const ton = sens === 'stable' ? 'neutre' : (sens === 'hausse') !== inverse ? 'bon' : 'mauvais';
  const signe = montant > 0 ? '+' : montant < 0 ? '−' : '';
  return (
    <span className={`delta-badge is-${ton}${className ? ` ${className}` : ''}`}>
      <span className="delta-badge-amount">
        {signe}
        {format(Math.abs(montant))}
      </span>
      {relative !== null && relative !== undefined && (
        <span className="delta-badge-pill">
          <span aria-hidden="true">{sens === 'hausse' ? '▲' : sens === 'baisse' ? '▼' : '='}</span>
          <span className="sr-only">{sens === 'stable' ? 'stable' : `en ${sens} de`}</span>
          {formatRelatif(Math.abs(relative))}
        </span>
      )}
    </span>
  );
}
