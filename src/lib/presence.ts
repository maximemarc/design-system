import { useEffect, useState, type RefObject } from 'react';

/**
 * Durée d'une sortie, lue sur l'élément : 80 % de --motion-duration. En mouvement réduit,
 * la sortie devient un fondu court (150 ms) au lieu de disparaître d'un coup.
 */
export function exitDuration(element: Element | null) {
  if (!element) return 0;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 150;
  const raw = getComputedStyle(element).getPropertyValue('--motion-duration').trim();
  const value = parseFloat(raw);
  if (!Number.isFinite(value)) return 0;
  return (raw.endsWith('ms') ? value : value * 1000) * 0.8;
}

/**
 * Garde un élément monté le temps de sa sortie. Pendant `closing`, l'élément porte
 * `data-closing` (animation de sortie en CSS) ; il est démonté ensuite. Rouvrir pendant
 * la sortie l'annule : l'élément reste en place.
 */
export function usePresence(open: boolean, ref: RefObject<Element | null>) {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  useEffect(() => {
    if (open || !mounted) return;
    const timer = window.setTimeout(() => setMounted(false), exitDuration(ref.current));
    return () => window.clearTimeout(timer);
  }, [open, mounted, ref]);
  return { mounted: open || mounted, closing: !open && mounted };
}

/**
 * Ouvre et ferme un `<dialog>` modal ; la fermeture passe par `data-closing` pour que la
 * sortie soit animée sur le même chemin que l'entrée. À la fermeture native (Échap),
 * le composant doit appeler `event.preventDefault()` dans `onCancel` puis son `onClose`.
 * `animated: false` ferme sur-le-champ (superposition ouverte au clavier, comme une palette).
 * La fenêtre grandit depuis l'élément qui l'a ouverte et s'y referme (`transform-origin`).
 */
export function useDialog(ref: RefObject<HTMLDialogElement | null>, open: boolean, animated = true) {
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open) {
      delete dialog.dataset.closing;
      if (dialog.open) return;
      const opener = document.activeElement?.getBoundingClientRect();
      dialog.showModal();
      if (opener?.width) {
        const { left, top } = dialog.getBoundingClientRect();
        const x = opener.left + opener.width / 2 - left;
        const y = opener.top + opener.height / 2 - top;
        dialog.style.transformOrigin = `${x}px ${y}px`;
      }
      return;
    }
    if (!dialog.open) return;
    if (!animated) {
      dialog.close();
      return;
    }
    dialog.dataset.closing = '';
    const timer = window.setTimeout(() => {
      delete dialog.dataset.closing;
      dialog.close();
    }, exitDuration(dialog));
    return () => window.clearTimeout(timer);
  }, [open, ref, animated]);
}
