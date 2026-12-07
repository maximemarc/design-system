/**
 * Petite courbe sans axe, pour une carte ou une ligne de tableau : la forme d'une évolution, pas ses
 * valeurs. Elle porte un nom accessible (début, fin) fourni par l'appelant ; la valeur exacte
 * reste écrite à côté. Les trous (null) coupent la courbe. Moins de deux valeurs : rien.
 */
export function Sparkline({
  valeurs,
  libelle,
  largeur = 96,
  hauteur = 32,
  ton = 'neutre',
  className,
}: {
  valeurs: (number | null)[];
  /** Nom accessible (« Valeur sur 12 mois : de 1 000 € à 1 200 € ») ; absent, la courbe est décorative. */
  libelle?: string;
  largeur?: number;
  hauteur?: number;
  /** Teinte du trait : hausse, baisse ou neutre (la variation est toujours écrite à côté). */
  ton?: 'hausse' | 'baisse' | 'neutre';
  className?: string;
}) {
  const connues = valeurs.filter((valeur): valeur is number => valeur !== null);
  if (connues.length < 2) return null;
  const min = Math.min(...connues);
  const max = Math.max(...connues);
  const marge = 3;
  const x = (index: number) => marge + (index / Math.max(1, valeurs.length - 1)) * (largeur - marge * 2);
  const y = (valeur: number) =>
    max === min ? hauteur / 2 : marge + (1 - (valeur - min) / (max - min)) * (hauteur - marge * 2);
  let chemin = '';
  let aire = '';
  let portion: number[] = [];
  const fermer = () => {
    if (portion.length > 1) {
      const trace = portion
        .map((index, rang) => `${rang ? 'L' : 'M'}${x(index).toFixed(1)},${y(valeurs[index]!).toFixed(1)}`)
        .join('');
      chemin += trace;
      aire += `${trace}L${x(portion[portion.length - 1]).toFixed(1)},${hauteur}L${x(portion[0]).toFixed(1)},${hauteur}Z`;
    }
    portion = [];
  };
  valeurs.forEach((valeur, index) => (valeur === null ? fermer() : portion.push(index)));
  fermer();
  let derniere = valeurs.length - 1;
  while (valeurs[derniere] === null) derniere -= 1;
  return (
    <svg
      className={`sparkline is-${ton}${className ? ` ${className}` : ''}`}
      width={largeur}
      height={hauteur}
      viewBox={`0 0 ${largeur} ${hauteur}`}
      role={libelle ? 'img' : undefined}
      aria-label={libelle}
      aria-hidden={libelle ? undefined : true}
    >
      <path className="sparkline-area" d={aire} />
      <path className="sparkline-line" d={chemin} />
      <circle className="sparkline-dot" cx={x(derniere)} cy={y(valeurs[derniere]!)} r={2.5} />
    </svg>
  );
}
