export type KeyboardLayout = 'azerty' | 'qwerty';

/** Doigt qui frappe une touche, dans la méthode à dix doigts. */
export type Finger =
  | 'pinky-left'
  | 'ring-left'
  | 'middle-left'
  | 'index-left'
  | 'index-right'
  | 'middle-right'
  | 'ring-right'
  | 'pinky-right'
  | 'thumb';

export type KeyboardKey = {
  /** Caractère sans majuscule ; sert aussi d'identifiant. */
  base: string;
  /** Caractère obtenu avec Maj ; absent pour une lettre, dont la majuscule va de soi. */
  shift?: string;
  finger: Finger;
};

/** Une main à cinq colonnes, puis l'autre : la même répartition vaut pour les quatre rangées. */
const fingers: Finger[] = [
  'pinky-left',
  'ring-left',
  'middle-left',
  'index-left',
  'index-left',
  'index-right',
  'index-right',
  'middle-right',
  'ring-right',
  'pinky-right',
];

/** « &1 » : touche « & », et « 1 » avec Maj. « a » : lettre seule. */
const row = (keys: string): KeyboardKey[] =>
  keys.split(' ').map((key, index) => {
    const [base, shift] = [...key];
    return { base, shift, finger: fingers[Math.min(index, fingers.length - 1)] };
  });

export const keyboardLayouts: Record<KeyboardLayout, KeyboardKey[][]> = {
  azerty: [
    row('&1 é2 "3 \'4 (5 -6 è7 _8 ç9 à0 )° =+'),
    row('a z e r t y u i o p ^¨ $£'),
    row('q s d f g h j k l m ù% *µ'),
    row('w x c v b n ,? ;. :/ !§'),
  ],
  qwerty: [
    row('1! 2@ 3# 4$ 5% 6^ 7& 8* 9( 0) -_ =+'),
    row('q w e r t y u i o p [{ ]}'),
    row('a s d f g h j k l ;: \'" \\|'),
    row('z x c v b n m ,< .> /?'),
  ],
};

/** Accents composés : la touche morte se frappe d'abord, puis la lettre. */
const deadKeys: Record<string, { base: string; shift: boolean }> = {
  '\u0302': { base: '^', shift: false },
  '\u0308': { base: '^', shift: true },
};

export type Keystroke = { base: string; shift: boolean; finger: Finger };

/**
 * Touche à frapper pour obtenir `char` : sa position, le doigt, et s'il faut Maj. Pour « ê » en
 * AZERTY, c'est la touche morte « ^ », frappée la première. `undefined` : introuvable au clavier.
 */
export function keystrokeFor(char: string, layout: KeyboardLayout): Keystroke | undefined {
  if (char === ' ') return { base: ' ', shift: false, finger: 'thumb' };
  // Apostrophes et guillemets typographiques : la touche droite correspondante.
  const plain = char.replace(/[’‘]/, "'").replace(/[“”«»]/, '"');
  const keys = keyboardLayouts[layout].flat();
  const direct = keys.find(key => key.base === plain);
  if (direct) return { base: direct.base, shift: false, finger: direct.finger };
  const shifted = keys.find(
    key => key.shift === plain || (!key.shift && key.base !== plain && key.base.toUpperCase() === plain),
  );
  if (shifted) return { base: shifted.base, shift: true, finger: shifted.finger };
  const [letter, accent] = plain.normalize('NFD');
  const dead = layout === 'azerty' && accent ? deadKeys[accent] : undefined;
  const key = dead ? keys.find(item => item.base === dead.base) : keys.find(item => item.base === letter);
  return key && { base: key.base, shift: dead?.shift ?? false, finger: key.finger };
}
