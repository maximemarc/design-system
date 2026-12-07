import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, OctagonAlert, X } from 'lucide-react';
import type { ActionToastNotification, ActionToastTone } from './useActionToasts';

export type {
  ActionToastNotification,
  ActionToastTone,
  NotifyWithAction,
  ToastAction,
} from './useActionToasts';

const icones = { success: CheckCircle2, info: Info, warning: AlertTriangle, error: OctagonAlert };

export type ActionToastLabels = {
  tones: Record<ActionToastTone, string>;
  /** Nom accessible du bouton de fermeture. */
  close: (message: string) => string;
  region: string;
};

const libellesParDefaut: ActionToastLabels = {
  tones: { success: 'Succès', info: 'Info', warning: 'Attention', error: 'Erreur' },
  close: message => `Fermer : ${message}`,
  region: 'Notifications',
};

/** Durée de l'animation de sortie, lue sur les jetons du design system. */
function dureeSortie(element: HTMLElement | null) {
  if (!element) return 0;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 150;
  const valeur = getComputedStyle(element).getPropertyValue('--motion-duration').trim();
  const nombre = parseFloat(valeur);
  return Number.isFinite(nombre) ? (valeur.endsWith('ms') ? nombre : nombre * 1000) * 0.8 : 0;
}

function ActionToastItem({
  notification,
  dismiss,
  labels,
}: {
  notification: ActionToastNotification;
  dismiss: (id: string) => void;
  labels: ActionToastLabels;
}) {
  const { id, message, tone, action, duration } = notification;
  const element = useRef<HTMLDivElement>(null);
  const [survol, setSurvol] = useState(false);
  const [focus, setFocus] = useState(false);
  const [fermeture, setFermeture] = useState(false);
  const Icone = icones[tone];

  const fermer = useCallback(() => {
    setFermeture(true);
    window.setTimeout(() => dismiss(id), dureeSortie(element.current));
  }, [dismiss, id]);

  // Minuterie suspendue au survol et au focus : le temps de lire et d'atteindre « Annuler ».
  useEffect(() => {
    if (tone === 'error' || survol || focus || fermeture) return;
    const minuteur = window.setTimeout(fermer, duration);
    return () => window.clearTimeout(minuteur);
  }, [tone, survol, focus, fermeture, fermer, duration]);

  return (
    <div
      ref={element}
      className={`toast-item toast-${tone} ds-action-toast`}
      data-closing={fermeture ? '' : undefined}
      onMouseEnter={() => setSurvol(true)}
      onMouseLeave={() => setSurvol(false)}
      onFocusCapture={() => setFocus(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocus(false);
      }}
    >
      <Icone className="toast-tone-icon" size={20} aria-hidden="true" />
      <div className="toast-message" role={tone === 'error' ? 'alert' : 'status'} aria-atomic="true">
        <strong>{labels.tones[tone]}</strong>
        <p>{message}</p>
      </div>
      {action && (
        <button
          type="button"
          className="ds-action-toast-action"
          onClick={() => {
            action.onAction();
            fermer();
          }}
        >
          {action.label}
        </button>
      )}
      <button type="button" className="icon-button" aria-label={labels.close(message)} onClick={fermer}>
        <X size={17} aria-hidden="true" />
      </button>
    </div>
  );
}

export type ActionToastViewportProps = {
  notifications: ActionToastNotification[];
  dismiss: (id: string) => void;
  position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
  className?: string;
  labels?: Partial<ActionToastLabels>;
};

/** Zone des notifications à action, au gabarit de `ToastViewport` du design system. */
export function ActionToastViewport({
  notifications,
  dismiss,
  position = 'bottom-right',
  className,
  labels,
}: ActionToastViewportProps) {
  const textes = { ...libellesParDefaut, ...labels };
  return (
    <section
      className={`toast-viewport toast-position-${position}${className ? ` ${className}` : ''}`}
      aria-label={textes.region}
    >
      {notifications.map(notification => (
        <ActionToastItem
          key={notification.id}
          notification={notification}
          dismiss={dismiss}
          labels={textes}
        />
      ))}
    </section>
  );
}
