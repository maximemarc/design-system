import { createContext, useContext, useEffect, useState, type RefObject } from 'react';
import { useMotionAllowed } from '@/components/lab/motion';

/** Initiales d'un nom : « Camille Durand » → « CD », « Hugo » → « H ». */
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word.charAt(0).toLocaleUpperCase())
    .join('');
}

/** Avancement 0 → 1 d'une animation d'entrée (courbe douce), 1 d'emblée si le mouvement est réduit. */
export function useEntranceProgress(ref: RefObject<Element | null>, duration = 1000) {
  const allowed = useMotionAllowed(ref);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (!allowed) return;
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const elapsed = Math.min(1, (now - start) / duration);
      setProgress(1 - (1 - elapsed) ** 3);
      if (elapsed < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [allowed, duration]);
  return allowed ? progress : 1;
}

/** Arrondit un maximum vers le haut à une valeur « ronde » (1, 2, 5 × 10ⁿ) pour l'axe. */
export function niceMax(value: number) {
  if (value <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = value / power;
  return (step <= 1 ? 1 : step <= 2 ? 2 : step <= 5 ? 5 : 10) * power;
}

/** Couleurs par défaut, dans l'ordre : trois séries validées, puis « le reste » en neutre. */
export const chartColors = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)'];

export type SidebarState = { collapsed: boolean; toggle: () => void };
export const SidebarContext = createContext<SidebarState>({ collapsed: false, toggle: () => {} });

/** État de la barre latérale englobante (repliée ou non), pour les éléments qu'elle contient. */
export function useSidebar() {
  return useContext(SidebarContext);
}
