import { useEffect, useId, useRef, useState, type KeyboardEvent, type Ref } from 'react';

export type SankeyNode = {
  id: string;
  label: string;
  /** Couleur CSS du nœud (jeton du thème : var(--chart-1)…). */
  color: string;
};

export type SankeyLink = {
  source: string;
  target: string;
  value: number;
  /** Couleur du ruban ; celle du nœud d'arrivée par défaut. */
  color?: string;
};

export type SankeyProps = {
  nodes: SankeyNode[];
  links: SankeyLink[];
  /** Titre du graphique, lu par les lecteurs d'écran et repris par le tableau des flux. */
  title: string;
  formatValue: (value: number) => string;
  /** Total de référence des pourcentages de l'infobulle (les revenus, par exemple). */
  total?: number;
  legend?: { label: string; color: string }[];
  /** Largeur en dessous de laquelle le graphique défile dans son cadre au lieu de rétrécir. */
  minWidth?: number;
  /** Accès au SVG, pour l'exporter. */
  svgRef?: Ref<SVGSVGElement>;
  labels?: {
    keyboard?: string;
    from?: string;
    to?: string;
    value?: string;
    share?: (percent: string) => string;
    scrollHint?: string;
  };
};

const defaultLabels = {
  keyboard: 'Diagramme de flux interactif : flèches pour parcourir les flux, Échap pour quitter',
  from: 'De',
  to: 'Vers',
  value: 'Montant',
  share: (percent: string) => `${percent} du total`,
  scrollHint: 'Faites défiler le graphique horizontalement pour tout voir.',
};

type Placed = SankeyNode & { column: number; value: number; x: number; y: number; height: number };
type PlacedLink = SankeyLink & { index: number; width: number; sy: number; ty: number };

const nodeWidth = 12;
const nodeGap = 13;
/** Marge haute et basse : les étiquettes des nœuds du bord ne sont pas coupées. */
const edge = 10;
const fontSize = 13;
/** Largeur moyenne d'un caractère à 13 px, pour réserver la place des étiquettes. */
const charWidth = 7.15;

/** Colonne de chaque nœud : la plus longue chaîne de flux qui y mène. */
function columns(nodes: SankeyNode[], links: SankeyLink[]) {
  const column = new Map(nodes.map(node => [node.id, 0]));
  for (let pass = 0; pass < nodes.length; pass += 1) {
    let changed = false;
    for (const link of links) {
      const next = (column.get(link.source) ?? 0) + 1;
      if (next > (column.get(link.target) ?? 0)) {
        column.set(link.target, next);
        changed = true;
      }
    }
    if (!changed) break;
  }
  return column;
}

