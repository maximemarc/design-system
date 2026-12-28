import { useEffect, useId, useRef, useState } from 'react';
import { usePresence } from '@/lib/presence';

export type FilterMenuOption = { valeur: string; label: string };

/**
 * Filtre en pastille (« + Type ») : ouvre une liste de cases à cocher ; une fois choisi, la pastille
 * résume le filtre (« Type : Livret, PEA ») et offre un bouton pour le retirer. Échap ou un clic
 * ailleurs referment la liste.
 */
export function FilterMenu({
  libelle,
  options,
  selection,
  onChange,
  libelleRetirer = 'Retirer le filtre',
  libelleEffacer = 'Tout décocher',
  libelleFiltre = 'Filtre',
}: {
  libelle: string;
  options: FilterMenuOption[];
  selection: string[];
  onChange: (selection: string[]) => void;
  libelleRetirer?: string;
  libelleEffacer?: string;
  /** Début du nom accessible du bouton (« Filtre Type »), distinct d'un en-tête de colonne « Type ». */
  libelleFiltre?: string;
}) {
  const [ouvert, setOuvert] = useState(false);
  const racine = useRef<HTMLDivElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const liste = useRef<HTMLDivElement>(null);
  const presence = usePresence(ouvert, liste);
  const id = useId();

  useEffect(() => {
    if (!ouvert) return;
    const dehors = (event: PointerEvent) => {
      if (!racine.current?.contains(event.target as Node)) setOuvert(false);
    };
    document.addEventListener('pointerdown', dehors);
    return () => document.removeEventListener('pointerdown', dehors);
  }, [ouvert]);

  const choisis = options.filter(option => selection.includes(option.valeur));
  const resume =
    choisis.length === 0
      ? null
      : choisis.length <= 2
        ? choisis.map(option => option.label).join(', ')
        : `${choisis.length}`;
  const basculer = (valeur: string) =>
    onChange(selection.includes(valeur) ? selection.filter(item => item !== valeur) : [...selection, valeur]);

  return (
    <div
      ref={racine}
      className={`filter-menu${choisis.length ? ' is-active' : ''}`}
      onKeyDown={event => {
        if (event.key === 'Escape' && ouvert) {
          event.stopPropagation();
          setOuvert(false);
          bouton.current?.focus();
        }
      }}
    >
      <button
        ref={bouton}
        type="button"
        className="filter-menu-button"
        aria-expanded={ouvert}
        aria-controls={id}
        onClick={() => setOuvert(!ouvert)}
      >
        <span className="sr-only">{libelleFiltre} </span>
        {resume ? (
          <>
            {libelle} : <strong>{resume}</strong>
          </>
        ) : (
          <>
            <span aria-hidden="true">+</span> {libelle}
          </>
        )}
      </button>
      {choisis.length > 0 && (
        <button
          type="button"
          className="filter-menu-clear"
          aria-label={`${libelleRetirer} : ${libelle}`}
          onClick={() => onChange([])}
        >
          <span aria-hidden="true">×</span>
        </button>
      )}
      {presence.mounted && (
        <div ref={liste} id={id} className="filter-menu-popover" data-closing={presence.closing || undefined}>
          <fieldset>
            <legend className="sr-only">{libelle}</legend>
            {options.map(option => (
              <label key={option.valeur} className="filter-menu-option">
                <input
                  type="checkbox"
                  checked={selection.includes(option.valeur)}
                  onChange={() => basculer(option.valeur)}
                />
                {option.label}
              </label>
            ))}
          </fieldset>
          {choisis.length > 0 && (
            <button type="button" className="filter-menu-reset" onClick={() => onChange([])}>
              {libelleEffacer}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
