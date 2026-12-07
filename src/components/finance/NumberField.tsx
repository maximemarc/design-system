import { useId, type ReactNode } from 'react';
import { Info, Minus, Plus } from 'lucide-react';
import { ecrire, lireNombre as lire } from './helpers';

/** Lit « 1 234,5 », « 1234.5 » ; null si ce n'est pas un nombre. */
export type NumberFieldProps = {
  label: string;
  /** Texte saisi, tel quel : le champ ne réécrit jamais la saisie en cours. */
  value: string;
  onChange: (value: string) => void;
  /** Unité affichée dans le champ : « € », « % », « ans »… */
  unit?: string;
  /** Pas des boutons − et + (1 par défaut). */
  step?: number;
  min?: number;
  max?: number;
  /** Décimales gardées par les boutons − et + (0 par défaut). */
  decimals?: number;
  /** Aide toujours visible sous le champ. */
  hint?: ReactNode;
  /** Explication derrière l'icône ⓘ, lue aussi par les lecteurs d'écran. */
  info?: string;
  /** Message d'erreur : remplace l'aide et passe le champ en invalide. */
  error?: string;
  /** Libellés des boutons (lecteurs d'écran). */
  decrementLabel?: string;
  incrementLabel?: string;
  disabled?: boolean;
  /** Libellé lu par les lecteurs d'écran seulement (lignes d'un tableau de saisie). */
  hideLabel?: boolean;
};

/**
 * Champ numérique avec unité et boutons − / + : montants, taux, durées. Saisie libre (virgule ou
 * point) ; les boutons partent de la valeur lue, respectent min et max, et écrivent à la française.
 */
export function NumberField({
  label,
  value,
  onChange,
  unit,
  step = 1,
  min,
  max,
  decimals = 0,
  hint,
  info,
  error,
  decrementLabel = 'Diminuer',
  incrementLabel = 'Augmenter',
  disabled = false,
  hideLabel = false,
}: NumberFieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  const infoId = `${id}-info`;
  const actuel = lire(value);
  const borne = (valeur: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, valeur));
  const avancer = (sens: 1 | -1) => onChange(ecrire(borne((actuel ?? min ?? 0) + sens * step), decimals));
  const note = error ?? hint;
  const decrite = [note ? noteId : '', info ? infoId : ''].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`text-field ds-number-field ${error ? 'is-invalid' : ''}`}>
      {/* L'aide ⓘ reste hors du <label> : elle décrit le champ (aria-describedby) sans allonger son nom. */}
      <div className={`ds-number-field-label ${hideLabel ? 'sr-only' : ''}`}>
        <label className="field-label" htmlFor={id}>
          {label}
        </label>
        {info && (
          <span className="ds-number-field-info" title={info}>
            <Info size={14} aria-hidden="true" />
            <span id={infoId} className="sr-only">
              {info}
            </span>
          </span>
        )}
      </div>
      <div className="ds-number-field-control">
        <input
          id={id}
          className="text-field-control"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={decrite}
          onChange={event => onChange(event.target.value)}
          onKeyDown={event => {
            // Alt + flèche reste libre pour la page (déplacer une ligne, par exemple).
            if (!event.altKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
              event.preventDefault();
              avancer(event.key === 'ArrowUp' ? 1 : -1);
            }
          }}
        />
        {unit && (
          <span className="ds-number-field-unit" aria-hidden="true">
            {unit}
          </span>
        )}
        <span className="ds-number-field-steps">
          <button
            type="button"
            className="icon-button"
            aria-label={`${decrementLabel} ${label}`}
            onClick={() => avancer(-1)}
            disabled={disabled || (min !== undefined && actuel !== null && actuel <= min)}
          >
            <Minus size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={`${incrementLabel} ${label}`}
            onClick={() => avancer(1)}
            disabled={disabled || (max !== undefined && actuel !== null && actuel >= max)}
          >
            <Plus size={14} aria-hidden="true" />
          </button>
        </span>
      </div>
      {note && (
        <p id={noteId} className="text-field-note">
          {note}
        </p>
      )}
    </div>
  );
}