function layout(
  nodes: SankeyNode[],
  links: SankeyLink[],
  width: number,
  text: (node: SankeyNode & { value: number }) => string,
) {
  const valid = links.filter(link => link.value > 0);
  const column = columns(nodes, valid);
  const inflow = new Map<string, number>();
  const outflow = new Map<string, number>();
  for (const link of valid) {
    outflow.set(link.source, (outflow.get(link.source) ?? 0) + link.value);
    inflow.set(link.target, (inflow.get(link.target) ?? 0) + link.value);
  }
  const valued = nodes
    .map(node => ({ ...node, value: Math.max(inflow.get(node.id) ?? 0, outflow.get(node.id) ?? 0) }))
    .filter(node => node.value > 0);
  const lastColumn = Math.max(0, ...valued.map(node => column.get(node.id) ?? 0));
  const byColumn = Array.from({ length: lastColumn + 1 }, (_, index) =>
    valued.filter(node => (column.get(node.id) ?? 0) === index),
  );
  const labelWidth = (list: typeof valued) =>
    Math.min(200, Math.max(0, ...list.map(node => text(node).length * charWidth)) + 10);
  const left = labelWidth(byColumn[0] ?? []);
  const right = lastColumn > 0 ? labelWidth(byColumn[lastColumn] ?? []) : 0;
  const tallest = Math.max(1, ...byColumn.map(list => list.length));
  const height = Math.max(240, tallest * (fontSize + nodeGap + 10));
  const scale = Math.min(
    ...byColumn.map(list => {
      const sum = list.reduce((total, node) => total + node.value, 0);
      return sum ? (height - nodeGap * (list.length - 1)) / sum : Infinity;
    }),
  );
  const span = Math.max(0, width - left - right - nodeWidth);
  const placed = new Map<string, Placed>();
  byColumn.forEach((list, index) => {
    const x = left + (lastColumn ? (span * index) / lastColumn : 0);
    const used = list.reduce((total, node) => total + Math.max(2, node.value * scale), 0);
    let y = edge + (height - used - nodeGap * (list.length - 1)) / 2;
    for (const node of list) {
      const h = Math.max(2, node.value * scale);
      placed.set(node.id, { ...node, column: index, x, y, height: h });
      y += h + nodeGap;
    }
  });

  // Rubans empilés dans l'ordre vertical des nœuds, au départ comme à l'arrivée.
  const linkList: PlacedLink[] = valid
    .filter(link => placed.has(link.source) && placed.has(link.target))
    .map((link, index) => ({ ...link, index, width: link.value * scale, sy: 0, ty: 0 }));
  const offsetOut = new Map<string, number>();
  const offsetIn = new Map<string, number>();
  [...linkList]
    .sort((a, b) => placed.get(a.target)!.y - placed.get(b.target)!.y)
    .forEach(link => {
      const source = placed.get(link.source)!;
      const used = offsetOut.get(link.source) ?? 0;
      link.sy = source.y + used;
      offsetOut.set(link.source, used + link.width);
    });
  [...linkList]
    .sort((a, b) => placed.get(a.source)!.y - placed.get(b.source)!.y)
    .forEach(link => {
      const target = placed.get(link.target)!;
      const used = offsetIn.get(link.target) ?? 0;
      link.ty = target.y + used;
      offsetIn.set(link.target, used + link.width);
    });
  return { nodes: [...placed.values()], links: linkList, height: height + 2 * edge, lastColumn };
}

function ribbon(link: PlacedLink, x1: number, x2: number) {
  const middle = (x1 + x2) / 2;
  const w = Math.max(1, link.width);
  return [
    `M${x1},${link.sy}`,
    `C${middle},${link.sy} ${middle},${link.ty} ${x2},${link.ty}`,
    `L${x2},${link.ty + w}`,
    `C${middle},${link.ty + w} ${middle},${link.sy + w} ${x1},${link.sy + w}`,
    'Z',
  ].join(' ');
}

const percent = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 1 });

/**
 * Diagramme de Sankey en SVG : flux de gauche à droite, rubans proportionnels aux montants,
 * étiquettes « libellé : montant ». Survol ou flèches du clavier : le flux actif ressort, les
 * autres s'estompent, une infobulle le détaille. Les données sont aussi dans un tableau masqué.
 */
