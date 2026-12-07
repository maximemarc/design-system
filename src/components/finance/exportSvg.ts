/**
 * Export d'un graphique SVG affiché, sans service externe : SVG autonome (couleurs du thème
 * figées) ou image PNG dessinée dans un canvas. Le SVG passe par une URL data:, autorisée par
 * la CSP (img-src 'self' data:), et le fichier par une URL blob: locale.
 */

const styleProps = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'opacity', 'paint-order'] as const;
const textProps = ['font-family', 'font-size', 'font-weight'] as const;

/** Copie du SVG dont chaque élément porte ses styles calculés (variables CSS résolues). */
function standalone(svg: SVGSVGElement, background?: string) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  const originals = [svg, ...svg.querySelectorAll('*')];
  const copies = [copy, ...copy.querySelectorAll('*')];
  originals.forEach((element, index) => {
    const style = getComputedStyle(element);
    const target = copies[index] as SVGElement;
    const props = element instanceof SVGTextElement ? [...styleProps, ...textProps] : styleProps;
    for (const prop of props) {
      const value = style.getPropertyValue(prop);
      if (value) target.setAttribute(prop, value);
    }
    target.removeAttribute('class');
  });
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const width = svg.width.baseVal.value;
  const height = svg.height.baseVal.value;
  if (background) {
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('width', String(width));
    rect.setAttribute('height', String(height));
    rect.setAttribute('fill', background);
    copy.insertBefore(rect, copy.firstChild);
  }
  return { markup: new XMLSerializer().serializeToString(copy), width, height };
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Fond de la page : celui de l'élément le plus proche qui en a un. */
export function backgroundOf(element: Element) {
  for (let current: Element | null = element; current; current = current.parentElement) {
    const color = getComputedStyle(current).backgroundColor;
    if (color && color !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(color)) return color;
  }
  return '#ffffff';
}

export function exportSvg(svg: SVGSVGElement, filename: string) {
  const { markup } = standalone(svg, backgroundOf(svg));
  download(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }), filename);
}

/** PNG en double résolution ; la promesse échoue si le navigateur refuse le dessin. */
export function exportPng(svg: SVGSVGElement, filename: string, scale = 2) {
  const { markup, width, height } = standalone(svg, backgroundOf(svg));
  return new Promise<void>((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      const context = canvas.getContext('2d');
      if (!context) return reject(new Error('canvas indisponible'));
      context.scale(scale, scale);
      context.drawImage(image, 0, 0, width, height);
      canvas.toBlob(blob => {
        if (!blob) return reject(new Error('export PNG impossible'));
        download(blob, filename);
        resolve();
      }, 'image/png');
    };
    image.onerror = () => reject(new Error('image SVG illisible'));
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  });
}
