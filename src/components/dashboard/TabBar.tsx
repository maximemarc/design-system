import { type LucideIcon } from 'lucide-react';
import { useMessages } from '@/lib/locale';
import { prefetchOn } from '@/lib/prefetch';

export type TabBarItem = { id: string; label: string; icon: LucideIcon };

const messages = { fr: { label: 'Navigation principale' }, en: { label: 'Main navigation' } };

/** Barre d'onglets mobile : zones de 52 px, onglet courant en accent doux. */
export function TabBar({
  items,
  current,
  onChange,
  onIntent,
  label,
}: {
  items: TabBarItem[];
  current: string;
  onChange: (id: string) => void;
  /** Appelé dès qu'on vise une entrée (survol, doigt posé, focus) : y précharger l'écran. */
  onIntent?: (id: string) => void;
  label?: string;
}) {
  const t = useMessages(messages);
  return (
    <nav
      className="tab-bar"
      aria-label={label ?? t.label}
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map(({ id, label: itemLabel, icon: Icon }) => (
        <button
          key={id}
          type="button"
          className="tab-bar-item"
          aria-current={current === id ? 'page' : undefined}
          onClick={() => onChange(id)}
          {...(onIntent && prefetchOn(() => onIntent(id)))}
        >
          <Icon size={22} aria-hidden="true" />
          <span>{itemLabel}</span>
        </button>
      ))}
    </nav>
  );
}