export function Sankey({
  nodes,
  links,
  title,
  formatValue,
  total,
  legend,
  minWidth = 560,
  svgRef,
  labels,
}: SankeyProps) {
  const text = { ...defaultLabels, ...labels };
  const titleId = useId();
  const frame = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState(720);
  const [active, setActive] = useState<number | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setAvailable(Math.floor(entry.contentRect.width)));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const width = Math.max(minWidth, available);
  const label = (node: { label: string; value: number }) => `${node.label} : ${formatValue(node.value)}`;
  const chart = layout(nodes, links, width, label);
  const byId = new Map(chart.nodes.map(node => [node.id, node]));
  const current = active !== null ? chart.links[active] : undefined;

  const isLit = (link: PlacedLink) =>
    current
      ? current.index === link.index
      : hoveredNode
        ? link.source === hoveredNode || link.target === hoveredNode
        : null;

  const onKeyDown = (event: KeyboardEvent) => {
    const count = chart.links.length;
    if (!count) return;
    if (event.key === 'Escape') {
      setActive(null);
      return;
    }
    const step =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0;
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      setActive(event.key === 'Home' ? 0 : count - 1);
      return;
    }
    if (!step) return;
    event.preventDefault();
    setActive(previous =>
      previous === null ? (step > 0 ? 0 : count - 1) : (previous + step + count) % count,
    );
  };

  const tooltip = current && (
    <>
      <p className="ds-sankey-tooltip-title">
        {byId.get(current.source)?.label} → {byId.get(current.target)?.label}
      </p>
      <p className="ds-sankey-tooltip-value">
        <strong>{formatValue(current.value)}</strong>
        {total ? <span>{text.share(percent.format(current.value / total))}</span> : null}
      </p>
    </>
  );

  return (
    <figure className="ds-sankey" aria-labelledby={titleId}>
      <figcaption id={titleId} className="sr-only">
        {title}
      </figcaption>
      {legend && legend.length > 0 && (
        <ul className="ds-sankey-legend" aria-hidden="true">
          {legend.map(item => (
            <li key={item.label}>
              <span className="ds-sankey-legend-key" style={{ background: item.color }} />
              {item.label}
            </li>
          ))}
        </ul>
      )}
      <div className="ds-sankey-frame" ref={frame}>
        <div
          className="ds-sankey-plot"
          style={{ width }}
          tabIndex={0}
          role="group"
          aria-label={text.keyboard}
          onKeyDown={onKeyDown}
          onBlur={() => setActive(null)}
          onMouseLeave={() => {
            setActive(null);
            setHoveredNode(null);
          }}
        >
          <svg
            ref={svgRef}
            xmlns="http://www.w3.org/2000/svg"
            width={width}
            height={chart.height}
            viewBox={`0 0 ${width} ${chart.height}`}
            aria-hidden="true"
          >
            <title>{title}</title>
            <g className="ds-sankey-links">
              {chart.links.map(link => {
                const source = byId.get(link.source)!;
                const target = byId.get(link.target)!;
                const lit = isLit(link);
                return (
                  <path
                    key={`${link.source}-${link.target}`}
                    className="ds-sankey-link"
                    d={ribbon(link, source.x + nodeWidth, target.x)}
                    fill={link.color ?? target.color}
                    fillOpacity={lit === null ? 0.35 : lit ? 0.6 : 0.1}
                    onMouseEnter={() => {
                      setHoveredNode(null);
                      setActive(link.index);
                    }}
                  />
                );
              })}
            </g>
            <g className="ds-sankey-nodes">
              {chart.nodes.map(node => {
                const first = node.column === 0;
                const last = node.column === chart.lastColumn && chart.lastColumn > 0;
                const anchor = first ? 'end' : 'start';
                const x = first ? node.x - 6 : node.x + nodeWidth + 6;
                const dimmed =
                  (current && current.source !== node.id && current.target !== node.id) ||
                  (hoveredNode !== null &&
                    hoveredNode !== node.id &&
                    !chart.links.some(
                      link =>
                        (link.source === hoveredNode && link.target === node.id) ||
                        (link.target === hoveredNode && link.source === node.id),
                    ));
                return (
                  <g
                    key={node.id}
                    className={`ds-sankey-node ${dimmed ? 'is-dimmed' : ''}`}
                    onMouseEnter={() => {
                      setActive(null);
                      setHoveredNode(node.id);
                    }}
                  >
                    <rect
                      x={node.x}
                      y={node.y}
                      width={nodeWidth}
                      height={node.height}
                      rx={2}
                      fill={node.color}
                    />
                    <text
                      className={`ds-sankey-label ${!first && !last ? 'is-inner' : ''}`}
                      x={x}
                      y={node.y + node.height / 2}
                      dy="0.35em"
                      textAnchor={anchor}
                      fontSize={fontSize}
                    >
                      {label(node)}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
          {current && (
            <div
              className="ds-sankey-tooltip"
              style={{
                left: Math.min(
                  width - 120,
                  Math.max(120, (byId.get(current.source)!.x + byId.get(current.target)!.x) / 2),
                ),
                top: Math.max(0, Math.min(current.sy, current.ty) - 8),
              }}
            >
              {tooltip}
            </div>
          )}
        </div>
      </div>
      {width > available && <p className="ds-sankey-hint">{text.scrollHint}</p>}
      <p className="sr-only" role="status" aria-live="polite">
        {current
          ? `${byId.get(current.source)?.label} vers ${byId.get(current.target)?.label} : ${formatValue(current.value)}`
          : ''}
      </p>
      {/* Masqué par son conteneur : un tableau ignore la largeur de 1 px de sr-only et ferait déborder la page. */}
      <div className="sr-only">
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              <th scope="col">{text.from}</th>
              <th scope="col">{text.to}</th>
              <th scope="col">{text.value}</th>
            </tr>
          </thead>
          <tbody>
            {chart.links.map(link => (
              <tr key={`${link.source}-${link.target}`}>
                <td>{byId.get(link.source)?.label}</td>
                <td>{byId.get(link.target)?.label}</td>
                <td>{formatValue(link.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
