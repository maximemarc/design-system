/** Part de la barre déjà remplie avant la première étape : on ne part jamais de zéro. */
const headStart = 0.15;
/** Au-dessus de 1, chaque étape remplit plus que la précédente : la fin s'accélère. */
const acceleration = 1.5;
/** En dessous, la courbe laisserait la barre à moins de la moitié juste avant la fin : pas égaux. */
const minStepsToAccelerate = 4;

/**
 * Remplissage affiché d'un parcours, en pourcentage (gradient d'objectif) : 15 % d'avance au
 * départ, des paliers de plus en plus grands dès quatre étapes, 100 % seulement une fois tout terminé.
 *
 * À réserver aux parcours par étapes, dont le texte annonce le rang exact (« Étape 2 sur 4 »).
 * Une quantité mesurée (téléversement, budget, objectif d'épargne) s'affiche telle quelle,
 * avec `ProgressBar` : la fausser serait tromper la personne.
 */
export function goalProgress(completed: number, total: number) {
  if (total <= 0) return 0;
  const ratio = Math.min(1, Math.max(0, completed / total));
  const curve = total < minStepsToAccelerate ? ratio : ratio ** acceleration;
  return Math.round((headStart + (1 - headStart) * curve) * 100);
}
