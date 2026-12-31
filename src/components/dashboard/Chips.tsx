import { LogOut, X, type LucideIcon } from 'lucide-react';
import { useMessages } from '@/lib/locale';
import { Button } from '../ui';
import { AppIcon } from './AppIcon';

const userMessages = { fr: { signOut: 'Se déconnecter' }, en: { signOut: 'Sign out' } };

/** Raccourci épinglé. En mode édition, il devient un bouton de retrait. */
export function FavoriteChip({
  name,
  href,
  src,
  icon,
  editing = false,
  onRemove,
}: {
  name: string;
  href: string;
  src?: string;
  icon?: LucideIcon;
  editing?: boolean;
  onRemove?: () => void;
}) {
  if (editing) {
    return (
      <button
        type="button"
        className="favorite-chip is-editing"
        onClick={onRemove}
        aria-label={`Retirer ${name} des épinglés`}
      >
        {name}
        <X size={14} aria-hidden="true" />
      </button>
    );
  }
  return (
    <a className="favorite-chip" href={href} target="_blank" rel="noopener noreferrer">
      <AppIcon label={name} src={src} icon={icon} size="xs" round />
      {name}
    </a>
  );
}

/** Utilisateur connecté, avec son rôle et la déconnexion. */
export function UserChip({
  name,
  role,
  signOutHref,
  onSignOut,
  compact = false,
}: {
  name: string;
  role?: string;
  signOutHref?: string;
  onSignOut?: () => void;
  /** Place étroite (barre latérale) : déconnexion en icône, au nom accessible inchangé. */
  compact?: boolean;
}) {
  const t = useMessages(userMessages);
  const signOut = compact ? (
    <>
      <LogOut size={18} aria-hidden="true" />
      <span className="sr-only">{t.signOut}</span>
    </>
  ) : (
    t.signOut
  );
  return (
    <div className="user-chip" data-compact={compact || undefined}>
      <span className="user-chip-avatar" aria-hidden="true">
        {name.charAt(0).toUpperCase()}
      </span>
      <span className="user-chip-text">
        <span className="user-chip-name">{name}</span>
        {role && <span className="user-chip-role">{role}</span>}
      </span>
      {signOutHref ? (
        <a className="button button-ghost button-small user-chip-action" href={signOutHref}>
          {signOut}
        </a>
      ) : onSignOut ? (
        <Button variant="ghost" size="small" className="user-chip-action" onClick={onSignOut}>
          {signOut}
        </Button>
      ) : null}
    </div>
  );
}
