import {
  memo,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from 'react';

/**
 * Un caractère invisible reste toujours dans le champ : sans lui, « effacer » dans un champ vide
 * n'envoie aucun événement sur les claviers de téléphone.
 */
const sentinel = '\u00a0';
/** Accent mort en attente de sa lettre (« ^ » avant « ê ») : ce n'est pas encore une frappe. */
const pendingAccent = /[\^¨`´~]$/;

/** Un mot et l'espace qui le suit. Redessiné seulement quand ses propres lettres changent. */
const Word = memo(function Word({ text, start, typed }: { text: string; start: number; typed: string }) {
  return (
    <span data-start={start}>
      {[...text].map((char, index) => (
        <span
          key={index}
          className={typed[index] === '1' ? 'is-right' : typed[index] === '0' ? 'is-wrong' : undefined}
        >
          {char}
        </span>
      ))}
    </span>
  );
});

/**
 * Texte à recopier : lettres justes, fausses et à venir, curseur qui glisse, défilement ligne à
 * ligne. La saisie passe par un vrai champ de texte (invisible), donc les accents composés et les
 * claviers de téléphone fonctionnent ; coller est refusé.
 *
 * Le composant n'évalue rien : il annonce chaque caractère (`onInsert`) ou effacement (`onErase`),
 * et dessine `typed`. Vitesse, précision et fin de partie restent à l'application.
 */
export function TypingText({
  text,
  typed,
  onInsert,
  onErase,
  label,
  focusHint,
  lines = 3,
  disabled = false,
  focusKey,
}: {
  text: string;
  /** Une entrée par caractère déjà frappé : `true` juste, `false` faux. */
  typed: boolean[];
  onInsert: (char: string) => void;
  onErase: () => void;
  /** Nom de la zone de frappe, lu par les lecteurs d'écran. */
  label: string;
  /** Invitation affichée quand la zone n'a pas le focus (« Clique ici, puis tape »). */
  focusHint: string;
  /** Lignes visibles à la fois. */
  lines?: number;
  /** Partie finie : plus de saisie. */
  disabled?: boolean;
  /** Le focus revient dans la zone à chaque changement de cette valeur (nouvelle partie). */
  focusKey?: string | number;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const flow = useRef<HTMLDivElement>(null);
  const caret = useRef<HTMLSpanElement>(null);
  /** Caractères de la composition en cours déjà transmis. */
  const sent = useRef('');
  const [width, setWidth] = useState(0);

  const words = useMemo(
    () => [...text.matchAll(/\s+|\S+\s*/g)].map(match => ({ word: match[0], start: match.index })),
    [text],
  );
  const marks = typed.map(right => (right ? '1' : '0')).join('');

  useEffect(() => {
    if (!disabled) input.current?.focus({ preventScroll: true });
  }, [focusKey, disabled]);

  useEffect(() => {
    const element = flow.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Curseur et défilement : lus sur la lettre attendue, donc justes quel que soit le retour à la ligne.
  const position = typed.length;
  useLayoutEffect(() => {
    if (!flow.current || !caret.current) return;
    const atEnd = position >= text.length;
    const target = atEnd ? text.length - 1 : position;
    let word = words[0];
    for (const item of words) if (item.start <= target) word = item;
    const element =
      word &&
      flow.current.querySelector<HTMLElement>(`[data-start="${word.start}"]`)?.children[target - word.start];
    if (!(element instanceof HTMLElement)) return;
    const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = element;
    caret.current.style.transform = `translate(${offsetLeft + (atEnd ? offsetWidth : 0)}px, ${offsetTop}px)`;
    caret.current.style.height = `${offsetHeight}px`;
    const lineHeight = parseFloat(getComputedStyle(flow.current).lineHeight);
    const line = Math.round(offsetTop / lineHeight);
    flow.current.style.transform = `translateY(${-Math.max(0, line - 1) * lineHeight}px)`;
  }, [position, text, words, width]);

  const reset = (field: HTMLInputElement) => {
    sent.current = '';
    field.value = sentinel;
    field.setSelectionRange(1, 1);
  };

  const read = (field: HTMLInputElement, composing: boolean) => {
    if (!field.value.includes(sentinel) && field.value === '') {
      onErase();
      reset(field);
      return;
    }
    const current = field.value.replace(sentinel, '');
    if (composing && pendingAccent.test(current)) return;
    let common = 0;
    while (common < sent.current.length && sent.current[common] === current[common]) common++;
    for (let index = sent.current.length; index > common; index--) onErase();
    for (const char of current.slice(common)) onInsert(char);
    if (composing) sent.current = current;
    else reset(field);
  };

  return (
    <div
      className="typing-text"
      data-disabled={disabled || undefined}
      style={{ '--typing-lines': lines } as CSSProperties}
      onPointerDown={event => {
        if (disabled) return;
        event.preventDefault();
        input.current?.focus({ preventScroll: true });
      }}
    >
      <input
        ref={input}
        className="typing-text-input"
        type="text"
        aria-label={label}
        aria-describedby={`${id}-text`}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="next"
        disabled={disabled}
        defaultValue={sentinel}
        onInput={(event: FormEvent<HTMLInputElement>) =>
          read(event.currentTarget, (event.nativeEvent as InputEvent).isComposing)
        }
        onCompositionEnd={event => read(event.currentTarget, false)}
        onFocus={event => reset(event.currentTarget)}
        onKeyDown={event => {
          // Le curseur du champ caché ne bouge pas : il n'y a qu'un endroit où taper.
          if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) event.preventDefault();
        }}
        onPaste={event => event.preventDefault()}
        onDrop={event => event.preventDefault()}
      />
      <p id={`${id}-text`} className="sr-only">
        {text}
      </p>
      <div className="typing-text-view" aria-hidden="true">
        <div ref={flow} className="typing-text-flow">
          <span ref={caret} className="typing-text-caret" data-idle={position === 0 || undefined} />
          {words.map(({ word, start }) => (
            <Word key={start} text={word} start={start} typed={marks.slice(start, start + word.length)} />
          ))}
        </div>
      </div>
      {!disabled && (
        <p className="typing-text-hint" aria-hidden="true">
          <span>{focusHint}</span>
        </p>
      )}
    </div>
  );
}
