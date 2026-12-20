import { type ReactNode } from 'react';
import { type LucideIcon } from 'lucide-react';
import { Sparkline } from '../finance/Sparkline';
import '../finance/sparkline.css';
import { AppIcon } from './AppIcon';
import { Skeleton } from './Skeleton';
import { Tile } from './Tile';
import { sensDe, type BentoSpan, type StatTileTrend } from './types';

export type StatTileState = 'ok' | 'loading' | 'down' | 'locked';

/**
 * Petit widget chiffré. Les états sans donnée restent explicites.
 *
 * Tendance (2.5.0, facultative) : courbe à droite de la valeur, ligne de variation (pastille
 * DeltaBadge + libellé) et note. La courbe ne porte jamais seule l'information : la variation reste
 * écrite. Tendance, variation et note ne s'affichent qu'à l'état `ok`.
 */
export function StatTile({
  label,
  value,
  caption,
  state = 'ok',
  src,
  icon,
  span = 3,
  lockedCaption = 'Accès restreint',
  courbe,
  libelleCourbe,
  inverse = false,
  variation,
  libelleVariation,
  note,
}: {
  label: string;
  value: string;
  caption?: string;
  state?: StatTileState;
  src?: string;
  icon?: LucideIcon;
  span?: BentoSpan;
  lockedCaption?: string;
  /** Série de la courbe (Sparkline) ; les trous (null) la coupent, moins de deux valeurs : pas de courbe. */
  courbe?: (number | null)[];
  /** Nom accessible de la courbe (« Sur 12 mois : de 41 200 € à 47 120 € ») ; absent, elle est décorative. */
  libelleCourbe?: string;
  /** Une hausse est une mauvaise nouvelle (dettes, dépenses) : la courbe prend la teinte opposée. */
  inverse?: boolean;
  /** Pastille de variation (DeltaBadge, avec le même `inverse`). */
  variation?: ReactNode;
  /** Ce à quoi la variation se compare (« depuis novembre »). */
  libelleVariation?: string;
  /** Note libre sous la variation. */
  note?: ReactNode;
}) {
  const ok = state === 'ok';
  const sens = courbe ? sensDe(courbe) : 'neutre';
  const ton: StatTileTrend = !inverse || sens === 'neutre' ? sens : sens === 'hausse' ? 'baisse' : 'hausse';
  const avecCourbe = ok && courbe !== undefined;
  const valeur = (
    <p className={`stat-tile-value is-${state}`}>
      {state === 'locked' ? '—' : state === 'down' ? 'Hors ligne' : value}
    </p>
  );
  const legende = state === 'locked' ? lockedCaption : state === 'down' ? 'Pas de données' : caption;
  return (
    <Tile
      tone={state === 'locked' ? 'locked' : 'default'}
      span={span}
      className="stat-tile"
      aria-busy={state === 'loading'}
    >
      <div className="stat-tile-head">
        <AppIcon label={label} src={src} icon={icon} size="sm" locked={state !== 'ok'} />
        <span>{label}</span>
      </div>
      <div>
        {state === 'loading' ? (
          <>
            <Skeleton width="60%" height={28} />
            <p className="stat-tile-caption">Chargement…</p>
          </>
        ) : (
          <>
            {avecCourbe ? (
              <div className="stat-tile-figure">
                {valeur}
                <Sparkline
                  valeurs={courbe}
                  ton={ton}
                  libelle={libelleCourbe}
                  largeur={88}
                  hauteur={30}
                  className="stat-tile-sparkline"
                />
              </div>
            ) : (
              valeur
            )}
            {legende && <p className="stat-tile-caption">{legende}</p>}
            {ok && (variation || libelleVariation) && (
              <p className="stat-tile-delta">
                {variation}
                {libelleVariation && <span className="stat-tile-delta-label">{libelleVariation}</span>}
              </p>
            )}
            {ok && note && <p className="stat-tile-note">{note}</p>}
          </>
        )}
      </div>
    </Tile>
  );
}
