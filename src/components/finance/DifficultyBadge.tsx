import { AlertTriangle, CheckCircle2, CircleCheckBig, TrendingUp } from 'lucide-react';
import { libellesDifficulteParDefaut, type DifficultyLevel } from './helpers';

export type { DifficultyLevel };

const icones = {
  atteint: CircleCheckBig,
  'bonne-voie': CheckCircle2,
  atteignable: TrendingUp,
  difficile: AlertTriangle,
};

/**
 * Pastille de difficulté d'un objectif : une icône et un mot, la couleur ne fait que doubler
 * l'information. `explication` s'affiche en infobulle et se lit après le libellé.
 */
export function DifficultyBadge({
  niveau,
  libelles = libellesDifficulteParDefaut,
  explication,
}: {
  niveau: DifficultyLevel;
  libelles?: Record<DifficultyLevel, string>;
  explication?: string;
}) {
  const Icone = icones[niveau];
  return (
    <span className={`difficulty-badge is-${niveau}`} title={explication}>
      <Icone size={12} aria-hidden="true" />
      {libelles[niveau]}
      {explication && <span className="sr-only"> : {explication}</span>}
    </span>
  );
}
