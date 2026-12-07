import { type CSSProperties, type ElementType, type ReactNode } from 'react';

export type BarListItem = {
  cle: string;
  label: string;
  /** Valeur affichée, déjà formatée (« 1 250 € »). */
  valeur: string;
  /** Part de la barre, de 0 à 1. */
  part: number;
  /** Part affichée (« 32 % ») ; masquée si absente. */
  partTexte?: string;
  /** Précision sous la barre (« De 11 601 € à 29 579 € par part »). */
  detail?: ReactNode;
  /** Icône décorative à gauche (masquée aux lecteurs d'écran). */
  icone?: ReactNode;
  /** Couleur de la barre et de sa pastille (identité partagée avec un anneau voisin). */
  couleur?: string;
  /** false : élément affiché mais pas cliquable, même si la liste l'est. */
  selectionnable?: boolean;
  /** Lien de l'élément : la ligne devient un lien plutôt qu'un bouton. */
  href?: string;
};

/** Barre de part seule (en-tête de groupe…), même rendu que dans la liste. */
export function ShareBar({
  part,
  couleur,
  className,
}: {
  part: number;
  couleur?: string;
  className?: string;
}) {
  return (
    <span
      className={`share-bar${className ? ` ${className}` : ''}`}
      style={
        {
          '--share': `${Math.max(0, Math.min(1, part)) * 100}%`,
          ...(couleur ? { '--share-color': couleur } : {}),
        } as CSSProperties
      }
      aria-hidden="true"
    />
  );
}

/**
 * Liste à barres horizontales : lisible avec beaucoup de catégories, là où un anneau s'arrête à
 * trois couleurs. Les éléments peuvent être cliquables (onSelect, bouton à bascule si `selection`
 * est fourni) ou des liens (href, rendus avec le composant `lien`, un <a> par défaut).
 */
export function BarList({
  titre,
  items,
  onSelect,
  selection,
  libelleAction,
  lien: Lien = 'a',
  className,
}: {
  /** Nom de la liste, lu par les lecteurs d'écran. */
  titre: string;
  items: BarListItem[];
  onSelect?: (cle: string) => void;
  /** Élément choisi (filtre actif) ; fourni, les boutons portent aria-pressed. */
  selection?: string | null;
  /** Nom accessible d'un élément cliquable (« Filtrer sur Europe ») ; par défaut son libellé et sa valeur. */
  libelleAction?: (item: BarListItem) => string;
  /** Composant de lien (Link du routeur…) pour les éléments avec href. */
  lien?: ElementType;
  className?: string;
}) {
  return (
    <ul className={`bar-list${className ? ` ${className}` : ''}`} role="list" aria-label={titre}>
      {items.map(item => {
        const contenu = (
          <>
            {item.icone && (
              <span className="bar-list-icon" aria-hidden="true">
                {item.icone}
              </span>
            )}
            <span className="bar-list-body">
              <span className="bar-list-head">
                {item.couleur && (
                  <span className="bar-list-swatch" style={{ background: item.couleur }} aria-hidden="true" />
                )}
                <span className="bar-list-label">{item.label}</span>
                {item.partTexte && <span className="bar-list-share">{item.partTexte}</span>}
                <strong className="bar-list-value">{item.valeur}</strong>
              </span>
              <ShareBar part={item.part} couleur={item.couleur} />
              {item.detail && <span className="bar-list-detail">{item.detail}</span>}
            </span>
          </>
        );
        const nom = libelleAction?.(item);
        const actif = selection === item.cle;
        if (item.href && item.selectionnable !== false) {
          return (
            <li key={item.cle}>
              <Lien className="bar-list-item is-interactive" href={item.href} aria-label={nom}>
                {contenu}
              </Lien>
            </li>
          );
        }
        if (onSelect && item.selectionnable !== false) {
          return (
            <li key={item.cle}>
              <button
                type="button"
                className={`bar-list-item is-interactive${actif ? ' is-selected' : ''}`}
                aria-pressed={selection === undefined ? undefined : actif}
                aria-label={nom}
                onClick={() => onSelect(item.cle)}
              >
                {contenu}
              </button>
            </li>
          );
        }
        return (
          <li key={item.cle}>
            <div className="bar-list-item">{contenu}</div>
          </li>
        );
      })}
    </ul>
  );
}
