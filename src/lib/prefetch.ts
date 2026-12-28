/**
 * Charge l'écran suivant dès l'intention (survol, doigt posé, focus au clavier), avant le clic :
 * `<a href="/invites" {...prefetchOn(() => import('./Invites'))}>`. `load` doit être sans effet de
 * bord et supporter d'être rappelé : un `import()` ou une requête de lecture mise en cache.
 *
 * L'action elle-même reste sur `click`, pour qu'on puisse l'annuler en glissant hors du bouton
 * (WCAG 2.5.2, RGAA 13.11) et ne pas la déclencher en faisant défiler la page au doigt.
 */
export function prefetchOn(load: () => unknown) {
  const start = () => void load();
  return { onPointerEnter: start, onPointerDown: start, onFocus: start };
}
