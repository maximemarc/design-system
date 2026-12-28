import './media.css';
import { useState, type CSSProperties } from 'react';

export type ImageSource = {
  /** Format moderne d'abord : `image/avif`, puis `image/webp`. */
  type: string;
  /** Une largeur par usage : `photo-480.avif 480w, photo-960.avif 960w`. */
  srcSet: string;
};

/**
 * Image qui n'apparaît jamais d'un coup : sa place est réservée (`width`, `height`), un aperçu
 * flou l'occupe, puis l'image nette le remplace en fondu. `sources` sert le format et la taille
 * adaptés à l'écran ; `src` reste le repli.
 */
export function ProgressiveImage({
  src,
  alt,
  width,
  height,
  sources = [],
  srcSet,
  sizes = '100vw',
  placeholder,
  priority = false,
  className = '',
}: {
  src: string;
  /** Vide si l'image est décorative. */
  alt: string;
  /** Dimensions d'origine : elles donnent les proportions, pas la taille affichée. */
  width: number;
  height: number;
  sources?: ImageSource[];
  srcSet?: string;
  /** Largeur affichée selon l'écran : `(max-width: 600px) 100vw, 480px`. */
  sizes?: string;
  /** Miniature d'une vingtaine de pixels en `data:`, ou couleur dominante. */
  placeholder?: string;
  /** Image principale de l'écran : chargée tout de suite, en priorité. */
  priority?: boolean;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const preview = placeholder?.startsWith('data:')
    ? { backgroundImage: `url("${placeholder}")` }
    : { backgroundColor: placeholder };
  return (
    <span
      className={`progressive-image ${className}`}
      data-loaded={loaded || undefined}
      style={{ aspectRatio: `${width} / ${height}` } as CSSProperties}
    >
      <span className="progressive-image-preview" style={preview} aria-hidden="true" />
      <picture>
        {sources.map(source => (
          <source key={source.type} type={source.type} srcSet={source.srcSet} sizes={sizes} />
        ))}
        <img
          ref={element => {
            // Image déjà en cache : `load` a pu partir avant React.
            if (element?.complete && element.naturalWidth) setLoaded(true);
          }}
          src={src}
          srcSet={srcSet}
          sizes={srcSet ? sizes : undefined}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          onLoad={() => setLoaded(true)}
        />
      </picture>
    </span>
  );
}
