import { flushSync } from 'react-dom';

type ViewTransitionDocument = Document & { startViewTransition?: (update: () => void) => unknown };

/**
 * Change de thème en fondu enchaîné plutôt que d'un coup : un passage brutal du clair au
 * sombre éblouit. Utilise les View Transitions du navigateur quand il les a, sinon change
 * directement. Le fondu n'est pas un déplacement : il reste en mouvement réduit.
 *
 * `<button onClick={() => switchTheme(() => setDark(!dark))}>`
 */
export function switchTheme(update: () => void) {
  const doc = document as ViewTransitionDocument;
  if (typeof doc.startViewTransition !== 'function') {
    update();
    return;
  }
  doc.startViewTransition(() => flushSync(update));
}
