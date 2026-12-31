import { useId, type ReactNode } from 'react';
import { Check, Lock, Star, type LucideIcon } from 'lucide-react';
import { useMessages } from '@/lib/locale';
import { Badge } from '@/components/ui';

type HeadingLevel = 2 | 3 | 4;

const messages = {
  fr: {
    level: 'Niveau',
    toNext: (value: number, target: number, unit: string) => `${value} ${unit} sur ${target}`,
    stars: (value: number, max: number) => `${value} étoile${value > 1 ? 's' : ''} sur ${max}`,
    locked: 'À débloquer',
    earned: 'Obtenu',
    reached: 'Atteint',
    active: 'Actif',
  },
  en: {
    level: 'Level',
    toNext: (value: number, target: number, unit: string) => `${value} ${unit} out of ${target}`,
    stars: (value: number, max: number) => `${value} star${value > 1 ? 's' : ''} out of ${max}`,
    locked: 'Locked',
    earned: 'Earned',
    reached: 'Reached',
    active: 'Active',
  },
};

/** Niveau atteint, dans un anneau qui se remplit jusqu'au suivant, et les points écrits à côté. */
export function LevelMeter({
  level,
  value,
  target,
  unit = 'XP',
  compact = false,
}: {
  level: number;
  /** Points gagnés depuis le début du niveau. */
  value: number;
  /** Points qu'il faut pour passer au niveau suivant. */
  target: number;
  unit?: string;
  /** Anneau seul ; le nom accessible garde tout. */
  compact?: boolean;
}) {
  const t = useMessages(messages);
  const share = target > 0 ? Math.max(0, Math.min(1, value / target)) : 0;
  const detail = t.toNext(value, target, unit);
  return (
    <div className="level-meter">
      <span
        className="level-meter-ring"
        role="progressbar"
        aria-label={`${t.level} ${level}`}
        aria-valuemin={0}
        aria-valuemax={target}
        aria-valuenow={Math.min(value, target)}
        aria-valuetext={detail}
      >
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <circle cx="22" cy="22" r="19" pathLength={100} />
          <circle cx="22" cy="22" r="19" pathLength={100} strokeDasharray={`${share * 100} 100`} />
        </svg>
        <strong aria-hidden="true">{level}</strong>
      </span>
      {!compact && (
        <span className="level-meter-text" aria-hidden="true">
          <strong>
            {t.level} {level}
          </strong>
          <span>
            {value} / {target} {unit}
          </span>
        </span>
      )}
    </div>
  );
}

/**
 * Compteur ou gain : icône, valeur, et ce que c'est. `tone="reward"` pour ce qu'on vient de gagner,
 * `neutral` pour un solde. Le libellé est toujours lu ; `showLabel` l'affiche aussi.
 */
export function RewardChip({
  icon: Icon,
  value,
  label,
  tone = 'neutral',
  showLabel = false,
}: {
  icon: LucideIcon;
  /** Déjà formatée : « 1 240 », « +25 ». */
  value: string | number;
  label: string;
  tone?: 'neutral' | 'reward';
  showLabel?: boolean;
}) {
  return (
    <span className="reward-chip" data-tone={tone} title={showLabel ? undefined : label}>
      <Icon size={16} aria-hidden="true" />
      <strong>{value}</strong>
      <span className={showLabel ? undefined : 'sr-only'}>{label}</span>
    </span>
  );
}

/** Note en étoiles, en lecture seule : pleines ou vides, donc lisible sans la couleur. */
export function StarRating({ value, max = 3 }: { value: number; max?: number }) {
  const t = useMessages(messages);
  return (
    <span className="star-rating" role="img" aria-label={t.stars(value, max)}>
      {Array.from({ length: max }, (_, index) => (
        <Star key={index} size={18} data-on={index < value || undefined} aria-hidden="true" />
      ))}
    </span>
  );
}

/** Succès à débloquer. Verrouillé, il garde son texte lisible : on sait quoi faire pour l'obtenir. */
export function AchievementCard({
  icon: Icon,
  title,
  description,
  earned,
  headingLevel = 3,
}: {
  icon: LucideIcon;
  title: string;
  /** Ce qu'il faut faire, ou ce qui a été fait. */
  description: string;
  earned: boolean;
  headingLevel?: HeadingLevel;
}) {
  const t = useMessages(messages);
  const Heading = `h${headingLevel}` as const;
  const State = earned ? Check : Lock;
  return (
    <article className="achievement-card" data-earned={earned || undefined}>
      <span className="achievement-card-icon" aria-hidden="true">
        <Icon size={24} />
      </span>
      <div className="achievement-card-text">
        <Heading>{title}</Heading>
        <p>{description}</p>
      </div>
      <span className="achievement-card-state">
        <State size={14} aria-hidden="true" />
        {earned ? t.earned : t.locked}
      </span>
    </article>
  );
}

export type Tier = {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Seuil ou condition : « 250 XP ». */
  detail?: string;
};

/** Paliers ordonnés (ligues, rangs, grades) : ceux qu'on a passés, celui où l'on est, ceux qui restent. */
export function TierLadder({ tiers, current, label }: { tiers: Tier[]; current: string; label: string }) {
  const t = useMessages(messages);
  const rank = tiers.findIndex(tier => tier.id === current);
  return (
    <div className="tier-ladder">
      <ol aria-label={label}>
        {tiers.map(({ id, label: name, icon: Icon, detail }, index) => (
          <li
            key={id}
            aria-current={index === rank ? 'step' : undefined}
            data-state={index < rank ? 'past' : index === rank ? 'current' : 'next'}
          >
            <Icon size={20} aria-hidden="true" />
            <strong>{name}</strong>
            {detail && <span>{detail}</span>}
            {index < rank && <span className="sr-only">{t.reached}</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * Article à débloquer (thème, son, avatar) : aperçu, nom, prix, et le bouton qui va avec son état.
 * Actif, il le dit en toutes lettres et n'a plus de bouton.
 */
export function UnlockCard({
  preview,
  title,
  description,
  price,
  active = false,
  action,
  headingLevel = 3,
}: {
  /** Aperçu, ou bouton d'essai. */
  preview?: ReactNode;
  title: string;
  description?: string;
  /** Prix, en général un `RewardChip` ; absent quand l'article est acquis. */
  price?: ReactNode;
  active?: boolean;
  /** « Débloquer », « Utiliser »… */
  action?: ReactNode;
  headingLevel?: HeadingLevel;
}) {
  const t = useMessages(messages);
  const titleId = useId();
  const Heading = `h${headingLevel}` as const;
  return (
    <article className="unlock-card" data-active={active || undefined} aria-labelledby={titleId}>
      {preview && <div className="unlock-card-preview">{preview}</div>}
      <Heading id={titleId}>{title}</Heading>
      {description && <p className="unlock-card-description">{description}</p>}
      <div className="unlock-card-action">
        {active ? (
          <Badge tone="success">
            <Check size={14} aria-hidden="true" />
            {t.active}
          </Badge>
        ) : (
          action
        )}
        {price}
      </div>
    </article>
  );
}
