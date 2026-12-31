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
   * « amour » : rose, cœurs et rayons ronds, pour un mariage ou une fête. Les autres teintent les
   * neutres d'une seule couleur : encre (bleu nuit), menthe, papier (sépia), mousse, peche (fond
   * pêche, accent prune), graphite (monochrome), lagon.
   * `accent` et `radius`, s'ils sont donnés, l'emportent sur ceux du préréglage.
   */
  preset?: ThemePreset;
};

export type ThemePreset = 'amour' | 'encre' | 'menthe' | 'papier' | 'mousse' | 'peche' | 'graphite' | 'lagon';

type PresetValues = {
  accent: string;
  radius: number;
  light: Record<string, string>;
  dark: Record<string, string>;
};

/**
 * Préréglage teinté : fonds, textes et traits tirés d'une seule teinte, donc accordés entre eux.
 * Les parts de teinte gardent --muted à 7:1 et --text bien au-delà, en clair comme en sombre ;
 * l'encre d'accent est calculée par `accentContrast`.
 */
function tinted(accent: string, tint: string): PresetValues {
  const light = (weight: number) => mixHex(tint, '#ffffff', weight);
  return {
    accent,
    radius: 12,
    light: {
      '--bg': light(0.05),
      '--surface': '#ffffff',
      '--muted-surface': light(0.09),
      '--text': mixHex(tint, '#1b1e1c', 0.12),
      '--muted': mixHex(tint, '#3a3e3b', 0.18),
      '--border': light(0.18),
      '--border-strong': light(0.32),
      '--chart-rest': light(0.32),
      '--elevated-shadow': `0 8px 34px ${tint}0f`,
    },
    dark: {
      '--bg': mixHex(tint, '#101211', 0.07),
      '--surface': mixHex(tint, '#1b1e1c', 0.09),
      '--muted-surface': mixHex(tint, '#252927', 0.1),
      '--text': mixHex(tint, '#f4f6f5', 0.06),
      '--muted': mixHex(tint, '#c6cdc9', 0.1),
      '--border': mixHex(tint, '#343a37', 0.12),
      '--border-strong': mixHex(tint, '#49514d', 0.12),
      '--chart-rest': mixHex(tint, '#49514d', 0.12),
      '--elevated-shadow': '0 0 #0000',
    },
  };
}

/** Préréglages : chaque valeur a été vérifiée en contraste (texte 4,5:1, encre d'accent comprise). */
export const themePresets: Record<ThemePreset, PresetValues> = {
  encre: tinted('#1f6fa8', '#1f4fa8'),
  menthe: tinted('#0f766e', '#0f9b8e'),
  papier: tinted('#8a4b2a', '#c9913f'),
  mousse: tinted('#3d6b35', '#5f9a3f'),
  peche: tinted('#9a3f6b', '#f08a5d'),
  graphite: tinted('#59616e', '#7a828a'),
  lagon: tinted('#0b7285', '#12a8bd'),
  amour: {
    accent: '#c52c73',
    radius: 16,
    light: {
      '--bg': '#fdf8fa',
      '--surface': '#ffffff',
      '--muted-surface': '#fbf0f4',
      '--text': '#2e2229',
      '--muted': '#5a4650',
      '--border': '#f1e4eb',
      '--border-strong': '#e6cfda',
      '--accent-ink': '#b0245f',
      '--celebration': '#e8789c',
      '--celebration-ink': '#a3214f',
      '--celebration-soft': '#fde9f0',
      '--chart-rest': '#d9c3ce',
      '--elevated-shadow': '0 8px 34px #c52c730f',
    },
    dark: {
      '--bg': '#181014',
      '--surface': '#261a20',
      '--muted-surface': '#312229',
      '--text': '#f7ecf1',
      '--muted': '#d0b9c4',
      '--border': '#3e2b34',
      '--border-strong': '#553b47',
      '--accent-ink': '#f4a6c4',
      '--celebration': '#e8789c',
      '--celebration-ink': '#f7b6cc',
      '--celebration-soft': '#3a2430',
      '--chart-rest': '#5a4450',
      '--elevated-shadow': '0 0 #0000',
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
    '--card-padding': density === 'Compact' ? '13px' : '21px',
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
