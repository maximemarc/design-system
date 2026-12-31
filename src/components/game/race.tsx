import { useEffect, useState, type CSSProperties } from 'react';
import { Check, Copy } from 'lucide-react';
import { useMessages } from '@/lib/locale';
import { IconSwap } from '@/components/micro';
import { Badge, Button } from '@/components/ui';

const messages = {
  fr: {
    rank: (rank: number) => (rank === 1 ? '1er' : `${rank}e`),
    you: 'Toi',
    copy: 'Copier le code',
    copied: 'Code copié',
  },
  en: {
    rank: (rank: number) => {
      const tens = rank % 100;
      const suffix = tens >= 11 && tens <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][rank % 10] ?? 'th');
      return `${rank}${suffix}`;
    },
    you: 'You',
    copy: 'Copy the code',
    copied: 'Code copied',
  },
};

/** Rang d'un classement. Les trois premiers ressortent ; le chiffre est toujours écrit. */
export function RankBadge({ rank }: { rank: number }) {
  const t = useMessages(messages);
  return (
    <span className="rank-badge" data-rank={rank <= 3 ? rank : undefined}>
      <span aria-hidden="true">{rank}</span>
      <span className="sr-only">{t.rank(rank)}</span>
    </span>
  );
}

export type RaceLane = {
  id: string;
  name: string;
  /** Avancement, de 0 à 100. */
  progress: number;
  /** Vitesse, temps… déjà formaté. */
  detail?: string;
  /** Rang à l'arrivée ; absent tant que la course n'est pas finie pour ce joueur. */
  rank?: number;
  /** La personne qui regarde. */
  me?: boolean;
};

/** Couloirs d'une course en direct, ou son classement une fois l'arrivée passée. */
export function RaceTrack({ lanes, label }: { lanes: RaceLane[]; label: string }) {
  const t = useMessages(messages);
  return (
    <ol className="race-track" aria-label={label}>
      {lanes.map(({ id, name, progress, detail, rank, me }) => {
        const percent = Math.max(0, Math.min(100, progress));
        return (
          <li key={id} data-me={me || undefined}>
            <span className="race-track-head">
              {rank !== undefined && <RankBadge rank={rank} />}
              <strong>{name}</strong>
              {me && <Badge tone="accent">{t.you}</Badge>}
              {detail && <span className="race-track-detail">{detail}</span>}
            </span>
            <span
              className="race-track-lane"
              role="progressbar"
              aria-label={name}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(percent)}
            >
              <span style={{ '--race-progress': `${percent}%` } as CSSProperties} />
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Compte à rebours d'un départ : « Prépare-toi », 3, 2, 1. Chaque chiffre est annoncé. */
export function Countdown({ value, label }: { value: number; label: string }) {
  return (
    <div className="race-countdown">
      <p>{label}</p>
      <p className="race-countdown-value" role="status">
        <span key={value}>{value}</span>
      </p>
    </div>
  );
}

/** Code à partager (invitation, salon) : lisible de loin, copié d'un geste. */
export function CopyCode({ code, label }: { code: string; label: string }) {
  const t = useMessages(messages);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      // Presse-papiers refusé : le code reste affiché et sélectionnable.
    }
  };
  return (
    <div className="copy-code">
      <p className="copy-code-label">{label}</p>
      <p className="copy-code-value">
        <span className="sr-only">{[...code].join(' ')}</span>
        <code aria-hidden="true">{code}</code>
      </p>
      <Button variant="secondary" size="small" onClick={() => void copy()}>
        <IconSwap active={copied} from={<Copy size={16} />} to={<Check size={16} />} />
        <span aria-live="polite">{copied ? t.copied : t.copy}</span>
      </Button>
    </div>
  );
}
