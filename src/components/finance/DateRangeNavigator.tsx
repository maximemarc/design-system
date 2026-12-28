import { useId, useRef } from 'react';
import { usePresence } from '@/lib/presence';
import { SegmentedControl, type SegmentedOption } from './SegmentedControl';

/**
 * Navigation de période : flèches précédente / suivante autour de la plage affichée en clair,
 * raccourcis (1M, 3M, 1A, Personnalisé) et, en mode personnalisé, deux champs de date.
 */
export function DateRangeNavigator<T extends string>({
  plage,
  onPrecedent,
  onSuivant,
  libellePrecedent = 'Période précédente',
  libelleSuivant = 'Période suivante',
  raccourcis,
  raccourci,
  onRaccourci,
  perso,
  personnalise,
  libelleRaccourcis = 'Durée de la période',
  libelleDebut = 'Du',
  libelleFin = 'Au',
  libellePlage = 'Période affichée',
}: {
  /** Plage en clair (« 1 déc. 2026 – 31 déc. 2026 »). */
  plage: string;
  onPrecedent: () => void;
  onSuivant: () => void;
  libellePrecedent?: string;
  libelleSuivant?: string;
  raccourcis: SegmentedOption<T>[];
  raccourci: T;
  onRaccourci: (valeur: T) => void;
  /** Valeur du raccourci « Personnalisé » : ses deux champs de date s'affichent quand il est choisi. */
  perso: T;
  personnalise: {
    debut: string;
    fin: string;
    onChange: (debut: string, fin: string) => void;
    /** Message d'erreur (fin avant début…). */
    erreur?: string;
  };
  libelleRaccourcis?: string;
  libelleDebut?: string;
  libelleFin?: string;
  libellePlage?: string;
}) {
  const id = useId();
  const dates = useRef<HTMLDivElement>(null);
  const presence = usePresence(raccourci === perso, dates);
  return (
    <div className="date-range-nav">
      <div className="date-range-nav-row">
        <div className="date-range-nav-arrows">
          <button
            type="button"
            className="date-range-nav-arrow"
            aria-label={libellePrecedent}
            onClick={onPrecedent}
          >
            <span aria-hidden="true">‹</span>
          </button>
          <p className="date-range-nav-label" aria-live="polite">
            <span className="sr-only">{libellePlage} : </span>
            {plage}
          </p>
          <button
            type="button"
            className="date-range-nav-arrow"
            aria-label={libelleSuivant}
            onClick={onSuivant}
          >
            <span aria-hidden="true">›</span>
          </button>
        </div>
        <SegmentedControl
          label={libelleRaccourcis}
          options={raccourcis}
          value={raccourci}
          onChange={onRaccourci}
          size="small"
        />
      </div>
      {presence.mounted && (
        <div ref={dates} className="date-range-nav-custom" data-closing={presence.closing || undefined}>
          <div className="date-range-nav-field">
            <label htmlFor={`${id}-debut`}>{libelleDebut}</label>
            <input
              id={`${id}-debut`}
              type="date"
              value={personnalise.debut}
              aria-invalid={personnalise.erreur ? true : undefined}
              aria-describedby={personnalise.erreur ? `${id}-erreur` : undefined}
              onChange={event => personnalise.onChange(event.target.value, personnalise.fin)}
            />
          </div>
          <div className="date-range-nav-field">
            <label htmlFor={`${id}-fin`}>{libelleFin}</label>
            <input
              id={`${id}-fin`}
              type="date"
              value={personnalise.fin}
              aria-invalid={personnalise.erreur ? true : undefined}
              aria-describedby={personnalise.erreur ? `${id}-erreur` : undefined}
              onChange={event => personnalise.onChange(personnalise.debut, event.target.value)}
            />
          </div>
          {personnalise.erreur && (
            <p id={`${id}-erreur`} className="date-range-nav-error" role="alert">
              {personnalise.erreur}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
