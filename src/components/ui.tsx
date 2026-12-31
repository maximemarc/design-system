import { forwardRef, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useMessages } from '@/lib/locale';
import { useDialog } from '@/lib/presence';

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & {
    /** `primary` : une seule fois par écran, pour l'action attendue. */
    variant?: 'primary' | 'secondary' | 'ghost';
    size?: 'small' | 'normal';
    /**
     * Action en cours : indicateur affiché aussitôt, nouveaux clics ignorés (donc pas de double
     * envoi, touche Entrée comprise), focus conservé.
     */
    pending?: boolean;
    /** Libellé pendant l'attente (« Envoi… ») ; à défaut, celui du bouton. */
    pendingLabel?: string;
  }
>(
  (
    {
      variant = 'primary',
      size = 'normal',
      className = '',
      pending = false,
      pendingLabel,
      onClick,
      children,
      ...props
    },
    ref,
  ) => (
    <button
      type="button"
      ref={ref}
      className={`button button-${variant} ${size === 'small' ? 'button-small' : ''} ${className}`}
      aria-busy={pending || undefined}
      aria-disabled={pending || undefined}
      onClick={pending ? event => event.preventDefault() : onClick}
      {...props}
    >
      {pending && <span className="button-spinner" aria-hidden="true" />}
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  ),
);
Button.displayName = 'Button';

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className={`switch ${checked ? 'checked' : ''}`}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );
}

export type BadgeTone = 'neutral' | 'success' | 'accent' | 'warning' | 'danger';

export function Badge({
  children,
  tone = 'neutral',
  dot = false,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  dot?: boolean;
}) {
  return (
    <span className={`badge badge-${tone}`}>
      {dot && <span className="badge-dot" aria-hidden="true" />}
      {children}
    </span>
  );
}

const modalMessages = { fr: { close: 'Fermer' }, en: { close: 'Close' } };

export function Modal({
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
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const t = useMessages(modalMessages);
  useDialog(ref, open);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={titleId}
      onCancel={event => {
        // Annuler un sélecteur de fichiers, ou une fenêtre ouverte par-dessus, remonte jusqu'ici.
        if (event.target !== event.currentTarget) return;
        // Échap : on garde la main pour animer la sortie.
        event.preventDefault();
        onClose();
      }}
      onClick={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-heading">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="icon-button" onClick={onClose} aria-label={t.close}>
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}

/**
 * Ligne de réglage : ce qu'on règle à gauche, le contrôle à droite (dessous quand la place manque).
 * Le contrôle garde son propre nom accessible (`label` d'un `Switch`, d'un `SegmentedControl`…).
 */
export function SettingRow({
  title,
  description,
  children,
}: {
  title: string;
  /** Effet du réglage, en une phrase. */
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="setting-row">
      <div className="setting-row-text">
        <p className="setting-row-title">{title}</p>
        {description && <p className="setting-row-description">{description}</p>}
      </div>
      <div className="setting-row-control">{children}</div>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  /** Catégorie de la section. Facultatif : à omettre quand il n'apprend rien que le titre ne dise. */
  eyebrow?: string;
  title: string;
  description: string;
}) {
  return (
    <div className="section-heading">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}
