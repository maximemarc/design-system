import { type ReactNode } from 'react';

export type ActionCardTone = 'priority' | 'neutral' | 'celebration';

/** Carte « à faire maintenant » : un constat chiffré et l'action qui y répond. */
export function ActionCard({
  tone = 'neutral',
  kicker,
  title,
  detail,
  action,
}: {
  tone?: ActionCardTone;
  /** Catégorie courte, affichée avec une pastille de couleur (jamais la couleur seule). */
  kicker: string;
  title: string;
  detail?: string;
  /** Bouton ou lien qui résout la carte. */
  action?: ReactNode;
}) {
  return (
    <article className={`action-card tone-${tone}`}>
      <span className="action-card-kicker">
        <span className="action-card-dot" aria-hidden="true" />
        {kicker}
      </span>
      <h3>{title}</h3>
      {detail && <p>{detail}</p>}
      {action && <div className="action-card-action">{action}</div>}
    </article>
  );
}

export type ActivityTone = 'positive' | 'negative' | 'neutral';
export type ActivityItem = {
  id: string;
  tone?: ActivityTone;
  text: ReactNode;
  time: string;
  detail?: string;
};

/**
 * Fil d'activité. `live` affiche « En direct » et annonce les nouveaux éléments
 * aux lecteurs d'écran (aria-live poli).
 */
export function ActivityFeed({
  title,
  items,
  live = false,
  emptyLabel = 'Rien pour le moment.',
}: {
  title: string;
  items: ActivityItem[];
  live?: boolean;
  emptyLabel?: string;
}) {
  return (
    <section className="activity-feed" aria-label={title}>
      <div className="activity-feed-head">
        <h3>{title}</h3>
        {live && (
          <span className="activity-feed-live">
            <span aria-hidden="true" />
            En direct
          </span>
        )}
      </div>
      {items.length ? (
        <ol aria-live={live ? 'polite' : undefined}>
          {items.map(item => (
            <li key={item.id} className={`tone-${item.tone ?? 'neutral'}`}>
              <span className="activity-feed-dot" aria-hidden="true" />
              <div>
                <p>{item.text}</p>
                <p className="activity-feed-meta">
                  {item.time}
                  {item.detail && ` · ${item.detail}`}
                </p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="activity-feed-meta">{emptyLabel}</p>
      )}
    </section>
  );
}
