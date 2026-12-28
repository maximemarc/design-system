import { useDeferredValue, useState } from 'react';
import { Check, Code2, Copy, FlaskConical, Pause, Play, Search } from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import { type Notify } from '@/components/useToasts';
import { labCatalog, labStartNumber } from '@/components/lab/labCatalog';
import { type LabCategory, type LabEntry } from '@/components/lab/labTypes';
import '@/components/lab/lab.css';

const labCategories: LabCategory[] = [
  'Navigation',
  'Saisie',
  'Affichage',
  'Superposition',
  'Flux de travail',
];

function LabCard({ entry, number, notify }: { entry: LabEntry; number: number; notify: Notify }) {
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(entry.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      notify('Copie refusée par le navigateur. Sélectionnez le code manuellement.', 'warning');
    }
  };
  const { Demo } = entry;
  return (
    <article className={`specimen lab-card lab-card-${entry.id}`}>
      <div className="specimen-label">
        {number} <span>{entry.name}</span>
        <Badge>{entry.category}</Badge>
      </div>
      <p className="lab-card-description">{entry.description}</p>
      <div className="lab-demo">
        <Demo notify={notify} />
      </div>
      <div className="lab-card-footer">
        <button
          type="button"
          className="lab-code-toggle"
          aria-expanded={showCode}
          onClick={() => setShowCode(!showCode)}
        >
          <Code2 size={14} />
          {showCode ? 'Masquer le code' : 'Voir le code'}
        </button>
        {showCode && (
          <button type="button" className="lab-code-toggle" onClick={copy}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copié' : 'Copier'}
          </button>
        )}
      </div>
      {showCode && (
        <pre className="lab-code">
          <code>{entry.code}</code>
        </pre>
      )}
    </article>
  );
}

export default function ComponentLab({
  notify,
  entries = labCatalog,
  categories: categoryList = labCategories,
  startNumber = labStartNumber,
  eyebrow = 'Laboratoire',
  title = `${entries.length} composants prêts à composer.`,
  intro = 'Chaque pièce suit vos couleurs, arrondis et animations. Testez-la, puis copiez son exemple.',
  id = 'lab',
  pausable = false,
}: {
  notify: Notify;
  entries?: LabEntry[];
  categories?: LabCategory[];
  startNumber?: number;
  eyebrow?: string;
  title?: string;
  intro?: string;
  id?: string;
  /** Ajoute un bouton Pause qui fige toutes les animations de la section (WCAG 2.2.2). */
  pausable?: boolean;
}) {
  const [paused, setPaused] = useState(false);
  const categories: ('Tous' | LabCategory)[] = [
    'Tous',
    ...categoryList.filter(item => entries.some(entry => entry.category === item)),
  ];
  const [category, setCategory] = useState<'Tous' | LabCategory>('Tous');
  const [query, setQuery] = useState('');
  // Des dizaines de démonstrations à redessiner : la grille suit la frappe sans la ralentir.
  const normalized = useDeferredValue(query).trim().toLocaleLowerCase();
  const visible = entries
    .map((entry, index) => ({ entry, number: startNumber + index }))
    .filter(
      ({ entry }) =>
        (category === 'Tous' || entry.category === category) &&
        `${entry.name} ${entry.description}`.toLocaleLowerCase().includes(normalized),
    );
  return (
    <section className={`lab-section ${paused ? 'fx-paused' : ''}`} aria-labelledby={`${id}-title`}>
      <div className="lab-header">
        <div>
          <span className="eyebrow">
            <FlaskConical size={13} /> {eyebrow}
          </span>
          <h2 id={`${id}-title`}>{title}</h2>
          <p>{intro}</p>
        </div>
        {pausable && (
          <Button
            variant="secondary"
            size="small"
            aria-pressed={paused}
            onClick={() => setPaused(value => !value)}
          >
            {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
            {paused ? 'Reprendre les animations' : 'Mettre en pause'}
          </Button>
        )}
        <div className="lab-search input-wrap">
          <Search size={15} />
          <input
            aria-label="Filtrer les composants"
            placeholder="Filtrer…"
            value={query}
            onChange={event => setQuery(event.target.value)}
          />
        </div>
      </div>
      <div className="lab-filters" role="group" aria-label="Catégories">
        {categories.map(item => (
          <button
            key={item}
            type="button"
            aria-pressed={category === item}
            className={category === item ? 'selected' : ''}
            onClick={() => setCategory(item)}
          >
            {item}
            <span>
              {item === 'Tous' ? entries.length : entries.filter(entry => entry.category === item).length}
            </span>
          </button>
        ))}
      </div>
      {visible.length ? (
        <div className="lab-grid">
          {visible.map(({ entry, number }) => (
            <LabCard key={entry.id} entry={entry} number={number} notify={notify} />
          ))}
        </div>
      ) : (
        <div className="lab-empty">
          <strong>Aucun composant trouvé</strong>
          <p>Essayez un autre mot ou une autre catégorie.</p>
          <button
            type="button"
            className="lab-code-toggle"
            onClick={() => {
              setQuery('');
              setCategory('Tous');
            }}
          >
            Réinitialiser les filtres
          </button>
        </div>
      )}
    </section>
  );
}
