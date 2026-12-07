export type LegendPill = {
  label: string;
  /** Valeur déjà formatée (« 33 113 € »). */
  valeur: string;
  /** Couleur de la série qu'elle nomme (var(--chart-1)…). */
  couleur: string;
};

/**
 * Pastilles « nom + valeur » : légende chiffrée d'un graphique (parts d'un total, séries d'un
 * empilement). La couleur n'est qu'un repère : le nom est toujours écrit à côté.
 */
export function LegendPills({ items, libelle = 'Légende' }: { items: LegendPill[]; libelle?: string }) {
  return (
    <ul className="ds-legend-pills" aria-label={libelle}>
      {items.map(item => (
        <li key={item.label} className="ds-legend-pill">
          <span className="ds-legend-pill-key" style={{ background: item.couleur }} aria-hidden="true" />
          <span>{item.label}</span>
          <strong>{item.valeur}</strong>
        </li>
      ))}
    </ul>
  );
}
