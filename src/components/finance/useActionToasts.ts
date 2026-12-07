import { useCallback, useState } from 'react';

export type ActionToastTone = 'success' | 'info' | 'warning' | 'error';

/** Action proposée dans la notification (« Annuler » après une suppression). */
export type ToastAction = { label: string; onAction: () => void };

export type ActionToastNotification = {
  id: string;
  message: string;
  tone: ActionToastTone;
  action?: ToastAction;
  /** Durée d'affichage en millisecondes ; les erreurs restent jusqu'à fermeture. */
  duration: number;
};

/** Même signature que `notify` du design system, avec une action facultative en plus. */
export type NotifyWithAction = (message: string, tone?: ActionToastTone, action?: ToastAction) => void;

const createId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

/**
 * Pile de notifications, comme `useToasts` du design system, où chaque notification peut porter
 * une action. Une notification avec action reste plus longtemps (`actionDuration`).
 */
export function useActionToasts({ duration = 6000, actionDuration = 8000, max = 4 } = {}) {
  const [notifications, setNotifications] = useState<ActionToastNotification[]>([]);
  const notify = useCallback<NotifyWithAction>(
    (message, tone = 'success', action) =>
      setNotifications(liste => [
        ...liste.slice(-(max - 1)),
        { id: createId(), message, tone, action, duration: action ? actionDuration : duration },
      ]),
    [duration, actionDuration, max],
  );
  const dismiss = useCallback(
    (id: string) => setNotifications(liste => liste.filter(item => item.id !== id)),
    [],
  );
  return { notifications, notify, dismiss };
}
