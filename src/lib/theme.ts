import { type CSSProperties } from 'react';

/** Accent par défaut de design-system. : la sauge. */
export const defaultAccent = '#477b60';

/**
 * Couleurs dérivées d'un accent : texte posé sur l'accent, et encre de
 * l'accent sur fond clair ou sombre, assez contrastées pour être lues.
 */
export function accentContrast(color: string) {
  const rgb = [1, 3, 5].map(index => parseInt(color.slice(index, index + 2), 16) / 255);
  const linear = rgb.map(channel =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  const luminance = linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  // Encres tirées de l'accent lui-même (éclairci ou assombri), et non d'une couleur fixe :
  // un accent rose garde une encre rose, en texte comme dans l'anneau de focus.
  return {
    onAccent: luminance > 0.179 ? '#172019' : '#ffffff',
    lightInk: luminance > 0.183 ? mixHex(color, '#000000', 0.4) : color,
    darkInk: luminance < 0.24 ? mixHex(color, '#ffffff', 0.4) : color,
  };
}

/** Mélange `color` et `other` : `weight` est la part de `color` (0 à 1). */
function mixHex(color: string, other: string, weight: number) {
  const channel = (hex: string, index: number) => parseInt(hex.slice(index, index + 2), 16);
  return `#${[1, 3, 5]
    .map(index => Math.round(channel(color, index) * weight + channel(other, index) * (1 - weight)))
    .map(value => value.toString(16).padStart(2, '0'))
    .join('')}`;
}

export type DesignSystemStyleOptions = {
  /** Couleur d'accent, en #rrggbb. */
  accent?: string;
  dark?: boolean;
  /** Rayon des conteneurs, en pixels. */
  radius?: number;
  /** false coupe les transitions (--motion-duration à 0). */
  motion?: boolean;
  density?: 'Compact' | 'Confort';
  /**
   * Préréglage complet : couleurs de fond, encres, bordures et second accent.
   * « amour » : rose, cœurs et rayons ronds, pour un mariage ou une fête.
   * `accent` et `radius`, s'ils sont donnés, l'emportent sur ceux du préréglage.
   */
  preset?: ThemePreset;
};

export type ThemePreset = 'amour';

type PresetValues = {
  accent: string;
  radius: number;
  light: Record<string, string>;
  dark: Record<string, string>;
};

/** Préréglages : chaque valeur a été vérifiée en contraste (texte 4,5:1, encre d'accent comprise). */
export const themePresets: Record<ThemePreset, PresetValues> = {
  amour: {
    accent: '#c52c73',
    radius: 16,
    light: {
      '--bg': '#fdf8fa',
      '--surface': '#ffffff',
      '--muted-surface': '#fbf0f4',
      '--text': '#2e2229',
      '--muted': '#6f5a64',
      '--border': '#f1e4eb',
      '--border-strong': '#e6cfda',
      '--accent-ink': '#b0245f',
      '--celebration': '#e8789c',
      '--celebration-ink': '#a3214f',
      '--celebration-soft': '#fde9f0',
      '--chart-rest': '#d9c3ce',
      '--elevated-shadow': '0 14px 30px #c52c7314',
    },
    dark: {
      '--bg': '#1d1419',
      '--surface': '#261a20',
      '--muted-surface': '#312229',
      '--text': '#f7ecf1',
      '--muted': '#c3a9b5',
      '--border': '#3e2b34',
      '--border-strong': '#553b47',
      '--accent-ink': '#f4a6c4',
      '--celebration': '#e8789c',
      '--celebration-ink': '#f7b6cc',
      '--celebration-soft': '#3a2430',
      '--chart-rest': '#5a4450',
      '--elevated-shadow': '0 14px 30px #00000055',
    },
  },
};

export type DesignSystemClassOptions = {
  dark?: boolean;
  /**
   * « public » : échelle grand public (texte 16 px, boutons de 48 px, cibles tactiles
   * de 44 px au moins). Par défaut, l'échelle dense de la vitrine.
   */
  scale?: 'vitrine' | 'public';
  className?: string;
};

/** Classes de la racine : `<div className={designSystemClassName({ dark, scale: 'public' })}>`. */
export function designSystemClassName({
  dark = false,
  scale = 'vitrine',
  className = '',
}: DesignSystemClassOptions = {}) {
  return ['design-system', dark ? 'dark' : '', scale === 'public' ? 'scale-public' : '', className]
    .filter(Boolean)
    .join(' ');
}

/**
 * Variables CSS d'un thème, à poser en style sur la racine `.design-system` :
 * `<div className={`design-system ${dark ? 'dark' : ''}`} style={designSystemStyle({ dark })}>`.
 */
export function designSystemStyle({
  accent,
  dark = false,
  radius,
  motion = true,
  density = 'Confort',
  preset,
}: DesignSystemStyleOptions = {}): CSSProperties {
  const values = preset ? themePresets[preset] : undefined;
  const color = accent ?? values?.accent ?? defaultAccent;
  const contrast = accentContrast(color);
  return {
    '--accent': color,
    '--on-accent': contrast.onAccent,
    '--accent-ink': dark ? contrast.darkInk : contrast.lightInk,
    '--radius': `${radius ?? values?.radius ?? 12}px`,
    // Mouvement permis : on laisse la valeur de tokens.css, que le réglage « mouvement
    // réduit » du système ramène à zéro (un style en ligne l'emporterait sur la requête média).
    ...(motion ? {} : { '--motion-duration': '0ms' }),
    '--card-padding': density === 'Compact' ? '20px' : '24px',
    // Le préréglage n'impose son encre d'accent que si l'accent est le sien.
    ...(values
      ? withoutForeignInk(dark ? values.dark : values.light, accent === undefined || accent === values.accent)
      : {}),
  } as CSSProperties;
}

function withoutForeignInk(vars: Record<string, string>, ownAccent: boolean) {
  if (ownAccent) return vars;
  const rest = { ...vars };
  delete rest['--accent-ink'];
  return rest;
}
