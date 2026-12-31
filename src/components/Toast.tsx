import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from 'react';
import { type Notification, type ToastPosition } from './useToasts';
import { AlertTriangle, CheckCircle2, CircleAlert, Info, X } from 'lucide-react';
import './toast.css';
import { useMessages } from '@/lib/locale';
import { exitDuration } from '@/lib/presence';

const messages = {
  fr: {
    success: 'Succès',
    info: 'Info',
    warning: 'Attention',
    error: 'Erreur',
    close: (message: string) => `Fermer : ${message}`,
  },
  en: {
    success: 'Success',
    info: 'Info',
    warning: 'Warning',
    error: 'Error',
    close: (message: string) => `Close: ${message}`,
  },
};
const icons = { success: CheckCircle2, info: Info, warning: AlertTriangle, error: CircleAlert };

function subscribeVisibility(onChange: () => void) {
  document.addEventListener('visibilitychange', onChange);
  return () => document.removeEventListener('visibilitychange', onChange);
}

type Swipe = { pointerId: number; startX: number; startT: number; dx: number };

function ToastItem({ notification, dismiss }: { notification: Notification; dismiss: (id: string) => void }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // Onglet caché : le minuteur s'arrête, pour que le toast soit encore là au retour.
  const hidden = useSyncExternalStore(
    subscribeVisibility,
    () => document.hidden,
    () => false,
  );
  const { id, message, tone } = notification;
  const ref = useRef<HTMLDivElement>(null);
  const swipe = useRef<Swipe | null>(null);
  // false, ou le sens de sortie : « down » (chemin d'entrée), « left » ou « right » (glissement).
  const [leaving, setLeaving] = useState<false | 'down' | 'left' | 'right'>(false);
  const leave = useCallback(
    (direction: 'down' | 'left' | 'right' = 'down') => {
      setLeaving(direction);
      window.setTimeout(() => dismiss(id), exitDuration(ref.current));
    },
    [dismiss, id],
  );
  useEffect(() => {
    if (tone === 'error' || hovered || focused || hidden || leaving) return;
    const timer = window.setTimeout(() => leave(), 6000);
    return () => window.clearTimeout(timer);
  }, [tone, hovered, focused, hidden, leaving, leave]);
  // Glisser pour fermer : un coup de doigt suffit (vitesse), pas besoin d'aller loin.
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (swipe.current || leaving || (event.target as HTMLElement).closest('button, a')) return;
    swipe.current = { pointerId: event.pointerId, startX: event.clientX, startT: event.timeStamp, dx: 0 };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const active = swipe.current;
    const element = ref.current;
    if (!active || active.pointerId !== event.pointerId || !element) return;
    active.dx = event.clientX - active.startX;
    if (Math.abs(active.dx) < 4) return;
    if (!element.classList.contains('is-swiping')) {
      element.setPointerCapture(event.pointerId);
      element.classList.add('is-swiping');
    }
    element.style.transform = `translateX(${active.dx}px)`;
    element.style.opacity = String(Math.max(0.3, 1 - Math.abs(active.dx) / element.offsetWidth));
  };
  const onPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    const active = swipe.current;
    const element = ref.current;
    if (!active || active.pointerId !== event.pointerId || !element) return;
    swipe.current = null;
    element.classList.remove('is-swiping');
    element.style.transform = '';
    element.style.opacity = '';
    const velocity = Math.abs(active.dx) / Math.max(1, event.timeStamp - active.startT);
    if (
      event.type === 'pointerup' &&
      (Math.abs(active.dx) > 80 || (Math.abs(active.dx) > 10 && velocity > 0.11))
    )
      leave(active.dx < 0 ? 'left' : 'right');
  };
  const Icon = icons[tone];
  const t = useMessages(messages);
  return (
    <div
      ref={ref}
      data-closing={leaving === 'down' ? '' : leaving || undefined}
      className={`toast-item toast-${tone}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      <Icon className="toast-tone-icon" size={20} />
      <div className="toast-message" role={tone === 'error' ? 'alert' : 'status'} aria-atomic="true">
        <strong>{t[tone]}</strong>
        <p>{message}</p>
      </div>
      <button className="icon-button" aria-label={t.close(message)} onClick={() => leave()}>
        <X size={17} />
      </button>
    </div>
  );
}

export function ToastViewport({
  notifications,
  dismiss,
  position = 'bottom-right',
}: {
  notifications: Notification[];
  dismiss: (id: string) => void;
  position?: ToastPosition;
}) {
  return (
    <section className={`toast-viewport toast-position-${position}`} aria-label="Notifications">
      {notifications.map(notification => (
        <ToastItem key={notification.id} notification={notification} dismiss={dismiss} />
      ))}
    </section>
  );
}
