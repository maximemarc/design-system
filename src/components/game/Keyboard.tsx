import { memo, type CSSProperties } from 'react';
import { useMessages } from '@/lib/locale';
import { keyboardLayouts, keystrokeFor, type Finger, type KeyboardLayout } from './keyboardLayouts';

const messages = {
  fr: {
    space: 'Espace',
    shift: 'Maj',
    next: 'Prochaine touche : ',
    misses: (key: string, count: number) => `${key} : ${count} erreur${count > 1 ? 's' : ''}`,
    fingers: {
      'pinky-left': 'auriculaire gauche',
      'ring-left': 'annulaire gauche',
      'middle-left': 'majeur gauche',
      'index-left': 'index gauche',
      'index-right': 'index droit',
      'middle-right': 'majeur droit',
      'ring-right': 'annulaire droit',
      'pinky-right': 'auriculaire droit',
      thumb: 'pouce',
    } satisfies Record<Finger, string>,
  },
  en: {
    space: 'Space',
    shift: 'Shift',
    next: 'Next key: ',
    misses: (key: string, count: number) => `${key}: ${count} mistake${count > 1 ? 's' : ''}`,
    fingers: {
      'pinky-left': 'left little finger',
      'ring-left': 'left ring finger',
      'middle-left': 'left middle finger',
      'index-left': 'left index finger',
      'index-right': 'right index finger',
      'middle-right': 'right middle finger',
      'ring-right': 'right ring finger',
      'pinky-right': 'right little finger',
      thumb: 'thumb',
    } satisfies Record<Finger, string>,
  },
};

/**
 * Clavier dessiné, AZERTY ou QWERTY. Avec `nextChar`, il guide la frappe : touche à enfoncer, Maj
 * du côté opposé s'il en faut une, et doigt nommé en toutes lettres. Avec `heat`, il montre les
 * touches les plus ratées, compte écrit sur la touche (jamais la couleur seule).
 *
 * Le dessin est décoratif : les lecteurs d'écran reçoivent la touche et le doigt, ou la liste des
 * erreurs, en texte.
 */
export const Keyboard = memo(function Keyboard({
  layout,
  nextChar,
  heat,
}: {
  layout: KeyboardLayout;
  /** Prochain caractère à taper ; `null` ou absent : aucun guide. */
  nextChar?: string | null;
  /** Nombre d'erreurs par caractère attendu : `{ e: 12, ' ': 3 }`. */
  heat?: Record<string, number>;
}) {
  const t = useMessages(messages);
  const stroke = nextChar ? keystrokeFor(nextChar, layout) : undefined;
  // Maj se tient avec la main qui ne frappe pas.
  const shiftSide = stroke?.shift ? (stroke.finger.endsWith('left') ? 'right' : 'left') : undefined;

  const misses = new Map<string, number>();
  for (const [char, count] of Object.entries(heat ?? {})) {
    const base = keystrokeFor(char, layout)?.base;
    if (base && count > 0) misses.set(base, (misses.get(base) ?? 0) + count);
  }
  const most = Math.max(1, ...misses.values());

  const key = (base: string, label: string, className = '', shift?: string, finger?: Finger) => {
    const count = misses.get(base) ?? 0;
    return (
      <span
        key={base}
        className={`keyboard-key ${className}`}
        data-next={stroke?.base === base || undefined}
        data-finger={finger}
        data-hot={count ? '' : undefined}
        style={count ? ({ '--heat': count / most } as CSSProperties) : undefined}
      >
        {shift && <span className="keyboard-key-shift">{shift}</span>}
        {label}
        {count > 0 && <span className="keyboard-key-count">{count}</span>}
      </span>
    );
  };
  const shiftKey = (side: 'left' | 'right') => (
    <span className="keyboard-key is-shift" data-next={shiftSide === side || undefined}>
      {t.shift}
    </span>
  );

  return (
    <div className="keyboard" data-mode={heat ? 'heat' : 'guide'}>
      <div className="keyboard-rows" aria-hidden="true">
        {keyboardLayouts[layout].map((row, index) => (
          <div key={index} className="keyboard-row">
            {index === 3 && shiftKey('left')}
            {row.map(({ base, shift, finger }) =>
              key(
                base,
                shift ? base : base.toUpperCase(),
                base === 'f' || base === 'j' ? 'is-home' : '',
                shift,
                finger,
              ),
            )}
            {index === 3 && shiftKey('right')}
          </div>
        ))}
        <div className="keyboard-row">{key(' ', t.space, 'is-space', undefined, 'thumb')}</div>
      </div>
      {nextChar !== undefined && (
        <p className="keyboard-guide">
          {stroke && nextChar && (
            <>
              <span className="sr-only">{t.next}</span>
              <kbd>{nextChar === ' ' ? t.space : nextChar}</kbd>
              <span>
                {stroke.shift && `${t.shift} + `}
                {t.fingers[stroke.finger]}
              </span>
            </>
          )}
        </p>
      )}
      {misses.size > 0 && (
        <ul className="sr-only">
          {[...misses]
            .sort(([, a], [, b]) => b - a)
            .map(([base, count]) => (
              <li key={base}>{t.misses(base === ' ' ? t.space : base, count)}</li>
            ))}
        </ul>
      )}
    </div>
  );
});
