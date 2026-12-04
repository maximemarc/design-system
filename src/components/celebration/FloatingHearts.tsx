import { useMemo, type CSSProperties } from 'react';

const heartPath =
  'M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z';

/** Pseudo-aléa stable : la même page affiche toujours les mêmes cœurs. */
function seeded(index: number) {
  const x = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Cœurs flottants en fond de page, surtout sur les bords. À poser dans un conteneur
 * `position: relative` ; ils se fondent dans le fond (mélange multiplicatif en clair,
 * écran en sombre) et s'immobilisent si le mouvement est réduit. Purement décoratifs.
 *
 * `clearColumn` (largeur CSS, par exemple `'min(42rem, 100% - 2rem)'`) laisse libre une
 * colonne centrale de cette largeur : tous les cœurs restent dans les marges, rétrécis si
 * elles sont étroites, absents si elles sont nulles. Sans elle, rien ne change.
 */
export function FloatingHearts({
  count = 24,
  edgeShare = 0.7,
  clearColumn,
}: {
  count?: number;
  edgeShare?: number;
  clearColumn?: string;
}) {
  const hearts = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => {
        const motion = {
          top: `${(((index + seeded(index + 3)) / count) * 98).toFixed(1)}%`,
          '--heart-weight': (0.35 + seeded(index + 23) * 0.65).toFixed(2),
          animationDelay: `-${(seeded(index + 31) * 9).toFixed(1)}s`,
          animationDuration: `${(7 + seeded(index + 37) * 6).toFixed(1)}s`,
        };
        if (clearColumn) {
          // Marge de chaque côté de la colonne ; 6 px de jeu pour la rotation de l'animation.
          const margin = '(100% - var(--hearts-column)) / 2';
          const size = Math.round(12 + seeded(index + 11) * 30);
          return {
            outline: seeded(index + 19) < 0.4,
            style: {
              ...motion,
              [seeded(index + 50) < 0.5 ? 'left' : 'right']:
                `calc(max(0px, ${margin} - ${size}px) * ${seeded(index + 7).toFixed(2)})`,
              width: `max(0px, min(${size}px, ${margin} - 6px))`,
              aspectRatio: '1',
            } as CSSProperties,
          };
        }
        const onEdge = seeded(index + 1) < edgeShare;
        const left = onEdge
          ? seeded(index + 50) < 0.5
            ? seeded(index + 7) * 16
            : 84 + seeded(index + 7) * 14
          : 18 + seeded(index + 7) * 64;
        const size = Math.round(12 + seeded(index + 11) * 30);
        return {
          outline: seeded(index + 19) < 0.4,
          style: {
            left: `${left.toFixed(1)}%`,
            ...motion,
            width: size,
            height: size,
          } as CSSProperties,
        };
      }),
    [count, edgeShare, clearColumn],
  );
  return (
    <div
      className="floating-hearts"
      aria-hidden="true"
      style={clearColumn ? ({ '--hearts-column': clearColumn } as CSSProperties) : undefined}
    >
      {hearts.map((heart, index) => (
        <svg
          key={index}
          viewBox="0 0 24 24"
          style={heart.style}
          fill={heart.outline ? 'none' : 'currentColor'}
          stroke={heart.outline ? 'currentColor' : 'none'}
          strokeWidth={1.6}
        >
          <path d={heartPath} />
        </svg>
      ))}
    </div>
  );
}
