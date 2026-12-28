import './micro.css';
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { Check, Search, X } from 'lucide-react';
import { Button } from '@/components/ui';
import { usePresence } from '@/lib/presence';
import { useMotionAllowed } from '@/components/lab/motion';

const heart =
  'M12 20.5C5.6 15.9 3 12.6 3 8.9A4.9 4.9 0 0 1 7.9 4c1.7 0 3.2.9 4.1 2.3A4.9 4.9 0 0 1 16.1 4 4.9 4.9 0 0 1 21 8.9c0 3.7-2.6 7-9 11.6z';

/** « J'aime » : au tap, le cœur se remplit comme un verre, le liquide ballotte puis se pose. */
export function LikeButton({
  liked,
  onChange,
  label = 'J’aime',
  count,
}: {
  liked: boolean;
  onChange: (liked: boolean) => void;
  label?: string;
  /** Nombre affiché, déjà à jour : ne pas attendre le serveur pour le changer. */
  count?: number;
}) {
  const clipId = `coeur-${useId().replace(/\W/g, '')}`;
  return (
    <button type="button" className="like-button" aria-pressed={liked} onClick={() => onChange(!liked)}>
      <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden="true">
        <clipPath id={clipId}>
          <path d={heart} />
        </clipPath>
        <g clipPath={`url(#${clipId})`}>
          <path className="like-button-liquid" d="M-24 3q6-4 12 0t12 0 12 0 12 0 12 0 12 0V30h-72z" />
        </g>
        <path className="like-button-outline" d={heart} />
      </svg>
      <span className={count === undefined ? 'sr-only' : undefined}>{label}</span>
      {count !== undefined && <span className="like-button-count">{count.toLocaleString('fr-FR')}</span>}
    </button>
  );
}

