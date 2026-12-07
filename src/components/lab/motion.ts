import { useEffect, useState, type RefObject } from 'react';

/**
 * Indique si un élément peut s'animer : faux si le système demande moins d'animations
 * ou si l'élément se trouve sous `.no-motion` (réglage « Animations » de la vitrine) ou
 * `.fx-paused` (bouton Pause de la page des effets).
 * À utiliser pour toute animation pilotée en JavaScript (requestAnimationFrame, minuteries).
 */
export function useMotionAllowed(ref: RefObject<Element | null>) {
  const [allowed, setAllowed] = useState(true);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setAllowed(!media.matches && !ref.current?.closest('.no-motion, .fx-paused'));
    update();
    media.addEventListener('change', update);
    // Réglage de la vitrine (.no-motion sur .app) et pause de la page (.fx-paused sur la section).
    const observer = new MutationObserver(update);
    for (const host of [ref.current?.closest('.app'), ref.current?.closest('.lab-section')]) {
      if (host) observer.observe(host, { attributes: true, attributeFilter: ['class'] });
    }
    return () => {
      media.removeEventListener('change', update);
      observer.disconnect();
    };
  }, [ref]);
  return allowed;
}
