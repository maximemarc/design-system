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
 *
 * `band` remplit un bandeau sans texte, par exemple l'espace entre deux sections (56 px de
 * haut au moins) : les cœurs se répartissent sur toute sa largeur et restent entiers dans sa
 * hauteur, mouvement compris. Il l'emporte sur `clearColumn` et `edgeShare`.
 *
 * `seed` donne un autre tirage, pour que deux calques voisins ne soient pas identiques.
 */
export function FloatingHearts({
  count = 24,
  edgeShare = 0.7,
  clearColumn,
  band = false,
  seed = 0,
}: {
  count?: number;
  edgeShare?: number;
  clearColumn?: string;
  band?: boolean;
  seed?: number;
}) {
  const hearts = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => {
        // Tirage du cœur : avec seed = 0, celui des versions précédentes.
        const n = index + seed * count;
        // Rang régulier du cœur sur la hauteur, un peu décalé.
        const slot = (index + seeded(n + 3)) / count;
        const size = Math.round(12 + seeded(n + 11) * 30);
        const outline = seeded(n + 19) < 0.4;
        const motion = {
          '--heart-weight': (0.35 + seeded(n + 23) * 0.65).toFixed(2),
          animationDelay: `-${(seeded(n + 31) * 9).toFixed(1)}s`,
          animationDuration: `${(7 + seeded(n + 37) * 6).toFixed(1)}s`,
        };
        if (band) {
          // Centres espacés d'au moins 70 % de largeur / count : à 60 px de bandeau par cœur,
          // deux voisins ne se touchent pas. 14 px au-dessus du cœur : la hauteur dont
          // l'animation le fait monter.
          const center = ((index + 0.35 + seeded(n + 3) * 0.3) / count) * 100;
          return {
            outline,
            style: {
              left: `clamp(0px, ${center.toFixed(2)}% - ${size / 2}px, 100% - ${size}px)`,
              top: `calc(14px + (100% - ${14 + size}px) * ${seeded(n + 7).toFixed(2)})`,
              width: size,
              height: size,
              ...motion,
            } as CSSProperties,
          };
        }
        const top = `${(slot * 98).toFixed(1)}%`;
        if (clearColumn) {
          // Marge de chaque côté de la colonne ; 6 px de jeu pour la rotation de l'animation.
          const margin = '(100% - var(--hearts-column)) / 2';
          return {
            outline,
            style: {
              top,
              ...motion,
              [seeded(n + 50) < 0.5 ? 'left' : 'right']:
                `calc(max(0px, ${margin} - ${size}px) * ${seeded(n + 7).toFixed(2)})`,
              width: `max(0px, min(${size}px, ${margin} - 6px))`,
              aspectRatio: '1',
            } as CSSProperties,
          };
        }
        const onEdge = seeded(n + 1) < edgeShare;
        const left = onEdge
          ? seeded(n + 50) < 0.5
            ? seeded(n + 7) * 16
            : 84 + seeded(n + 7) * 14
          : 18 + seeded(n + 7) * 64;
        return {
          outline,
          style: {
            left: `${left.toFixed(1)}%`,
            top,
            width: size,
            height: size,
            ...motion,
          } as CSSProperties,
        };
      }),
    [count, edgeShare, clearColumn, band, seed],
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
