import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { niceMax } from '../celebration/helpers';
import { couleursEmpilees } from './helpers';

export type StackedColumnAbscissa = { court: string; long: string };

export type StackedColumnSeries = {
  cle: string;
  label: string;
  /** Une valeur par colonne ; null : rien de saisi ce jour-là / ce mois-là (colonne vide, pas un zéro). */
  valeurs: (number | null)[];
  /** Par défaut --chart-1 à --chart-5 dans l'ordre, --chart-rest pour le regroupement « Autres ». */
  couleur?: string;
  /** Regroupement « Autres » : couleur neutre, toujours en haut de la pile. */
  reste?: boolean;
};

export type StackedColumnChartProps = {
  /** Nom du graphique, lu par les lecteurs d'écran (légende du tableau). */
  titre: string;
  abscisses: StackedColumnAbscissa[];
  /** Cinq séries en couleur au plus, puis une série « reste ». Un seul axe, même unité. */
  series: StackedColumnSeries[];
  /** Valeurs complètes (infobulle, tableau). */
  format?: (valeur: number) => string;
  /** Valeurs abrégées (axe) ; par défaut format. */
  formatAxe?: (valeur: number) => string;
  hauteur?: number;
  libelleAbscisse?: string;
  libelleTotal?: string;
  libelleVide?: string;
  libelleClavier?: string;
};

const nombre = new Intl.NumberFormat('fr-FR');
const formatParDefaut = (valeur: number) => nombre.format(valeur);
const couleurReste = 'var(--chart-rest)';
const graduations = 3;
/** Espace couleur du fond entre deux segments empilés (règle des graphiques). */
const ecartSegments = 2;
const rayon = 4;