/** Recherche repliée en icône, qui se déroule jusqu'à devenir le champ, puis se replie si on la vide. */
export function ExpandingSearch({
  value,
  onChange,
  label = 'Rechercher',
  placeholder = 'Rechercher…',
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(Boolean(value));
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const close = () => {
    onChange('');
    setOpen(false);
    trigger.current?.focus();
  };
  return (
    <div
      className="expanding-search"
      role="search"
      data-open={open || undefined}
      onBlur={event => {
        if (!value && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={event => {
        if (open && event.key === 'Escape') {
          event.stopPropagation();
          close();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        className="expanding-search-trigger"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setOpen(true);
          // Le champ devient focalisable au rendu suivant, une fois `inert` retiré.
          requestAnimationFrame(() => input.current?.focus());
        }}
      >
        <Search size={18} aria-hidden="true" />
      </button>
      <div className="expanding-search-field" inert={!open}>
        <input
          ref={input}
          id={id}
          type="text"
          inputMode="search"
          aria-label={label}
          placeholder={placeholder}
          value={value}
          onChange={event => onChange(event.target.value)}
        />
        <button type="button" className="icon-button" aria-label="Effacer la recherche" onClick={close}>
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

/**
 * Bouton qui devient sa propre barre de progression, puis revient. `progress` vaut `null` au
 * repos, puis l'avancement réel de 0 à 1. Pour une attente sans mesure, prendre `Button pending`.
 */
export function ProgressButton({
  progress,
  onStart,
  onFinished,
  children,
  doneLabel = 'Terminé',
}: {
  progress: number | null;
  onStart: () => void;
  /** Appelé après l'affichage du succès : remettre `progress` à `null`. */
  onFinished: () => void;
  children: string;
  doneLabel?: string;
}) {
  const running = progress !== null && progress < 1;
  const done = progress !== null && progress >= 1;
  const finished = useRef(onFinished);
  useEffect(() => {
    finished.current = onFinished;
  }, [onFinished]);
  useEffect(() => {
    if (!done) return;
    const timer = window.setTimeout(() => finished.current(), 1400);
    return () => window.clearTimeout(timer);
  }, [done]);
  const percent = Math.round((progress ?? 0) * 100);
  return (
    <span className="progress-button" data-state={done ? 'done' : running ? 'running' : 'idle'}>
      <button
        type="button"
        className="button button-primary"
        aria-disabled={progress !== null || undefined}
        onClick={progress === null ? onStart : undefined}
      >
        <span className="progress-button-label">
          {done ? (
            <>
              <Check size={16} aria-hidden="true" /> {doneLabel}
            </>
          ) : (
            children
          )}
        </span>
      </button>
      <span
        className="progress-button-bar"
        role={running ? 'progressbar' : undefined}
        aria-label={running ? children : undefined}
        aria-valuemin={running ? 0 : undefined}
        aria-valuemax={running ? 100 : undefined}
        aria-valuenow={running ? percent : undefined}
        aria-hidden={running ? undefined : true}
        style={{ '--progress-button': `${percent}%` } as CSSProperties}
      />
      <span className="sr-only" role="status">
        {done ? doneLabel : ''}
      </span>
    </span>
  );
}

/**
 * Squelette qui se dévoile : le contenu apparaît d'un bord à l'autre par-dessus les formes
 * fantômes, au lieu de les remplacer d'un coup. Le squelette doit avoir la forme du contenu.
 */
export function SkeletonReveal({
  loading,
  skeleton,
  children,
}: {
  loading: boolean;
  skeleton: ReactNode;
  children: ReactNode;
}) {
  const skeletonRef = useRef<HTMLDivElement>(null);
  const presence = usePresence(loading, skeletonRef);
  // Contenu présent dès le premier rendu : rien à dévoiler.
  const [revealed] = useState(!loading);
  return (
    <div className="skeleton-reveal" aria-busy={loading || undefined}>
      {presence.mounted && (
        <div ref={skeletonRef} data-closing={presence.closing || undefined} aria-hidden="true">
          {skeleton}
        </div>
      )}
      {!loading && (
        <div className="skeleton-reveal-content" data-animated={!revealed || undefined}>
          {children}
        </div>
      )}
    </div>
  );
}

/** Bouton attiré par le curseur dès qu'il approche, et qui revient en place avec élasticité. */
export function MagneticButton({
  strength = 0.35,
  zone = 21,
  ...props
}: ComponentProps<typeof Button> & {
  /** Part de l'écart au centre que le bouton parcourt. */
  strength?: number;
  /** Largeur, en pixels, de la zone d'attraction autour du bouton. */
  zone?: number;
}) {
  const wrapper = useRef<HTMLSpanElement>(null);
  const allowed = useMotionAllowed(wrapper);
  const move = (x: number, y: number) => {
    wrapper.current?.style.setProperty('--magnet-x', `${x}px`);
    wrapper.current?.style.setProperty('--magnet-y', `${y}px`);
  };
  return (
    <span
      ref={wrapper}
      className="magnetic-button"
      style={{ '--magnet-zone': `${zone}px` } as CSSProperties}
      onPointerMove={(event: PointerEvent<HTMLSpanElement>) => {
        // Au doigt, il n'y a pas de curseur à suivre.
        if (!allowed || event.pointerType !== 'mouse' || props.disabled) return;
        // La zone, immobile, sert de repère : mesurer le bouton le ferait trembler.
        const box = event.currentTarget.getBoundingClientRect();
        move(
          (event.clientX - (box.left + box.width / 2)) * strength,
          (event.clientY - (box.top + box.height / 2)) * strength,
        );
      }}
      onPointerLeave={() => move(0, 0)}
    >
      <Button {...props} />
    </span>
  );
}

/** Deux icônes qui se transforment l'une en l'autre dans un léger flou, au lieu de sauter. */
export function IconSwap({ active, from, to }: { active: boolean; from: ReactNode; to: ReactNode }) {
  return (
    <span className="icon-swap" data-active={active || undefined} aria-hidden="true">
      <span>{from}</span>
      <span>{to}</span>
    </span>
  );
}

/**
 * Réussite dite par l'élément lui-même : il pulse une fois chaque fois que `trigger` change
 * (compteur d'enregistrements, date de sauvegarde). Rien au premier affichage. Le texte « Enregistré »
 * reste nécessaire à côté : une pulsation ne se lit pas.
 */
export function SuccessPulse({ trigger, children }: { trigger: number | string; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(trigger);
  const allowed = useMotionAllowed(ref);
  useEffect(() => {
    if (previous.current === trigger) return;
    previous.current = trigger;
    if (!allowed) return;
    ref.current?.animate(
      [
        { transform: 'scale(1)', boxShadow: '0 0 0 0 var(--success-dot)' },
        { transform: 'scale(1.04)', offset: 0.35 },
        { transform: 'scale(1)', boxShadow: '0 0 0 8px transparent' },
      ],
      { duration: 300, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
    );
  }, [trigger, allowed]);
  return (
    <span ref={ref} className="success-pulse">
      {children}
    </span>
  );
}
