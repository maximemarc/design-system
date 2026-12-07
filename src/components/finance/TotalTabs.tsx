import { useRef, type KeyboardEvent } from 'react';

export type TotalTab<T extends string> = {
  valeur: T;
  label: string;
  /** Total déjà formaté (« 1 570 € »), sous le libellé. */
  total?: string;
  /** Précision lue par les lecteurs d'écran (« 5 opérations »). */
  detail?: string;
};

/**
 * Onglets qui portent chacun un total (Entrées, Sorties…) et filtrent le panneau qu'ils
 * contrôlent. Motif d'onglets ARIA : flèches gauche et droite, Début, Fin ; activation immédiate.
 */
export function TotalTabs<T extends string>({
  onglets,
  valeur,
  onChange,
  libelle,
  panneau,
  className,
}: {
  onglets: TotalTab<T>[];
  valeur: T;
  onChange: (valeur: T) => void;
  /** Nom de la liste d'onglets. */
  libelle: string;
  /** id du panneau contrôlé (élément qui porte role="tabpanel"). */
  panneau: string;
  className?: string;
}) {
  const boutons = useRef<(HTMLButtonElement | null)[]>([]);
  const clavier = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const n = onglets.length;
    const cible =
      event.key === 'ArrowRight'
        ? (index + 1) % n
        : event.key === 'ArrowLeft'
          ? (index - 1 + n) % n
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? n - 1
              : null;
    if (cible === null) return;
    event.preventDefault();
    onChange(onglets[cible].valeur);
    boutons.current[cible]?.focus();
  };
  return (
    <div className={`total-tabs${className ? ` ${className}` : ''}`} role="tablist" aria-label={libelle}>
      {onglets.map((onglet, index) => {
        const actif = onglet.valeur === valeur;
        return (
          <button
            key={onglet.valeur}
            ref={element => {
              boutons.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${panneau}-onglet-${onglet.valeur}`}
            className="total-tabs-tab"
            aria-selected={actif}
            aria-controls={panneau}
            tabIndex={actif ? 0 : -1}
            onClick={() => onChange(onglet.valeur)}
            onKeyDown={event => clavier(event, index)}
          >
            <span className="total-tabs-label">{onglet.label}</span>
            {onglet.total && <span className="total-tabs-total">{onglet.total}</span>}
            {onglet.detail && <span className="sr-only">, {onglet.detail}</span>}
          </button>
        );
      })}
    </div>
  );
}
