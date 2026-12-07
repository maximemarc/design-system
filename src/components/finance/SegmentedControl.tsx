import { useRef, type KeyboardEvent } from 'react';
import { segmentPanelId, segmentTabId } from './helpers';

export type SegmentedOption<T extends string | number> = {
  value: T;
  /** Texte du segment, court (« 1A »). */
  label: string;
  /** Nom complet (« 1 an ») : ajouté au nom accessible et en infobulle. */
  description?: string;
};

/**
 * - `toggle` (par défaut) : boutons à bascule (`aria-pressed`) dans un `role="group"` nommé ;
 *   chaque segment est dans l'ordre de tabulation.
 * - `radio` : groupe radio (`role="radiogroup"`) ; un seul segment dans l'ordre de tabulation,
 *   les flèches, Début et Fin passent aux autres et les choisissent.
 * - `tabs` : liste d'onglets (`role="tablist"`), même clavier que `radio` ; avec `idBase`, chaque
 *   onglet porte l'id `segmentTabId(idBase, valeur)` et contrôle `segmentPanelId(idBase, valeur)`.
 */
export type SegmentedVariant = 'toggle' | 'radio' | 'tabs';

export type SegmentedControlProps<T extends string | number> = {
  /** Nom du groupe, lu par les lecteurs d'écran. */
  label: string;
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  variant?: SegmentedVariant;
  /** Préfixe des ids d'onglets et de panneaux (variante `tabs`). */
  idBase?: string;
  /** Occupe toute la largeur, segments de même taille. */
  block?: boolean;
  /** `small` : 32 px de haut (44 px sur écran tactile), texte de 12 px. */
  size?: 'small' | 'normal';
  className?: string;
};

/**
 * Contrôle segmenté : quelques choix exclusifs côte à côte (périodes, modes, onglets). Trois
 * sémantiques selon `variant` (boutons à bascule par défaut, radio, onglets), un seul rendu.
 * Cibles de 44 px sur écran tactile ; sur téléphone, le contrôle prend toute la largeur et défile
 * dans son cadre s'il ne tient pas, jamais la page.
 */
export function SegmentedControl<T extends string | number>({
  label,
  options,
  value,
  onChange,
  variant = 'toggle',
  idBase,
  block = false,
  size = 'normal',
  className,
}: SegmentedControlProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const roving = variant !== 'toggle';
  const tabs = variant === 'tabs';

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    if (!roving) return;
    const last = options.length - 1;
    const next =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? index === last
          ? 0
          : index + 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? index === 0
            ? last
            : index - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    onChange(options[next].value);
    refs.current[next]?.focus();
  };

  const classes = ['segmented-control', `segmented-control-${size}`, block ? 'is-block' : '', className ?? '']
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={classes}
      role={tabs ? 'tablist' : variant === 'radio' ? 'radiogroup' : 'group'}
      aria-label={label}
    >
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={String(option.value)}
            ref={element => {
              refs.current[index] = element;
            }}
            type="button"
            className="segmented-control-option"
            role={tabs ? 'tab' : variant === 'radio' ? 'radio' : undefined}
            id={tabs && idBase ? segmentTabId(idBase, option.value) : undefined}
            aria-controls={tabs && idBase ? segmentPanelId(idBase, option.value) : undefined}
            aria-pressed={roving ? undefined : selected}
            aria-checked={variant === 'radio' ? selected : undefined}
            aria-selected={tabs ? selected : undefined}
            aria-label={option.description ? `${option.label} (${option.description})` : undefined}
            title={option.description}
            tabIndex={roving ? (selected ? 0 : -1) : undefined}
            onClick={() => onChange(option.value)}
            onKeyDown={event => onKeyDown(event, index)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
