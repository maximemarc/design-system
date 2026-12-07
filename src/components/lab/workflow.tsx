import './workflow.css';
import { useDialog } from '@/lib/presence';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useDragDrop } from '@/lib/useDragDrop';
import { ArrowLeft, ArrowRight, CornerDownLeft, GripVertical, Search } from 'lucide-react';

export type KanbanColumn = { id: string; title: string };
export type KanbanCard = { id: string; title: string; columnId: string; tag?: string };

export function KanbanBoard({
  columns,
  cards,
  onMove,
}: {
  columns: KanbanColumn[];
  cards: KanbanCard[];
  onMove: (cardId: string, columnId: string) => void;
}) {
  // Glisser au pointeur ; les boutons flèches restent l'alternative au clavier.
  const { bind, dragging, over } = useDragDrop((cardId, columnId) => {
    if (cards.some(card => card.id === cardId && card.columnId !== columnId)) onMove(cardId, columnId);
  });
  return (
    <div
      className="lab-kanban"
      style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(180px, 1fr))` }}
    >
      {columns.map((column, columnIndex) => {
        const items = cards.filter(card => card.columnId === column.id);
        return (
          <section
            key={column.id}
            aria-label={column.title}
            data-drop-id={column.id}
            className={`lab-kanban-column ${over === column.id ? 'over' : ''}`}
          >
            <header>
              <strong>{column.title}</strong>
              <span>{items.length}</span>
            </header>
            <ul>
              {items.map(card => (
                <li
                  key={card.id}
                  {...bind(card.id)}
                  className={`lab-kanban-card ${dragging === card.id ? 'dragging' : ''}`}
                >
                  <span className="lab-kanban-grip" data-drag-handle aria-hidden="true">
                    <GripVertical size={14} />
                  </span>
                  <div>
                    <span>{card.title}</span>
                    {card.tag && <small>{card.tag}</small>}
                  </div>
                  <div className="lab-kanban-move">
                    <button
                      type="button"
                      aria-label={`Déplacer « ${card.title} » vers ${columns[columnIndex - 1]?.title ?? ''}`}
                      disabled={columnIndex === 0}
                      onClick={() => onMove(card.id, columns[columnIndex - 1].id)}
                    >
                      <ArrowLeft size={12} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Déplacer « ${card.title} » vers ${columns[columnIndex + 1]?.title ?? ''}`}
                      disabled={columnIndex === columns.length - 1}
                      onClick={() => onMove(card.id, columns[columnIndex + 1].id)}
                    >
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </li>
              ))}
              {!items.length && <li className="lab-kanban-empty">Déposez une carte ici</li>}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export type Command = {
  id: string;
  label: string;
  group: string;
  icon?: ReactNode;
  shortcut?: string;
  run: () => void;
};

export function CommandPalette({
  open,
  onClose,
  commands,
}: {
  open: boolean;
  onClose: () => void;
  commands: Command[];
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [highlight, setHighlight] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  const id = useId();
  // Remet la recherche à zéro à chaque ouverture, pendant le rendu plutôt que dans l'effet.
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQuery('');
      setHighlight(0);
    }
  }
  // Ouverte au clavier, des dizaines de fois par jour : ni animation ni attente à la fermeture.
  useDialog(ref, open, false);
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);
  const matches = commands.filter(command =>
    `${command.label} ${command.group}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  );
  const groups = [...new Set(matches.map(command => command.group))];
  const run = (command: Command) => {
    onClose();
    command.run();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlight(previous => Math.min(previous + 1, matches.length - 1));
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlight(previous => Math.max(previous - 1, 0));
    }
    if (event.key === 'Enter' && matches[highlight]) {
      event.preventDefault();
      run(matches[highlight]);
    }
  };
  return (
    <dialog
      ref={ref}
      className="lab-command"
      aria-label="Palette de commandes"
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
      onClick={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="lab-command-search">
        <Search size={17} aria-hidden="true" />
        <input
          ref={inputRef}
          role="combobox"
          aria-expanded="true"
          aria-controls={`${id}-list`}
          aria-activedescendant={matches[highlight] ? `${id}-${matches[highlight].id}` : undefined}
          aria-label="Rechercher une commande"
          placeholder="Que voulez-vous faire ?"
          value={query}
          onChange={event => {
            setQuery(event.target.value);
            setHighlight(0);
          }}
          onKeyDown={onKeyDown}
        />
        <kbd>Échap</kbd>
      </div>
      <div id={`${id}-list`} role="listbox" aria-label="Commandes" className="lab-command-list">
        {groups.map(group => (
          <div key={group} role="group" aria-label={group}>
            <span className="lab-command-group">{group}</span>
            {matches
              .filter(command => command.group === group)
              .map(command => {
                const index = matches.indexOf(command);
                return (
                  <div
                    key={command.id}
                    id={`${id}-${command.id}`}
                    role="option"
                    aria-selected={index === highlight}
                    className={index === highlight ? 'highlight' : ''}
                    onMouseEnter={() => setHighlight(index)}
                    onClick={() => run(command)}
                  >
                    {command.icon}
                    <span>{command.label}</span>
                    {command.shortcut ? (
                      <kbd>{command.shortcut}</kbd>
                    ) : (
                      index === highlight && <CornerDownLeft size={13} />
                    )}
                  </div>
                );
              })}
          </div>
        ))}
        {!matches.length && <p className="lab-empty-line">Aucune commande pour « {query} ».</p>}
      </div>
    </dialog>
  );
}
