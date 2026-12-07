import { type CSSProperties, type ReactNode } from 'react';

export type TargetBarItem = {
  cle: string;
  label: string;
  /** Réalisé et repère (budget, objectif), dans la même unité. */
  valeur: number;
  cible: number;
  /** « 320 € sur 300 € ». */
  texte: string;
  /** Message sous la barre (« Dépassé de 20 € »), écrit en clair. */
  message?: string;
  etat?: 'ok' | 'proche' | 'depasse';
  icone?: ReactNode;
};

/**
 * Barres réalisé contre repère : la barre se remplit jusqu'au repère (trait vertical), puis le
 * dépassement continue au-delà, en couleur d'alerte. L'état est toujours écrit (texte et icône
 * fournis par l'appelant), jamais porté par la seule couleur.
 */
export function TargetBar({
  titre,
  items,
  iconeDepasse,
  libelleRepere = 'Repère',
}: {
  titre: string;
  items: TargetBarItem[];
  /** Icône décorative placée devant le message d'un élément dépassé. */
  iconeDepasse?: ReactNode;
  libelleRepere?: string;
}) {
  const echelle = Math.max(1, ...items.map(item => Math.max(item.valeur, item.cible)));
  return (
    <ul className="target-bar" role="list" aria-label={titre}>
      {items.map(item => {
        const etat = item.etat ?? (item.valeur > item.cible ? 'depasse' : 'ok');
        const style = {
          '--target-fill': `${(Math.min(item.valeur, item.cible) / echelle) * 100}%`,
          '--target-over': `${(Math.max(0, item.valeur - item.cible) / echelle) * 100}%`,
          '--target-mark': `${(item.cible / echelle) * 100}%`,
        } as CSSProperties;
        return (
          <li key={item.cle} className={`target-bar-item is-${etat}`}>
            <span className="target-bar-head">
              {item.icone && (
                <span className="target-bar-icon" aria-hidden="true">
                  {item.icone}
                </span>
              )}
              <span className="target-bar-label">{item.label}</span>
              <strong className="target-bar-value">{item.texte}</strong>
            </span>
            <span className="target-bar-track" style={style} aria-hidden="true">
              <span className="target-bar-fill" />
              <span className="target-bar-over" />
              <span className="target-bar-mark" title={libelleRepere} />
            </span>
            {item.message && (
              <span className="target-bar-message">
                {etat === 'depasse' && iconeDepasse && <span aria-hidden="true">{iconeDepasse}</span>}
                {item.message}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
