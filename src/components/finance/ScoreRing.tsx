import { useMessages } from '@/lib/locale';

const textes = { fr: { sur: 'sur' }, en: { sur: 'out of' } };

/**
 * Anneau de score (« 6/10 ») : la note est écrite au centre et dans le nom accessible ; l'arc et
 * sa teinte ne font que la doubler.
 */
export function ScoreRing({
  note,
  max = 10,
  libelle,
  ton = 'neutre',
  taille = 64,
}: {
  note: number;
  max?: number;
  /** Nom accessible (« Diversification sectorielle : 6 sur 10 ») ; par défaut « note sur max ». */
  libelle?: string;
  ton?: 'bon' | 'moyen' | 'faible' | 'neutre';
  taille?: number;
}) {
  const t = useMessages(textes);
  const epaisseur = 6;
  const rayon = (taille - epaisseur) / 2;
  const circonference = 2 * Math.PI * rayon;
  const part = Math.max(0, Math.min(1, note / max));
  return (
    <span
      className={`score-ring is-${ton}`}
      style={{ width: taille, height: taille }}
      role="img"
      aria-label={libelle ?? `${note} ${t.sur} ${max}`}
    >
      <svg width={taille} height={taille} aria-hidden="true">
        <circle
          className="score-ring-track"
          cx={taille / 2}
          cy={taille / 2}
          r={rayon}
          strokeWidth={epaisseur}
        />
        {part > 0 && (
          <circle
            className="score-ring-value"
            cx={taille / 2}
            cy={taille / 2}
            r={rayon}
            strokeWidth={epaisseur}
            strokeDasharray={`${circonference * part} ${circonference}`}
            transform={`rotate(-90 ${taille / 2} ${taille / 2})`}
          />
        )}
      </svg>
      <span className="score-ring-text" aria-hidden="true">
        <strong>{note}</strong>/{max}
      </span>
    </span>
  );
}
