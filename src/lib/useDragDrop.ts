import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react';

type Gesture = {
  id: string;
  element: HTMLElement;
  pointerId: number;
  startX: number;
  startY: number;
  dragging: boolean;
  over: string | null;
  /** Dernière position et vitesse horizontale (px/ms), pour l'inclinaison. */
  lastX: number;
  lastTime: number;
  velocity: number;
};

/** Inclinaison maximale d'un élément glissé, en degrés. */
const maxTilt = 8;

function swallow(event: Event) {
  event.preventDefault();
  event.stopPropagation();
}

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** Glissement de retour ou de mise en place : part de la position affichée, finit à sa place. */
function settle(element: HTMLElement, from: string) {
  if (reducedMotion()) return;
  element.animate([{ translate: from }, { translate: '0 0' }], {
    duration: 240,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  });
}

/**
 * Glisser-déposer au pointeur (souris, stylet, doigt), à la place du glisser-déposer HTML5
 * qui fonctionne mal au doigt et ne se stylise pas.
 *
 * - l'élément suit le pointeur à l'identique, en gardant l'endroit où on l'a saisi ;
 * - le geste ne démarre qu'après 6 px, pour laisser passer les clics ;
 * - au doigt, seule la poignée (`data-drag-handle`) déclenche le glissement : le reste de
 *   l'élément laisse défiler la page ;
 * - la cible est l'élément `data-drop-id` sous le pointeur ; au lâcher, l'élément glisse
 *   jusqu'à sa nouvelle place (ou revient à l'ancienne) au lieu d'y sauter ;
 * - il penche dans le sens du geste, d'autant plus qu'on va vite, et se redresse à l'arrêt.
 */
export function useDragDrop(onDrop: (id: string, targetId: string) => void) {
  const gesture = useRef<Gesture | null>(null);
  const pending = useRef<{ id: string; left: number; top: number } | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);

  // Mise en place après le dépôt : l'élément rendu à sa nouvelle place part de là où on l'a lâché.
  useLayoutEffect(() => {
    const drop = pending.current;
    if (!drop) return;
    pending.current = null;
    const element = document.querySelector<HTMLElement>(`[data-drag-id="${CSS.escape(drop.id)}"]`);
    if (!element) return;
    const rect = element.getBoundingClientRect();
    settle(element, `${drop.left - rect.left}px ${drop.top - rect.top}px`);
  });

  const tilt = (active: Gesture) => {
    if (reducedMotion()) return;
    let angle = 0;
    const frame = () => {
      if (gesture.current !== active) return;
      const target = Math.max(-maxTilt, Math.min(maxTilt, active.velocity * 9));
      angle += (target - angle) * 0.18;
      active.velocity *= 0.9; // sans nouveau mouvement, l'élément se redresse
      active.element.style.rotate = `${angle.toFixed(2)}deg`;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  const end = (event: PointerEvent<HTMLElement>, cancelled: boolean) => {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId) return;
    gesture.current = null;
    if (!active.dragging) return;
    const { element } = active;
    // Le clic qui suit le lâcher ne doit pas compter comme un clic sur l'élément.
    element.addEventListener('click', swallow, { capture: true, once: true });
    window.setTimeout(() => element.removeEventListener('click', swallow, { capture: true }), 0);
    element.style.rotate = '';
    const rect = element.getBoundingClientRect();
    element.style.translate = '';
    element.style.zIndex = '';
    // Au rendu suivant, l'élément glisse de là où on l'a lâché vers sa place, nouvelle ou ancienne.
    pending.current = { id: active.id, left: rect.left, top: rect.top };
    setDragging(null);
    setOver(null);
    if (!cancelled && active.over) onDrop(active.id, active.over);
  };

  const bind = (id: string) => ({
    'data-drag-id': id,
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0 || gesture.current) return;
      const target = event.target as HTMLElement;
      // Un contrôle à l'intérieur de l'élément garde son clic ; l'élément peut être lui-même un bouton.
      const control = target.closest('button, a, input, select, textarea');
      if (control && control !== event.currentTarget) return;
      if (event.pointerType === 'touch' && !target.closest('[data-drag-handle]')) return;
      gesture.current = {
        id,
        element: event.currentTarget,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        dragging: false,
        over: null,
        lastX: event.clientX,
        lastTime: event.timeStamp,
        velocity: 0,
      };
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const active = gesture.current;
      if (!active || active.pointerId !== event.pointerId) return;
      const dx = event.clientX - active.startX;
      const dy = event.clientY - active.startY;
      if (!active.dragging) {
        if (Math.hypot(dx, dy) < 6) return;
        active.dragging = true;
        active.element.setPointerCapture(event.pointerId);
        active.element.style.zIndex = '20';
        setDragging(id);
        tilt(active);
      }
      const elapsed = event.timeStamp - active.lastTime;
      if (elapsed > 0) active.velocity = (event.clientX - active.lastX) / elapsed;
      active.lastX = event.clientX;
      active.lastTime = event.timeStamp;
      // `translate` et non `transform` : l'élément garde son propre transform (centrage, échelle).
      active.element.style.translate = `${dx}px ${dy}px`;
      // L'élément saisi est sous le pointeur : on regarde ce qu'il y a dessous.
      const zone = document
        .elementsFromPoint(event.clientX, event.clientY)
        .filter(element => !active.element.contains(element))
        .map(element => (element as HTMLElement).closest<HTMLElement>('[data-drop-id]'))
        .find(Boolean);
      const next = zone?.dataset.dropId ?? null;
      if (next !== active.over) {
        active.over = next;
        setOver(next);
      }
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => end(event, false),
    onPointerCancel: (event: PointerEvent<HTMLElement>) => end(event, true),
  });

  return { bind, dragging, over };
}
