import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { useMessages } from '@/lib/locale';
import { niceMax } from '../celebration/helpers';

/** Un point de l'axe horizontal : libellé court sous l'axe (« déc. »), long dans l'infobulle et le tableau. */
export type LineChartAbscissa = { court: string; long: string };

export type LineChartSeries = {
  cle: string;
  label: string;
  /** Une valeur par abscisse ; null laisse un trou dans la courbe (aucune donnée), jamais un zéro. */
  valeurs: (number | null)[];
  /** Par défaut var(--chart-1), --chart-2, --chart-3 dans l'ordre des séries (ordre fixe, jamais recyclé). */
  couleur?: string;
  /** Aire ombrée sous la courbe (série principale d'un graphique d'évolution). */
  aire?: boolean;
};

/** Fourchette autour d'une série (prévision basse et haute), ombrée à ~10 % d'opacité. */
export type LineChartBand = {
  /** Clé de la série qu'elle entoure (elle en prend la couleur). */
  serie: string;
  min: (number | null)[];
  max: (number | null)[];
  label?: string;
};

/** Repère vertical (« Aujourd'hui ») : sépare par exemple le passé de la projection. */
export type LineChartMarker = { index: number; label: string };

/** Valeur montrée dans l'infobulle et le tableau sans être tracée (épargne = revenus − dépenses…). */
export type LineChartExtra = { label: string; valeurs: (number | null)[] };

export type LineChartProps = {
  /** Nom du graphique, lu par les lecteurs d'écran (légende du tableau). */
  titre: string;
  abscisses: LineChartAbscissa[];
  /** Une à trois séries, sur un seul axe (même unité). */
  series: LineChartSeries[];
  /** Valeurs complètes (infobulle, tableau). */
  format?: (valeur: number) => string;
  /** Valeurs abrégées (axe, étiquettes de fin) ; par défaut format. */
  formatAxe?: (valeur: number) => string;
  bande?: LineChartBand;
  marqueur?: LineChartMarker;
  /** Index du premier segment tracé en pointillés (période incomplète, projection). */
  pointillesDepuis?: number;
  /** Légende du trait en pointillés. */
  libellePointilles?: string;
  /** Abscisse mise en avant (mois affiché par la page…). */
  selection?: number | null;
  /** Clic ou Entrée sur une abscisse : zoom, changement de mois… */
  onSelect?: (index: number) => void;
  /** Écran étroit (< 480 px) : ne garder que les n dernières abscisses (le tableau garde tout). */
  pointsMaxEtroit?: number;
  /** L'axe vertical part de zéro (par défaut) ; false resserre l'axe sur les valeurs. */
  depuisZero?: boolean;
  extras?: LineChartExtra[];
  hauteur?: number;
  libelleAbscisse?: string;
  libelleVide?: string;
  libelleClavier?: string;
  libelleFourchette?: string;
  /**
   * Aires empilées : chaque série (valeurs positives) est posée sur la précédente, en aplat plein
   * séparé par un filet de 2 px ; l'infobulle et le tableau donnent chaque part et le total.
   * Sans effet sur la bande, les pointillés restent appliqués au contour.
   */
  empile?: boolean;
  /** Libellé du total des aires empilées (infobulle, tableau, étiquette de fin). */
  libelleTotal?: string;
  /** false : pas de légende au-dessus du graphique, la page en affiche une (pastilles chiffrées…). */
  afficherLegende?: boolean;
};

const nombre = new Intl.NumberFormat('fr-FR');
const textes = {
  fr: {
    pointilles: 'Période incomplète',
    abscisse: 'Période',
    vide: 'Aucune donnée',
    clavier: 'flèches gauche et droite pour parcourir',
    fourchette: 'Fourchette',
    interactif: 'Graphique interactif',
    choisir: ', Entrée pour choisir',
    etendue: (debut: string, fin: string) => `de ${debut} à ${fin}`,
  },
  en: {
    pointilles: 'Incomplete period',
    abscisse: 'Period',
    vide: 'No data',
    clavier: 'left and right arrows to browse',
    fourchette: 'Range',
    interactif: 'Interactive chart',
    choisir: ', Enter to choose',
    etendue: (debut: string, fin: string) => `from ${debut} to ${fin}`,
  },
};
const formatParDefaut = (valeur: number) => nombre.format(valeur);
const couleursParDefaut = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)'];
const graduations = 3;
const etroit = 480;

