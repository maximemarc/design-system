import { useRef, useState } from 'react';
import { useLocale } from '@/lib/locale';
import { chartColors, niceMax, useEntranceProgress } from './helpers';

/** Nombre dans la langue courante, si l'appelant ne donne pas son propre format. */
function useDefaultFormat() {
  const locale = useLocale();
  return (value: number) => value.toLocaleString(locale === 'fr' ? 'fr-FR' : 'en-GB');
}

export type ColumnDatum = {
  label: string;
  value: number;
  /** Colonne mise en avant (couleur pleine, valeur toujours affichée). */
  highlight?: boolean;
  /** Repère court au-dessus de la colonne, par exemple « Relance ». */
  note?: string;
};

/**
 * Graphique en bâtons (colonnes). Une seule série, un seul axe ; la valeur apparaît au
 * survol et sur les colonnes mises en avant. Un tableau masqué porte les données
 * pour les lecteurs d'écran.
 */
export function ColumnChart({
  title,
  data,
  max,
  ticks = 3,
  height = 220,
  format: givenFormat,
}: {
  /** Nom du graphique, lu par les lecteurs d'écran. */
  title: string;
  data: ColumnDatum[];
  /** Haut de l'axe ; par défaut le plus grand bâton, arrondi. */
  max?: number;
  ticks?: number;
  height?: number;
  format?: (value: number) => string;
}) {
  const defaultFormat = useDefaultFormat();
  const format = givenFormat ?? defaultFormat;
  const ref = useRef<HTMLElement>(null);
  const progress = useEntranceProgress(ref);
  const [hover, setHover] = useState<number | null>(null);
  // Pas d'axe « rond » (1, 2, 5 × 10ⁿ), puis haut de l'axe en multiple de ce pas : 0 / 5 / 10 / 15.
  const peak = Math.max(...data.map(item => item.value), 0);
  const step = max ? max / ticks : niceMax(peak / ticks);
  const top = max ?? step * Math.max(1, Math.ceil(peak / step));
  const steps = Math.round(top / step);
  const tickValues = Array.from({ length: steps + 1 }, (_, index) => step * (steps - index));
  return (
    <figure ref={ref} className="column-chart" aria-label={title}>
      <div className="column-chart-plot" style={{ height }} aria-hidden="true">
        <div className="column-chart-grid">
          {tickValues.map(value => (
            <span key={value} style={{ bottom: `${(value / top) * 100}%` }}>
              <span>{format(Math.round(value))}</span>
            </span>
          ))}
        </div>
        <div className="column-chart-columns" onMouseLeave={() => setHover(null)}>
          {data.map((item, index) => {
            const share = Math.min(1, item.value / top);
            const showValue = hover === index || item.highlight;
            return (
              <div
                key={item.label}
                className={`column-chart-column ${hover === index ? 'is-hover' : ''}`}
                onMouseEnter={() => setHover(index)}
              >
                {item.note && <span className="column-chart-note">{item.note}</span>}
                {showValue && (
                  <span
                    className="column-chart-value"
                    style={{ bottom: `calc(${share * 100 * progress}% + 6px)` }}
                  >
                    {format(Math.round(item.value * progress))}
                  </span>
                )}
                <span
                  className={`column-chart-bar ${item.highlight ? 'is-highlight' : ''}`}
                  style={{ height: `${share * 100 * progress}%` }}
                />
                <span className="column-chart-label">{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>
      {/* Le masquage va sur un div : overflow ne s'applique pas à un <table>, dont la légende déborderait. */}
      <div className="sr-only">
        <table>
          <caption>{title}</caption>
          <tbody>
            {data.map(item => (
              <tr key={item.label}>
                <th scope="row">{item.label}</th>
                <td>{format(item.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

export type DonutDatum = { label: string; value: number; color?: string };

/**
 * Camembert (anneau). Trois parts au plus en couleur ; au-delà, regroupez en « Autres »
 * (couleur var(--chart-rest)). La légende donne toujours valeur et part, le centre
 * le détail de la part survolée.
 */
export function DonutChart({
  title,
  data,
  size = 200,
  thickness = 30,
  centerLabel = 'au total',
  format: givenFormat,
}: {
  title: string;
  data: DonutDatum[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  format?: (value: number) => string;
}) {
  const defaultFormat = useDefaultFormat();
  const format = givenFormat ?? defaultFormat;
  const ref = useRef<HTMLElement>(null);
  const progress = useEntranceProgress(ref, 1100);
  const [hover, setHover] = useState<number | null>(null);
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = size / 2 - thickness / 2 - 6;
  const circumference = 2 * Math.PI * radius;
  const percent = (value: number) => (total ? Math.round((value / total) * 100) : 0);
  const color = (item: DonutDatum, index: number) => item.color ?? chartColors[index] ?? 'var(--chart-rest)';
  const offsets = data.reduce<number[]>(
    (list, item, index) => [...list, (list[index - 1] ?? 0) + (index ? data[index - 1].value : 0)],
    [],
  );
  return (
    <figure ref={ref} className="donut-chart" aria-label={title}>
      <div
        className="donut-chart-ring"
        style={{ width: size, height: size }}
        onMouseLeave={() => setHover(null)}
      >
        <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true">
          {data.map((item, index) => {
            if (!item.value || !total) return null;
            const length = (item.value / total) * circumference * progress;
            const start = (offsets[index] / total) * circumference * progress;
            const gap = length > 6 ? 2.5 : 0;
            return (
              <circle
                key={item.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                stroke={color(item, index)}
                strokeWidth={hover === index ? thickness + 8 : thickness}
                strokeDasharray={`${Math.max(0, length - gap)} ${circumference}`}
                strokeDashoffset={-start}
                className="donut-chart-slice"
                onMouseEnter={() => setHover(index)}
              />
            );
          })}
        </svg>
        <div className="donut-chart-center" aria-hidden="true">
          <strong>{format(Math.round((hover === null ? total : data[hover].value) * progress))}</strong>
          <span>
            {hover === null ? centerLabel : `${data[hover].label} · ${percent(data[hover].value)} %`}
          </span>
        </div>
      </div>
      <ul className="donut-chart-legend">
        {data.map((item, index) => (
          <li
            key={item.label}
            className={hover === index ? 'is-hover' : ''}
            onMouseEnter={() => setHover(index)}
            onMouseLeave={() => setHover(null)}
          >
            <span
              className="donut-chart-swatch"
              style={{ background: color(item, index) }}
              aria-hidden="true"
            />
            <span className="donut-chart-name">{item.label}</span>
            <strong>{format(item.value)}</strong>
            <span className="donut-chart-percent">{percent(item.value)} %</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
