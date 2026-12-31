import './disclosure.css';
import { useMessages } from '@/lib/locale';
import { useDialog } from '@/lib/presence';
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { Check, ChevronDown, X } from 'lucide-react';

export type AccordionItem = { id: string; title: string; content: ReactNode };

export function Accordion({
  items,
  multiple = false,
  defaultOpen = [],
  headingLevel = 4,
}: {
  items: AccordionItem[];
  multiple?: boolean;
  defaultOpen?: string[];
  /** Niveau des titres des questions : celui qui suit le titre de la section (h4 par défaut). */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}) {
  const [open, setOpen] = useState<string[]>(defaultOpen);
  const baseId = useId();
  const Heading = `h${headingLevel}` as const;
  const toggle = (id: string) =>
    setOpen(previous =>
      previous.includes(id) ? previous.filter(item => item !== id) : multiple ? [...previous, id] : [id],
    );
  return (
    <div className="lab-accordion">
      {items.map(item => {
        const expanded = open.includes(item.id);
        return (
          <div key={item.id} className={`lab-accordion-item ${expanded ? 'open' : ''}`}>
            <Heading className="lab-accordion-heading">
              <button
                type="button"
                id={`${baseId}-${item.id}-trigger`}
                aria-expanded={expanded}
                aria-controls={`${baseId}-${item.id}`}
                onClick={() => toggle(item.id)}
              >
                {item.title}
                <ChevronDown size={16} />
              </button>
            </Heading>
            <div
              id={`${baseId}-${item.id}`}
              className="lab-accordion-panel"
              role="region"
              aria-labelledby={`${baseId}-${item.id}-trigger`}
              hidden={!expanded}
            >
              <div>{item.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export type TabItem = { id: string; label: string; content: ReactNode };

export function AnimatedTabs({ tabs, label }: { tabs: TabItem[]; label: string }) {
  const [active, setActive] = useState(tabs[0]?.id);
  // Indicateur : bord gauche et bord droit en px, dessinés par un clip-path en CSS (pas de `width`
  // animée, qui recalcule la mise en page à chaque image). Le sens dit quel bord part le premier.
  // Changement au clavier : sans animation.
  const [indicator, setIndicator] = useState({ left: 0, right: 0 });
  const [direction, setDirection] = useState<'left' | 'right'>('right');
  const [instant, setInstant] = useState(true);
  const refs = useRef(new Map<string, HTMLButtonElement>());
  const baseId = useId();
  useLayoutEffect(() => {
    const measure = () => {
      const element = active ? refs.current.get(active) : undefined;
      const list = element?.parentElement;
      if (element && list)
        setIndicator({
          left: element.offsetLeft,
          right: list.clientWidth - element.offsetLeft - element.offsetWidth,
        });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [active]);
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const index = tabs.findIndex(tab => tab.id === active);
    const next = tabs[(index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
    setInstant(true);
    setActive(next.id);
    refs.current.get(next.id)?.focus();
  };
  const current = tabs.find(tab => tab.id === active);
  return (
    <div className="lab-tabs">
      <div className="lab-tablist" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        <span
          className="lab-tab-indicator"
          data-instant={instant || undefined}
          data-direction={direction}
          style={
            { '--tab-left': `${indicator.left}px`, '--tab-right': `${indicator.right}px` } as CSSProperties
          }
          aria-hidden="true"
        />
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={element => {
              if (element) refs.current.set(tab.id, element);
              else refs.current.delete(tab.id);
            }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${tab.id}`}
            aria-selected={tab.id === active}
            aria-controls={`${baseId}-panel`}
            tabIndex={tab.id === active ? 0 : -1}
            onClick={() => {
              setInstant(false);
              setDirection(index < tabs.findIndex(item => item.id === active) ? 'left' : 'right');
              setActive(tab.id);
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {current && (
        <div
          key={current.id}
          className="lab-tab-panel"
          role="tabpanel"
          id={`${baseId}-panel`}
          aria-labelledby={`${baseId}-tab-${current.id}`}
        >
          {current.content}
        </div>
      )}
    </div>
  );
}

/** Délai avant la première bulle, et fenêtre pendant laquelle les suivantes s'ouvrent aussitôt. */
const tooltipDelay = 500;
const tooltipWarmWindow = 400;
let tooltipWarmUntil = 0;

export function Tooltip({
  label,
  children,
  align = 'center',
}: {
  label: string;
  children: ReactNode;
  /** Côté auquel la bulle s'aligne : « end » pour un déclencheur collé au bord droit. */
  align?: 'start' | 'center' | 'end';
}) {
  const [visible, setVisible] = useState(false);
  const [instant, setInstant] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const id = useId();
  useEffect(() => {
    const pending = timer;
    return () => window.clearTimeout(pending.current);
  }, []);
  // Au survol : délai avant la première bulle (pas d'ouverture accidentelle), puis ouverture
  // immédiate et sans animation si une autre bulle vient de se fermer. Au clavier : immédiate.
  const show = (immediate: boolean) => {
    window.clearTimeout(timer.current);
    if (immediate || performance.now() < tooltipWarmUntil) {
      setInstant(true);
      setVisible(true);
      return;
    }
    setInstant(false);
    timer.current = window.setTimeout(() => setVisible(true), tooltipDelay);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    if (visible) tooltipWarmUntil = performance.now() + tooltipWarmWindow;
    setVisible(false);
  };
  return (
    <span
      className="lab-tooltip-anchor"
      onMouseEnter={() => show(false)}
      onMouseLeave={hide}
      onFocus={() => show(true)}
      onBlur={hide}
      onKeyDown={event => {
        if (event.key === 'Escape') hide();
      }}
      aria-describedby={visible ? id : undefined}
    >
      {children}
      <span
        id={id}
        role="tooltip"
        data-instant={instant || undefined}
        className={`lab-tooltip lab-tooltip-${align} ${visible ? 'visible' : ''}`}
      >
        {label}
      </span>
    </span>
  );
}

type DrawerSwipe = {
  pointerId: number;
  startX: number;
  startY: number;
  dx: number;
  t: number;
  horizontal: boolean | null;
};

const drawerMessages = { fr: { close: 'Fermer le panneau' }, en: { close: 'Close the panel' } };

export function Drawer({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const t = useMessages(drawerMessages);
  const ref = useRef<HTMLDialogElement>(null);
  const swipe = useRef<DrawerSwipe | null>(null);
  const swiped = useRef(false);
  const titleId = useId();
  useDialog(ref, open);
  // Décalage laissé par un glissement de fermeture : effacé à la réouverture.
  useLayoutEffect(() => {
    if (open) ref.current?.style.removeProperty('translate');
  }, [open]);
  // Glisser vers la droite pour fermer : un coup de doigt suffit (vitesse) ; vers la gauche,
  // le tiroir résiste au lieu de buter. Le glissement vertical reste au défilement.
  const onPointerDown = (event: PointerEvent<HTMLDialogElement>) => {
    const target = event.target as HTMLElement;
    if (swipe.current || event.button !== 0) return;
    if (target.closest('button, a, input, select, textarea, label, [contenteditable]')) return;
    swipe.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      dx: 0,
      t: event.timeStamp,
      horizontal: null,
    };
  };
  const onPointerMove = (event: PointerEvent<HTMLDialogElement>) => {
    const active = swipe.current;
    const dialog = ref.current;
    if (!active || active.pointerId !== event.pointerId || !dialog) return;
    const dx = event.clientX - active.startX;
    const dy = event.clientY - active.startY;
    if (active.horizontal === null) {
      if (Math.hypot(dx, dy) < 8) return;
      active.horizontal = Math.abs(dx) > Math.abs(dy);
      if (!active.horizontal) {
        swipe.current = null;
        return;
      }
      dialog.setPointerCapture(event.pointerId);
    }
    const width = dialog.offsetWidth;
    active.dx = dx >= 0 ? dx : -(-dx * width * 0.55) / (width + 0.55 * -dx);
    dialog.style.translate = `${active.dx}px 0`;
  };
  const onPointerEnd = (event: PointerEvent<HTMLDialogElement>) => {
    const active = swipe.current;
    const dialog = ref.current;
    if (!active || active.pointerId !== event.pointerId || !dialog) return;
    swipe.current = null;
    if (!active.horizontal) return;
    swiped.current = true;
    const velocity = active.dx / Math.max(1, event.timeStamp - active.t);
    if (
      event.type === 'pointerup' &&
      (active.dx > dialog.offsetWidth / 3 || (active.dx > 10 && velocity > 0.11))
    ) {
      onClose(); // la sortie repart de la position lâchée, vers la droite
      return;
    }
    const from = `${active.dx}px 0`;
    dialog.style.removeProperty('translate');
    dialog.animate([{ translate: from }, { translate: '0 0' }], {
      duration: 240,
      easing: 'cubic-bezier(0.32, 0.72, 0, 1)',
    });
  };
  return (
    <dialog
      ref={ref}
      className="lab-drawer"
      aria-labelledby={titleId}
      onCancel={event => {
        // Annuler un sélecteur de fichiers, ou une fenêtre ouverte par-dessus, remonte jusqu'ici.
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      onClick={event => {
        // Le clic qui suit un glissement ne compte pas comme un clic sur le voile.
        if (swiped.current) {
          swiped.current = false;
          return;
        }
        if (event.target === event.currentTarget) onClose();
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      <div className="lab-drawer-body">
        <div className="modal-heading">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label={t.close}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="lab-stepper" aria-label="Progression">
      {steps.map((step, index) => {
        const status = index < current ? 'done' : index === current ? 'current' : 'upcoming';
        return (
          <li key={step} className={status} aria-current={status === 'current' ? 'step' : undefined}>
            <span className="lab-step-dot">{status === 'done' ? <Check size={13} /> : index + 1}</span>
            <span className="lab-step-label">{step}</span>
          </li>
        );
      })}
    </ol>
  );
}

export type TimelineEntry = {
  id: string;
  title: string;
  time: string;
  description?: string;
  tone?: 'accent' | 'success' | 'neutral';
  /** Programme du jour J : « past » s'estompe, « live » pulse (sauf mouvement réduit), « next » par défaut. */
  status?: 'past' | 'live' | 'next';
};

export function Timeline({
  items,
  emptyLabel = 'Aucune activité pour le moment.',
}: {
  items: TimelineEntry[];
  emptyLabel?: string;
}) {
  if (!items.length) return <p className="lab-empty-line">{emptyLabel}</p>;
  return (
    <ol className="lab-timeline">
      {items.map(item => (
        <li
          key={item.id}
          className={`tone-${item.tone ?? 'accent'} is-${item.status ?? 'next'}`}
          aria-current={item.status === 'live' ? 'step' : undefined}
        >
          <span className="lab-timeline-dot" aria-hidden="true" />
          <div>
            <div className="lab-timeline-head">
              <strong>{item.title}</strong>
              <time>{item.time}</time>
            </div>
            {item.description && <p>{item.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