/** Chemin d'un rectangle aux deux coins du haut arrondis (le haut de la pile). */
const hautArrondi = (x: number, y: number, l: number, h: number) => {
  const r = Math.min(rayon, h, l / 2);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + l - r}Q${x + l},${y} ${x + l},${y + r}V${y + h}Z`;
};

/**
 * Colonnes empilées : la composition d'un total colonne par colonne (dépenses par catégorie, mois
 * par mois). Légende toujours présente, infobulle au survol comme au clavier (flèches, Début, Fin),
 * tableau masqué de toutes les valeurs pour les lecteurs d'écran.
 */
export function StackedColumnChart({
  titre,
  abscisses,
  series: seriesRecues,
  format = formatParDefaut,
  formatAxe = format,
  hauteur = 240,
  libelleAbscisse = 'Période',
  libelleTotal = 'Total',
  libelleVide = 'Aucune donnée',
  libelleClavier = 'flèches gauche et droite pour parcourir les colonnes',
}: StackedColumnChartProps) {
  const conteneur = useRef<HTMLDivElement>(null);
  const [largeur, setLargeur] = useState(640);
  const [actif, setActif] = useState<number | null>(null);
  const titreId = useId();

  useEffect(() => {
    const element = conteneur.current;
    if (!element) return;
    const observer = new ResizeObserver(([entree]) => setLargeur(Math.max(200, entree.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  let rang = 0;
  const series = [
    ...seriesRecues.filter(serie => !serie.reste),
    ...seriesRecues.filter(serie => serie.reste),
  ].map(serie => ({
    ...serie,
    couleur: serie.couleur ?? (serie.reste ? couleurReste : (couleursEmpilees[rang++] ?? couleurReste)),
  }));
  const n = abscisses.length;
  const totaux = abscisses.map((_, index) =>
    series.every(serie => serie.valeurs[index] === null)
      ? null
      : series.reduce((total, serie) => total + Math.max(0, serie.valeurs[index] ?? 0), 0),
  );

  const plusHaut = Math.max(0, ...totaux.map(total => total ?? 0));
  const pas = niceMax((plusHaut || 1) / graduations);
  const haut = Math.max(pas, Math.ceil(plusHaut / pas) * pas);
  const ticks = Array.from({ length: Math.round(haut / pas) + 1 }, (_, index) => index * pas);
  const largeurTexte = (texte: string) => texte.length * 6.6 + 4;
  const marges = {
    haut: 12,
    bas: 28,
    gauche: Math.max(36, ...ticks.map(v => largeurTexte(formatAxe(v)) + 10)),
    droite: 8,
  };
  const zoneLargeur = Math.max(40, largeur - marges.gauche - marges.droite);
  const zoneHauteur = hauteur - marges.haut - marges.bas;
  const creneau = n ? zoneLargeur / n : zoneLargeur;
  // Colonnes fines (24 px au plus) : l'air du créneau sépare les mois.
  const epaisseur = Math.max(6, Math.min(24, creneau * 0.6));
  const x = (index: number) => marges.gauche + creneau * index + creneau / 2;
  const y = (valeur: number) => marges.haut + zoneHauteur - (valeur / haut) * zoneHauteur;
  const largeurEtiquette = Math.max(...abscisses.map(item => largeurTexte(item.court)), 24) + 6;
  const pasEtiquette = Math.max(1, Math.ceil(largeurEtiquette / creneau));

  const clavier = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') return setActif(null);
    const depart = actif ?? n - 1;
    const suivant =
      event.key === 'ArrowRight'
        ? depart + 1
        : event.key === 'ArrowLeft'
          ? depart - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? n - 1
              : null;
    if (suivant === null) return;
    event.preventDefault();
    setActif(Math.max(0, Math.min(n - 1, suivant)));
  };

  if (!n) return null;
  const consigne = `${titre}. Graphique interactif : ${libelleClavier}.`;

  return (
    <figure className="stacked-chart" aria-labelledby={titreId}>
      <figcaption id={titreId} className="sr-only">
        {titre}, de {abscisses[0].long} à {abscisses[abscisses.length - 1].long}
      </figcaption>
      <ul className="stacked-chart-legend" aria-hidden="true">
        {series.map(serie => (
          <li key={serie.cle}>
            <span className="stacked-chart-swatch" style={{ background: serie.couleur }} />
            {serie.label}
          </li>
        ))}
      </ul>
      <div
        ref={conteneur}
        className="stacked-chart-plot"
        tabIndex={0}
        role="group"
        aria-label={consigne}
        onKeyDown={clavier}
        onFocus={() => setActif(courant => courant ?? n - 1)}
        onBlur={() => setActif(null)}
      >
        <svg width={largeur} height={hauteur} aria-hidden="true">
          {ticks.map(valeur => (
            <g key={valeur}>
              <line
                className={valeur === 0 ? 'stacked-chart-baseline' : 'stacked-chart-grid'}
                x1={marges.gauche}
                x2={marges.gauche + zoneLargeur}
                y1={y(valeur)}
                y2={y(valeur)}
              />
              <text
                className="stacked-chart-axis"
                x={marges.gauche - 8}
                y={y(valeur)}
                dy="0.32em"
                textAnchor="end"
              >
                {formatAxe(valeur)}
              </text>
            </g>
          ))}
          {actif !== null && (
            <rect
              className="stacked-chart-hover"
              x={x(actif) - Math.min(creneau, epaisseur + 16) / 2}
              y={marges.haut}
              width={Math.min(creneau, epaisseur + 16)}
              height={zoneHauteur}
              rx={4}
            />
          )}
          {abscisses.map((item, index) => {
            let cumul = 0;
            const segments = series
              .map(serie => ({ serie, valeur: Math.max(0, serie.valeurs[index] ?? 0) }))
              .filter(segment => segment.valeur > 0);
            return (
              <g key={index}>
                {segments.map((segment, position) => {
                  const bas = y(cumul);
                  cumul += segment.valeur;
                  const dessus = y(cumul);
                  // Écart de 2 px couleur du fond sous chaque segment posé sur un autre.
                  const ecart = position > 0 ? ecartSegments : 0;
                  const hauteurSegment = Math.max(0, bas - dessus - ecart);
                  if (hauteurSegment <= 0) return null;
                  const gauche = x(index) - epaisseur / 2;
                  return position === segments.length - 1 ? (
                    <path
                      key={segment.serie.cle}
                      d={hautArrondi(gauche, dessus, epaisseur, hauteurSegment)}
                      fill={segment.serie.couleur}
                    />
                  ) : (
                    <rect
                      key={segment.serie.cle}
                      x={gauche}
                      y={dessus}
                      width={epaisseur}
                      height={hauteurSegment}
                      fill={segment.serie.couleur}
                    />
                  );
                })}
                {(n - 1 - index) % pasEtiquette === 0 && (
                  <text
                    className={`stacked-chart-axis${index === actif ? ' is-active' : ''}`}
                    x={x(index)}
                    y={hauteur - 8}
                    textAnchor="middle"
                  >
                    {item.court}
                  </text>
                )}
                <rect
                  x={marges.gauche + creneau * index}
                  y={marges.haut}
                  width={creneau}
                  height={zoneHauteur}
                  fill="transparent"
                  onPointerEnter={() => setActif(index)}
                  onPointerDown={() => setActif(index)}
                  onPointerLeave={() => setActif(null)}
                />
              </g>
            );
          })}
        </svg>
        {actif !== null && (
          <div
            className="stacked-chart-tooltip"
            style={{ left: Math.min(Math.max(x(actif), 100), largeur - 100) }}
            role="status"
            aria-live="polite"
          >
            <p className="stacked-chart-tooltip-title">{abscisses[actif].long}</p>
            {totaux[actif] === null ? (
              <p className="stacked-chart-tooltip-empty">{libelleVide}</p>
            ) : (
              <>
                {[...series].reverse().map(serie => {
                  const valeur = serie.valeurs[actif] ?? 0;
                  return valeur > 0 ? (
                    <p key={serie.cle} className="stacked-chart-tooltip-row">
                      <span className="stacked-chart-swatch" style={{ background: serie.couleur }} />
                      <span>{serie.label}</span>
                      <strong>{format(valeur)}</strong>
                    </p>
                  ) : null;
                })}
                <p className="stacked-chart-tooltip-row stacked-chart-tooltip-total">
                  <span>{libelleTotal}</span>
                  <strong>{format(totaux[actif]!)}</strong>
                </p>
              </>
            )}
          </div>
        )}
      </div>
      <div className="sr-only">
        <table>
          <caption>{titre}</caption>
          <thead>
            <tr>
              <th scope="col">{libelleAbscisse}</th>
              {series.map(serie => (
                <th key={serie.cle} scope="col">
                  {serie.label}
                </th>
              ))}
              <th scope="col">{libelleTotal}</th>
            </tr>
          </thead>
          <tbody>
            {abscisses.map((item, index) => (
              <tr key={index}>
                <th scope="row">{item.long}</th>
                {totaux[index] === null ? (
                  <td colSpan={series.length + 1}>{libelleVide}</td>
                ) : (
                  <>
                    {series.map(serie => (
                      <td key={serie.cle}>{format(serie.valeurs[index] ?? 0)}</td>
                    ))}
                    <td>{format(totaux[index]!)}</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
