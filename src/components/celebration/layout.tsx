import {
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { Check, Minus, PanelLeft, type LucideIcon } from 'lucide-react';
import { useMessages } from '@/lib/locale';
import { prefetchOn } from '@/lib/prefetch';
import { SidebarContext, useSidebar } from './helpers';

const sidebarMessages = {
  fr: {
    expand: 'Déplier la barre latérale',
    collapse: 'Replier la barre latérale',
    resize: (width: number) =>
      `Redimensionner la barre latérale, ${width} px. Flèches gauche et droite pour ajuster, Entrée pour replier ou déplier.`,
  },
  en: {
    expand: 'Expand the sidebar',
    collapse: 'Collapse the sidebar',
    resize: (width: number) =>
      `Resize the sidebar, ${width} px. Left and right arrows to adjust, Enter to collapse or expand.`,
  },
};

/**
 * Barre latérale arrondie et redimensionnable. La poignée du bord droit se tire à la
 * souris ou au doigt, s'ajuste aux flèches gauche et droite, et Entrée ou un double clic
 * la replient. Sous `collapseBelow`, elle se replie sur les icônes.
 */
export function Sidebar({
  label,
  children,
  defaultWidth = 272,
  minWidth = 84,
  maxWidth = 360,
  collapseBelow = 160,
  onWidthChange,
}: {
  label: string;
  children: ReactNode;
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  collapseBelow?: number;
  onWidthChange?: (width: number) => void;
}) {
  const t = useMessages(sidebarMessages);
  const [width, setWidthState] = useState(defaultWidth);
  const [dragging, setDragging] = useState(false);
  // Changement de largeur au clavier : immédiat (une action au clavier ne s'anime pas).
  const [instant, setInstant] = useState(false);
  // Début du geste : bord gauche, écart entre le pointeur et le bord droit (pas de saut à la
  // prise), et derniers points pour la vitesse au relâcher.
  const grab = useRef({ left: 0, offset: 0, samples: [] as { x: number; t: number }[] });
  const collapsed = width < collapseBelow;
  const shown = collapsed ? minWidth : width;
  const setWidth = (value: number) => {
    const next = Math.max(minWidth, Math.min(maxWidth, Math.round(value)));
    setWidthState(next);
    onWidthChange?.(next);
  };
  const toggle = () => setWidth(collapsed ? defaultWidth : minWidth);
  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    setInstant(false);
    const left = event.currentTarget.parentElement?.getBoundingClientRect().left ?? 0;
    grab.current = {
      left,
      offset: left + shown - event.clientX,
      samples: [{ x: event.clientX, t: event.timeStamp }],
    };
    setDragging(true);
  };
  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;
    const current = grab.current;
    current.samples = [...current.samples, { x: event.clientX, t: event.timeStamp }].filter(
      sample => event.timeStamp - sample.t <= 100,
    );
    setWidth(event.clientX - current.left + current.offset);
  };
  // Au relâcher, on décide d'après la largeur où mènerait l'élan, pas d'après le point de relâche :
  // un geste vif vers la gauche replie, un geste vif vers la droite déplie.
  const onPointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;
    setDragging(false);
    const [first] = grab.current.samples;
    const elapsed = first ? event.timeStamp - first.t : 0;
    const velocity = first && elapsed > 0 ? ((event.clientX - first.x) / elapsed) * 1000 : 0;
    const projected = width + ((velocity / 1000) * 0.99) / (1 - 0.99);
    if (projected < collapseBelow) setWidth(minWidth);
    else if (width < collapseBelow) setWidth(defaultWidth);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Enter') setInstant(true);
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const next = shown + (event.key === 'ArrowRight' ? 16 : -16);
      setWidth(
        collapsed && event.key === 'ArrowRight' ? collapseBelow + 16 : next < collapseBelow ? minWidth : next,
      );
    } else if (event.key === 'Enter') {
      event.preventDefault();
      toggle();
    }
  };
  return (
    <SidebarContext.Provider value={{ collapsed, toggle }}>
      <aside
        className={`ds-sidebar ${collapsed ? 'is-collapsed' : ''} ${dragging || instant ? 'is-dragging' : ''}`}
        aria-label={label}
        style={{ flexBasis: shown, width: shown }}
      >
        {children}
        <button
          type="button"
          className="ds-sidebar-grip"
          aria-label={t.resize(shown)}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => setDragging(false)}
          onDoubleClick={toggle}
          onKeyDown={onKeyDown}
        >
          <span />
        </button>
      </aside>
    </SidebarContext.Provider>
  );
}