/**
 * Courbes sur un seul axe, en SVG. Identité portée par la légende et l'étiquette en bout de courbe,
 * jamais par la couleur seule. Réticule et infobulle à la souris comme au clavier (flèches, Début,
 * Fin, Entrée pour choisir) ; un tableau masqué porte toutes les valeurs.
 */
export function LineChart({
  titre,
  abscisses: toutesLesAbscisses,
  series: toutesLesSeries,
  format = formatParDefaut,
  formatAxe = format,
  bande,
  marqueur,
  pointillesDepuis,
  libellePointilles: pointillesDonne,
  selection,
  onSelect,
  pointsMaxEtroit,
  depuisZero = true,
  extras = [],
  hauteur = 240,
  libelleAbscisse: abscisseDonne,
  libelleVide: videDonne,
  libelleClavier: clavierDonne,
  libelleFourchette: fourchetteDonne,
  empile = false,
  libelleTotal = 'Total',
  afficherLegende = true,
}: LineChartProps) {
  const t = useMessages(textes);
  const libellePointilles = pointillesDonne ?? t.pointilles;
  const libelleAbscisse = abscisseDonne ?? t.abscisse;
  const libelleVide = videDonne ?? t.vide;
  const libelleClavier = clavierDonne ?? t.clavier;
  const libelleFourchette = fourchetteDonne ?? t.fourchette;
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

  const total = toutesLesAbscisses.length;
  // Écran étroit : les dernières abscisses seulement, si l'appelant le demande. Les index reçus et
  // rendus (sélection, repère, pointillés, onSelect) restent ceux des données complètes.
  const debut = pointsMaxEtroit && largeur < etroit && total > pointsMaxEtroit ? total - pointsMaxEtroit : 0;
  const abscisses = toutesLesAbscisses.slice(debut);
  const n = abscisses.length;
  const series = toutesLesSeries.slice(0, 3).map((serie, rang) => ({
    ...serie,
    couleur: serie.couleur ?? couleursParDefaut[rang],
    valeurs: serie.valeurs.slice(debut),
  }));
  // Aires empilées : chaque série est tracée à la hauteur du cumul des séries précédentes et d'elle-même ;
  // un trou n'existe que si toutes les séries en ont un.
  const cumuls = series.map((_, rang) =>
    abscisses.map((__, index) =>
      series.every(serie => serie.valeurs[index] === null)
        ? null
        : series.slice(0, rang + 1).reduce((total, serie) => total + (serie.valeurs[index] ?? 0), 0),
    ),
  );
  const tracees = empile ? series.map((serie, rang) => ({ ...serie, valeurs: cumuls[rang] })) : series;
  const totalEmpile = (valeurs: (number | null)[][], index: number) =>
    valeurs.every(liste => liste[index] === null || liste[index] === undefined)
      ? null
      : valeurs.reduce((total, liste) => total + (liste[index] ?? 0), 0);
  const fourchette =
    bande && !empile
      ? {
          ...bande,
          min: bande.min.slice(debut),
          max: bande.max.slice(debut),
          couleur: series.find(serie => serie.cle === bande.serie)?.couleur ?? couleursParDefaut[0],
        }
      : null;
  const local = (index: number | null | undefined) =>
    index === null || index === undefined || index < debut ? null : index - debut;
  const choisi = local(selection);
  const repere = marqueur ? local(marqueur.index) : null;
  const pointilles = pointillesDepuis === undefined ? Infinity : Math.max(0, pointillesDepuis - debut);

  // Axe vertical : pas « ronds » (1, 2, 5 × 10ⁿ), un seul axe, zéro compris par défaut.
  const toutes = [
    ...tracees.flatMap(serie => serie.valeurs),
    ...(fourchette ? [...fourchette.min, ...fourchette.max] : []),
  ].filter((valeur): valeur is number => valeur !== null);
  if (depuisZero || !toutes.length) toutes.push(0);
  const plusBas = Math.min(...toutes);
  const plusHaut = Math.max(...toutes);
  const ecart = plusHaut - plusBas || Math.abs(plusHaut) || 1;
  const pas = niceMax(ecart / graduations);
  const bas = Math.floor(plusBas / pas) * pas;
  const haut = Math.max(bas + pas, Math.ceil(plusHaut / pas) * pas);
  const ticks = Array.from({ length: Math.round((haut - bas) / pas) + 1 }, (_, index) => bas + index * pas);

  // Marges : place pour les graduations à gauche et les étiquettes de fin à droite.
  const largeurTexte = (texte: string) => texte.length * 6.6 + 4;
  const gauche = Math.max(36, ...ticks.map(valeur => largeurTexte(formatAxe(valeur)) + 10));
  const marges = { haut: marqueur ? 24 : 16, bas: 28, gauche };

  const finDe = (valeurs: (number | null)[]) => {
    for (let index = valeurs.length - 1; index >= 0; index -= 1) {
      const valeur = valeurs[index];
      if (valeur !== null) return { index, valeur };
    }
    return null;
  };
  // Empilées : seul le sommet (le total) porte un point et une étiquette de fin.
  const fins = tracees.map((serie, rang) =>
    empile && rang < tracees.length - 1 ? null : finDe(serie.valeurs),
  );
  const zoneHauteur = hauteur - marges.haut - marges.bas;
  const y = (valeur: number) => marges.haut + zoneHauteur - ((valeur - bas) / (haut - bas)) * zoneHauteur;

  // Étiquettes de bout de courbe : seulement si elles ne se chevauchent pas et si la place le permet
  // (sinon légende, infobulle et tableau portent les valeurs) ; la marge droite ne leur est réservée
  // qu'à cette condition, pour laisser toute la largeur à la courbe sur téléphone.
  const finsY = fins.map(fin => (fin ? y(fin.valeur) : null));
  const etiquettesFin =
    largeur >= 360 &&
    finsY.every(
      (a, i) => a === null || finsY.every((b, j) => j === i || b === null || Math.abs(a - b) >= 16),
    );
  const droite = etiquettesFin
    ? Math.max(
        16,
        ...fins.map(fin => (fin && fin.index === n - 1 ? largeurTexte(formatAxe(fin.valeur)) + 14 : 16)),
      )
    : 16;

  const zoneLargeur = Math.max(40, largeur - marges.gauche - droite);
  const x = (index: number) => marges.gauche + (n > 1 ? (index / (n - 1)) * zoneLargeur : zoneLargeur / 2);
  const base = y(Math.max(bas, Math.min(0, haut)));
  const ecartX = n > 1 ? zoneLargeur / (n - 1) : zoneLargeur;

  // Étiquettes de l'axe horizontal espacées selon la place, en partant de la dernière.
  const largeurEtiquette = Math.max(...abscisses.map(item => largeurTexte(item.court)), 24) + 8;
  const pasEtiquette = Math.max(1, Math.ceil(largeurEtiquette / ecartX));

  /** Segments entre deux valeurs connues, en trait plein puis en pointillés à partir de l'index donné. */
  const traces = (valeurs: (number | null)[]) => {
    let plein = '';
    let tirets = '';
    let finPlein = -2;
    let finTirets = -2;
    for (let index = 0; index < n - 1; index += 1) {
      const a = valeurs[index];
      const b = valeurs[index + 1];
      if (a === null || b === null) continue;
      const segment = `L${x(index + 1).toFixed(1)},${y(b).toFixed(1)}`;
      const depart = `M${x(index).toFixed(1)},${y(a).toFixed(1)}`;
      if (index >= pointilles) {
        tirets += (finTirets === index ? '' : depart) + segment;
        finTirets = index + 1;
      } else {
        plein += (finPlein === index ? '' : depart) + segment;
        finPlein = index + 1;
      }
    }
    return { plein, tirets };
  };

  /** Aire sous la courbe (jusqu'à zéro, ou le bas de l'axe), une par portion continue. */
  const aire = (valeurs: (number | null)[]) => {
    let chemin = '';
    let portion: number[] = [];
    const fermer = () => {
      if (portion.length > 1) {
        chemin +=
          portion
            .map(
              (index, rang) => `${rang ? 'L' : 'M'}${x(index).toFixed(1)},${y(valeurs[index]!).toFixed(1)}`,
            )
            .join('') +
          `L${x(portion[portion.length - 1]).toFixed(1)},${base.toFixed(1)}L${x(portion[0]).toFixed(1)},${base.toFixed(1)}Z`;
      }
      portion = [];
    };
    valeurs.forEach((valeur, index) => (valeur === null ? fermer() : portion.push(index)));
    fermer();
    return chemin;
  };

  /** Aire empilée : entre le cumul des séries précédentes (ou zéro) et celui de la série. */
  const aireEmpilee = (rang: number) => {
    const dessus = cumuls[rang];
    const dessous = rang > 0 ? cumuls[rang - 1] : null;
    let chemin = '';
    let portion: number[] = [];
    const fermer = () => {
      if (portion.length > 1) {
        const haut = portion.map(
          (index, position) =>
            `${position ? 'L' : 'M'}${x(index).toFixed(1)},${y(dessus[index]!).toFixed(1)}`,
        );
        const bas = [...portion]
          .reverse()
          .map(index => `L${x(index).toFixed(1)},${(dessous ? y(dessous[index]!) : base).toFixed(1)}`);
        chemin += `${haut.join('')}${bas.join('')}Z`;
      }
      portion = [];
    };
    dessus.forEach((valeur, index) => (valeur === null ? fermer() : portion.push(index)));
    fermer();
    return chemin;
  };

  /** Bande min/max, une forme par portion où les deux bornes sont connues. */
  const zoneFourchette = () => {
    if (!fourchette) return '';
    let chemin = '';
    let portion: number[] = [];
    const fermer = () => {
      if (portion.length > 1) {
        const dessus = portion.map(
          (index, rang) =>
            `${rang ? 'L' : 'M'}${x(index).toFixed(1)},${y(fourchette.max[index]!).toFixed(1)}`,
        );
        const dessous = [...portion]
          .reverse()
          .map(index => `L${x(index).toFixed(1)},${y(fourchette.min[index]!).toFixed(1)}`);
        chemin += `${dessus.join('')}${dessous.join('')}Z`;
      }
      portion = [];
    };
    for (let index = 0; index < n; index += 1) {
      if (fourchette.min[index] === null || fourchette.max[index] === null) fermer();
      else portion.push(index);
    }
    fermer();
    return chemin;
  };

  const indexDepuisPointeur = (event: { currentTarget: Element; clientX: number }) => {
    const boite = event.currentTarget.getBoundingClientRect();
    const position = ((event.clientX - boite.left) / boite.width) * (n - 1);
    return Math.max(0, Math.min(n - 1, Math.round(position)));
  };

  const clavier = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') return setActif(null);
    if ((event.key === 'Enter' || event.key === ' ') && onSelect && actif !== null) {
      event.preventDefault();
      onSelect(actif + debut);
      return;
    }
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
  const vide = (index: number) => series.every(serie => serie.valeurs[index] === null);
  const legende = afficherLegende && (series.length > 1 || fourchette || pointilles < n - 1);
  // Infobulle des aires empilées : de haut en bas, comme à l'écran, puis le total.
  const lignesInfobulle = empile ? [...series].reverse() : series;
  const infobulleGauche = actif !== null ? x(actif) : 0;
  const consigne = `${titre}. ${t.interactif} : ${libelleClavier}${onSelect ? t.choisir : ''}.`;

  return (
    <figure className="line-chart" aria-labelledby={titreId}>
      <figcaption id={titreId} className="sr-only">
        {titre},{' '}
        {t.etendue(toutesLesAbscisses[0].long, toutesLesAbscisses[toutesLesAbscisses.length - 1].long)}
      </figcaption>
      {legende && (
        <ul className="line-chart-legend" aria-hidden="true">
          {series.length > 1 &&
            series.map(serie => (
              <li key={serie.cle}>
                <span
                  className={`line-chart-key${empile ? ' line-chart-key-area' : ''}`}
                  style={{ background: serie.couleur }}
                />
                {serie.label}
              </li>
            ))}
          {fourchette && (
            <li>
              <span
                className="line-chart-key line-chart-key-band"
                style={{ background: fourchette.couleur }}
              />
              {fourchette.label ?? libelleFourchette}
            </li>
          )}
          {pointilles < n - 1 && (
            <li className="line-chart-legend-note">
              <span className="line-chart-key line-chart-key-dashed" />
              {libellePointilles}
            </li>
          )}
        </ul>
      )}
      <div
        ref={conteneur}
        className={`line-chart-plot${onSelect ? ' is-selectable' : ''}`}
        tabIndex={0}
        role="group"
        aria-label={consigne}
        onKeyDown={clavier}
        onFocus={() => setActif(current => current ?? n - 1)}
        onBlur={() => setActif(null)}
      >
        <svg width={largeur} height={hauteur} aria-hidden="true">
          {choisi !== null && (
            <rect
              className="line-chart-selection"
              x={x(choisi) - Math.min(ecartX, 48) / 2}
              y={marges.haut}
              width={Math.min(ecartX, 48)}
              height={zoneHauteur}
              rx={4}
            />
          )}
          {ticks.map(valeur => (
            <g key={valeur}>
              <line
                className={valeur === 0 && bas < 0 ? 'line-chart-zero' : 'line-chart-grid'}
                x1={marges.gauche}
                x2={marges.gauche + zoneLargeur}
                y1={y(valeur)}
                y2={y(valeur)}
              />
              <text
                className="line-chart-axis"
                x={marges.gauche - 8}
                y={y(valeur)}
                dy="0.32em"
                textAnchor="end"
              >
                {formatAxe(valeur)}
              </text>
            </g>
          ))}
          {abscisses.map((item, index) =>
            (n - 1 - index) % pasEtiquette === 0 ? (
              <text
                key={index}
                className={`line-chart-axis${index === choisi ? ' is-selected' : ''}`}
                x={x(index)}
                y={hauteur - 8}
                textAnchor={n > 1 && index === 0 && pasEtiquette > 1 ? 'start' : 'middle'}
              >
                {item.court}
              </text>
            ) : null,
          )}
          {repere !== null && marqueur && (
            <g>
              <line
                className="line-chart-marker"
                x1={x(repere)}
                x2={x(repere)}
                y1={marges.haut - 4}
                y2={marges.haut + zoneHauteur}
              />
              <text
                className="line-chart-marker-label"
                x={x(repere)}
                y={marges.haut - 10}
                textAnchor={repere === 0 ? 'start' : repere === n - 1 ? 'end' : 'middle'}
              >
                {marqueur.label}
              </text>
            </g>
          )}
          {fourchette && <path d={zoneFourchette()} fill={fourchette.couleur} fillOpacity={0.1} />}
          {series.map(serie =>
            serie.aire && !empile ? (
              <path
                key={`aire-${serie.cle}`}
                d={aire(serie.valeurs)}
                fill={serie.couleur}
                fillOpacity={0.1}
              />
            ) : null,
          )}
          {empile &&
            series.map((serie, rang) => (
              <path key={`empile-${serie.cle}`} d={aireEmpilee(rang)} fill={serie.couleur} />
            ))}
          {actif !== null && (
            <line
              className="line-chart-crosshair"
              x1={x(actif)}
              x2={x(actif)}
              y1={marges.haut}
              y2={marges.haut + zoneHauteur}
            />
          )}
          {tracees.map((serie, rang) => {
            const { plein, tirets } = traces(serie.valeurs);
            // Empilées : filet de 2 px couleur du fond entre deux aires, contour coloré au sommet.
            const trait = empile && rang < tracees.length - 1 ? 'var(--surface)' : serie.couleur;
            return (
              <g key={serie.cle}>
                <path
                  d={plein}
                  fill="none"
                  stroke={trait}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                <path d={tirets} fill="none" stroke={trait} strokeWidth={2} strokeDasharray="3 4" />
              </g>
            );
          })}
          {/* Points isolés (valeur entourée de trous) : sans eux, une valeur seule n'aurait pas de trait. */}
          {tracees.flatMap(serie =>
            serie.valeurs.map((valeur, index) =>
              valeur !== null &&
              (serie.valeurs[index - 1] ?? null) === null &&
              (serie.valeurs[index + 1] ?? null) === null ? (
                <circle
                  key={`${serie.cle}-${index}`}
                  className="line-chart-dot"
                  cx={x(index)}
                  cy={y(valeur)}
                  r={3}
                  fill={serie.couleur}
                />
              ) : null,
            ),
          )}
          {tracees.map((serie, rang) => {
            const fin = fins[rang];
            return fin ? (
              <g key={serie.cle}>
                <circle
                  className="line-chart-dot"
                  cx={x(fin.index)}
                  cy={y(fin.valeur)}
                  r={4}
                  fill={serie.couleur}
                />
                {etiquettesFin && (
                  <text className="line-chart-end-label" x={x(fin.index) + 10} y={finsY[rang]!} dy="0.32em">
                    {formatAxe(fin.valeur)}
                  </text>
                )}
              </g>
            ) : null;
          })}
          {actif !== null &&
            tracees.map(serie => {
              const valeur = serie.valeurs[actif];
              return valeur === null ? null : (
                <circle
                  key={serie.cle}
                  className="line-chart-dot"
                  cx={x(actif)}
                  cy={y(valeur)}
                  r={4.5}
                  fill={serie.couleur}
                />
              );
            })}
          <rect
            x={marges.gauche - 12}
            y={marges.haut}
            width={zoneLargeur + 24}
            height={zoneHauteur}
            fill="transparent"
            onPointerMove={event => setActif(indexDepuisPointeur(event))}
            onPointerDown={event => setActif(indexDepuisPointeur(event))}
            onPointerLeave={() => setActif(null)}
            onClick={onSelect ? event => onSelect(indexDepuisPointeur(event) + debut) : undefined}
          />
        </svg>
        {actif !== null && (
          <div
            className="line-chart-tooltip"
            style={{ left: Math.min(Math.max(infobulleGauche, 90), largeur - 90) }}
            role="status"
            aria-live="polite"
          >
            <p className="line-chart-tooltip-title">{abscisses[actif].long}</p>
            {vide(actif) ? (
              <p className="line-chart-tooltip-empty">{libelleVide}</p>
            ) : (
              <>
                {lignesInfobulle.map(serie => {
                  const valeur = serie.valeurs[actif];
                  return (
                    <p key={serie.cle} className="line-chart-tooltip-row">
                      <span
                        className={`line-chart-key${empile ? ' line-chart-key-area' : ''}`}
                        style={{ background: serie.couleur }}
                      />
                      <strong>{valeur === null ? '—' : format(valeur)}</strong>
                      <span>{serie.label}</span>
                    </p>
                  );
                })}
                {empile && (
                  <p className="line-chart-tooltip-row line-chart-tooltip-total">
                    <span className="line-chart-key line-chart-key-none" />
                    <strong>
                      {format(
                        totalEmpile(
                          series.map(serie => serie.valeurs),
                          actif,
                        ) ?? 0,
                      )}
                    </strong>
                    <span>{libelleTotal}</span>
                  </p>
                )}
                {fourchette && fourchette.min[actif] !== null && fourchette.max[actif] !== null && (
                  <p className="line-chart-tooltip-row">
                    <span
                      className="line-chart-key line-chart-key-band"
                      style={{ background: fourchette.couleur }}
                    />
                    <strong>
                      {format(fourchette.min[actif]!)} – {format(fourchette.max[actif]!)}
                    </strong>
                    <span>{fourchette.label ?? libelleFourchette}</span>
                  </p>
                )}
                {extras.map(extra => {
                  const valeur = extra.valeurs[actif + debut];
                  return valeur === null || valeur === undefined ? null : (
                    <p key={extra.label} className="line-chart-tooltip-row">
                      <span className="line-chart-key line-chart-key-none" />
                      <strong>{format(valeur)}</strong>
                      <span>{extra.label}</span>
                    </p>
                  );
                })}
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
              {toutesLesSeries.map(serie => (
                <th key={serie.cle} scope="col">
                  {serie.label}
                </th>
              ))}
              {empile && <th scope="col">{libelleTotal}</th>}
              {bande && !empile && <th scope="col">{bande.label ?? libelleFourchette}</th>}
              {extras.map(extra => (
                <th key={extra.label} scope="col">
                  {extra.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {toutesLesAbscisses.map((item, index) => {
              const rien = toutesLesSeries.every(serie => serie.valeurs[index] === null);
              const colonnes = toutesLesSeries.length + (empile ? 1 : bande ? 1 : 0) + extras.length;
              return (
                <tr key={index}>
                  <th scope="row">{item.long}</th>
                  {rien ? (
                    <td colSpan={colonnes}>{libelleVide}</td>
                  ) : (
                    <>
                      {toutesLesSeries.map(serie => {
                        const valeur = serie.valeurs[index];
                        return <td key={serie.cle}>{valeur === null ? '—' : format(valeur)}</td>;
                      })}
                      {empile && (
                        <td>
                          {format(
                            totalEmpile(
                              toutesLesSeries.slice(0, 3).map(serie => serie.valeurs),
                              index,
                            ) ?? 0,
                          )}
                        </td>
                      )}
                      {bande && !empile && (
                        <td>
                          {bande.min[index] === null || bande.max[index] === null
                            ? '—'
                            : `${format(bande.min[index]!)} – ${format(bande.max[index]!)}`}
                        </td>
                      )}
                      {extras.map(extra => {
                        const valeur = extra.valeurs[index];
                        return <td key={extra.label}>{valeur === null ? '—' : format(valeur)}</td>;
                      })}
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
