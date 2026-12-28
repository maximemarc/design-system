import './flow.css';
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { Check, type LucideIcon } from 'lucide-react';
import { goalProgress } from './helpers';

/**
 * Barre d'actions d'un écran ou d'un formulaire : une action principale, une seule, et au plus
 * une action de repli. Sur téléphone, l'action principale s'élargit ; avec `sticky`, la barre
 * reste en bas de l'écran, à portée de pouce.
 */
export function ActionBar({
  primary,
  secondary,
  hint,
  sticky = false,
}: {
  /** L'action attendue sur cet écran : un seul `<Button>` primaire. */
  primary?: ReactNode;
  /** Retour ou annulation, en lien discret (variante `ghost`). */
  secondary?: ReactNode;
  /** Ce qui manque pour continuer, ou ce qui va se passer. */
  hint?: ReactNode;
  /** Colle la barre en bas de l'écran sur téléphone. */
  sticky?: boolean;
}) {
  return (
    <div className="action-bar" data-sticky={sticky || undefined}>
      {hint && <p className="action-bar-hint">{hint}</p>}
      <div className="action-bar-row">
        {secondary}
        {primary && <div className="action-bar-primary">{primary}</div>}
      </div>
    </div>
  );
}

/**
 * Avancement d'un parcours court, sur une ligne : rang exact, étape en cours et étape suivante.
 * La barre part avec une avance et accélère vers la fin (`goalProgress`) ; le texte et les
 * lecteurs d'écran, eux, annoncent le rang réel. `current` part de 0, comme `Stepper` ;
 * `current === steps.length` affiche le parcours terminé.
 */
export function StepProgress({
  steps,
  current,
  within = 0,
  label = 'Progression',
}: {
  steps: string[];
  current: number;
  /** Part déjà faite de l'étape en cours, de 0 à 1 : pour un parcours long, découpé en chapitres. */
  within?: number;
  label?: string;
}) {
  const total = steps.length;
  const completed = Math.min(total, Math.max(0, current));
  const finished = completed === total;
  const rank = finished ? 'Terminé' : `Étape ${completed + 1} sur ${total}`;
  const next = finished
    ? undefined
    : completed === total - 1
      ? 'Dernière étape'
      : `Ensuite : ${steps[completed + 1]}`;
  return (
    <div className="step-progress" data-finished={finished || undefined}>
      <div className="step-progress-head">
        <span>
          {rank}
          {!finished && <strong>{steps[completed]}</strong>}
        </span>
        {next && <span className="step-progress-next">{next}</span>}
      </div>
      <div
        className="step-progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={completed}
        aria-valuetext={finished ? rank : `${rank} : ${steps[completed]}`}
      >
        <span
          style={
            {
              '--step-progress': `${goalProgress(completed + (finished ? 0 : within), total)}%`,
            } as CSSProperties
          }
        />
      </div>
    </div>
  );
}

const burstPieces = Array.from({ length: 12 }, (_, index) => index);

/**
 * Dernier écran d'un parcours (compte créé, réponse envoyée, commande passée) : une réussite
 * nommée, son récapitulatif et la suite. C'est l'écran dont on se souvient, à ne pas remplacer
 * par une simple notification. Le titre reçoit le focus à l'apparition, donc il est lu.
 */
export function SuccessMoment({
  title,
  description,
  icon: Icon = Check,
  children,
  action,
  secondaryAction,
  headingLevel = 2,
  autoFocus = true,
}: {
  /** Ce qui est accompli, avec le prénom si on l'a : « Tout est prêt, Camille ! ». */
  title: string;
  /** Ce qui se passe maintenant, concrètement. */
  description?: ReactNode;
  icon?: LucideIcon;
  /** Récapitulatif facultatif. */
  children?: ReactNode;
  /** La suite logique, en bouton primaire. */
  action?: ReactNode;
  secondaryAction?: ReactNode;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  autoFocus?: boolean;
}) {
  const Heading = `h${headingLevel}` as const;
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (autoFocus) titleRef.current?.focus();
  }, [autoFocus]);
  return (
    <div className="success-moment" role={autoFocus ? undefined : 'status'}>
      <span className="success-moment-icon" aria-hidden="true">
        {burstPieces.map(index => (
          <i key={index} style={{ '--piece': index } as CSSProperties} />
        ))}
        <Icon size={30} />
      </span>
      <Heading ref={titleRef} tabIndex={autoFocus ? -1 : undefined}>
        {title}
      </Heading>
      {description && <p>{description}</p>}
      {children}
      {(action || secondaryAction) && (
        <div className="success-moment-actions">
          {action}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