/** Bouton qui replie ou déplie la barre latérale. */
export function SidebarToggle() {
  const { collapsed, toggle } = useSidebar();
  const t = useMessages(sidebarMessages);
  return (
    <button
      type="button"
      className="icon-button ds-sidebar-toggle"
      aria-label={collapsed ? t.expand : t.collapse}
      onClick={toggle}
    >
      <PanelLeft size={20} />
    </button>
  );
}

/** Contenu affiché seulement quand la barre est dépliée (titre, carte d'aide…). */
export function SidebarExpanded({ children }: { children: ReactNode }) {
  return useSidebar().collapsed ? null : <>{children}</>;
}

/** Appel à l'action de la barre : pilule pleine largeur, réduite à son icône une fois repliée. */
export function SidebarAction({
  icon: Icon,
  label,
  variant = 'primary',
  href,
  onClick,
  disabled,
}: {
  icon: LucideIcon;
  label: string;
  variant?: 'primary' | 'soft' | 'outline';
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  const { collapsed } = useSidebar();
  const content = (
    <>
      <Icon size={18} aria-hidden="true" />
      {!collapsed && <span>{label}</span>}
    </>
  );
  const className = `ds-sidebar-action ds-sidebar-action-${variant}`;
  return href ? (
    <a className={className} href={href} aria-label={collapsed ? label : undefined}>
      {content}
    </a>
  ) : (
    <button
      type="button"
      className={className}
      onClick={onClick}
      disabled={disabled}
      aria-label={collapsed ? label : undefined}
    >
      {content}
    </button>
  );
}

export type SidebarNavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
  href?: string;
  badge?: string;
};

/** Navigation de la barre : libellés masqués une fois repliée, nom accessible conservé. */
export function SidebarNav({
  label,
  items,
  current,
  onSelect,
  onIntent,
}: {
  label: string;
  items: SidebarNavItem[];
  current: string;
  /**
   * Entrée choisie. Avec `href`, le lien suit son cours : une application à navigation interne
   * appelle `event.preventDefault()` (sauf Ctrl ou Cmd + clic) puis son routeur.
   */
  onSelect?: (id: string, event: MouseEvent<HTMLAnchorElement>) => void;
  /** Appelé dès qu'on vise une entrée (survol, doigt posé, focus) : y précharger l'écran. */
  onIntent?: (id: string) => void;
}) {
  const { collapsed } = useSidebar();
  return (
    <nav className="ds-sidebar-nav" aria-label={label}>
      {items.map(({ id, label: itemLabel, icon: Icon, href, badge }) => (
        <a
          key={id}
          href={href ?? `#${id}`}
          aria-current={current === id ? 'page' : undefined}
          aria-label={collapsed ? itemLabel : undefined}
          title={collapsed ? itemLabel : undefined}
          {...(onIntent && prefetchOn(() => onIntent(id)))}
          onClick={
            onSelect
              ? event => {
                  if (!href) event.preventDefault();
                  onSelect(id, event);
                }
              : undefined
          }
        >
          <Icon size={18} aria-hidden="true" />
          {!collapsed && (
            <>
              <span className="ds-sidebar-nav-label">{itemLabel}</span>
              {badge && <span className="ds-sidebar-nav-badge">{badge}</span>}
            </>
          )}
        </a>
      ))}
    </nav>
  );
}

export type PermissionRow = { label: string; allowed: boolean[] };

/** Tableau des droits par rôle, lisible au lecteur d'écran (« Autorisé » / « Non »). */
export function PermissionMatrix({
  caption,
  roles,
  rows,
}: {
  caption: string;
  roles: string[];
  rows: PermissionRow[];
}) {
  return (
    <div className="permission-matrix">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Action</th>
            {roles.map(role => (
              <th key={role} scope="col">
                {role}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              {row.allowed.map((allowed, index) => (
                <td key={roles[index]}>
                  {allowed ? (
                    <span className="permission-yes">
                      <Check size={14} aria-hidden="true" />
                      <span className="sr-only">Autorisé</span>
                    </span>
                  ) : (
                    <span className="permission-no">
                      <Minus size={14} aria-hidden="true" />
                      <span className="sr-only">Non</span>
                    </span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
