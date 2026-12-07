import { type ReactNode } from 'react';

export type GoalCardDetail = { label: string; valeur: ReactNode };

/**
 * Carte d'objectif : nom, échéance, pastille, barre de progression du montant actuel vers la cible,
 * puis quelques chiffres. Les montants arrivent déjà formatés (mode discret compris).
 */
export function GoalCard({
  titre,
  niveauTitre = 3,
  sousTitre,
  pastille,
  actuel,
  cible,
  progression,
  libelleProgression = 'Progression',
  details = [],
  actions,
  note,
}: {
  titre: string;
  niveauTitre?: 2 | 3 | 4;
  /** « Dans 7 mois · juin 2027 ». */
  sousTitre?: ReactNode;
  /** Pastille de difficulté. */
  pastille?: ReactNode;
  /** Montant réuni, formaté. */
  actuel: string;
  /** Montant visé, formaté. */
  cible: string;
  /** Part réunie, entre 0 et 1. */
  progression: number;
  libelleProgression?: string;
  details?: GoalCardDetail[];
  /** Boutons (modifier, supprimer…). */
  actions?: ReactNode;
  /** Remarque sous les chiffres. */
  note?: ReactNode;
}) {
  const Titre = `h${niveauTitre}` as const;
  const part = Math.max(0, Math.min(1, progression));
  const pourcent = Math.round(part * 100);
  return (
    <article className="goal-card">
      <header className="goal-card-head">
        <div className="goal-card-title">
          <Titre className="goal-card-name">{titre}</Titre>
          {pastille}
        </div>
        {actions && <div className="goal-card-actions">{actions}</div>}
      </header>
      {sousTitre && <p className="goal-card-subtitle">{sousTitre}</p>}
      <div className="goal-card-amounts">
        <span className="goal-card-current">{actuel}</span>
        <span className="goal-card-target">{cible}</span>
      </div>
      <div
        className="goal-card-bar"
        role="progressbar"
        aria-label={`${libelleProgression} : ${titre}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pourcent}
        aria-valuetext={`${pourcent} %`}
      >
        <span className="goal-card-fill" style={{ width: `${part * 100}%` }} />
      </div>
      {details.length > 0 && (
        <dl className="goal-card-details">
          {details.map(detail => (
            <div key={detail.label}>
              <dt>{detail.label}</dt>
              <dd>{detail.valeur}</dd>
            </div>
          ))}
        </dl>
      )}
      {note && <p className="goal-card-note">{note}</p>}
    </article>
  );
}
