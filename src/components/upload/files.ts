// Chemin relatif : ce type sort dans les déclarations du paquet, où l'alias « @/ » n'existe pas.
import { type Locale } from '../../lib/locale';

type Format = {
  /** Nom affiché dans les limites et les erreurs. */
  label: string;
  extensions: string[];
  /** Types MIME ; le premier donne la famille (image, audio, vidéo). */
  types: string[];
  /** Le début du fichier est-il bien celui de ce format ? */
  matches: (header: Uint8Array) => boolean;
};

/** Octets lus au début de chaque fichier : assez pour toutes les signatures ci-dessous. */
const headerLength = 16;

const text = (header: Uint8Array, start: number, end: number) =>
  String.fromCharCode(...header.subarray(start, end));
const startsWith =
  (...signature: number[]) =>
  (header: Uint8Array) =>
    signature.every((value, index) => header[index] === value);
/** WebP, WAV et AVI : « RIFF », une taille, puis le nom du contenu. */
const riff = (content: string) => (header: Uint8Array) =>
  text(header, 0, 4) === 'RIFF' && text(header, 8, 12) === content;
/** MP4, MOV, M4A et HEIC : une taille, puis le nom du premier bloc. */
const firstBlock =
  (...names: string[]) =>
  (header: Uint8Array) =>
    names.includes(text(header, 4, 8));
const matroska = startsWith(0x1a, 0x45, 0xdf, 0xa3);

const formats = {
  png: {
    label: 'PNG',
    extensions: ['png'],
    types: ['image/png'],
    matches: startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a),
  },
  jpeg: {
    label: 'JPEG',
    extensions: ['jpg', 'jpeg'],
    types: ['image/jpeg'],
    matches: startsWith(0xff, 0xd8, 0xff),
  },
  webp: { label: 'WebP', extensions: ['webp'], types: ['image/webp'], matches: riff('WEBP') },
  gif: {
    label: 'GIF',
    extensions: ['gif'],
    types: ['image/gif'],
    matches: header => ['GIF87a', 'GIF89a'].includes(text(header, 0, 6)),
  },
  bmp: { label: 'BMP', extensions: ['bmp'], types: ['image/bmp'], matches: startsWith(0x42, 0x4d) },
  tiff: {
    label: 'TIFF',
    extensions: ['tif', 'tiff'],
    types: ['image/tiff'],
    matches: header =>
      startsWith(0x49, 0x49, 0x2a, 0x00)(header) || startsWith(0x4d, 0x4d, 0x00, 0x2a)(header),
  },
  heic: {
    label: 'HEIC',
    extensions: ['heic', 'heif'],
    types: ['image/heic', 'image/heif'],
    matches: header => firstBlock('ftyp')(header) && /^(he[iv][cxms]|mif1|msf1)$/.test(text(header, 8, 12)),
  },
  mp3: {
    label: 'MP3',
    extensions: ['mp3'],
    types: ['audio/mpeg'],
    // Étiquette ID3, ou directement une trame MPEG de couche III.
    matches: header => text(header, 0, 3) === 'ID3' || (header[0] === 0xff && (header[1] & 0xe6) === 0xe2),
  },
  wav: { label: 'WAV', extensions: ['wav'], types: ['audio/wav', 'audio/x-wav'], matches: riff('WAVE') },
  ogg: {
    label: 'OGG',
    extensions: ['ogg'],
    types: ['audio/ogg'],
    matches: header => text(header, 0, 4) === 'OggS',
  },
  flac: {
    label: 'FLAC',
    extensions: ['flac'],
    types: ['audio/flac', 'audio/x-flac'],
    matches: header => text(header, 0, 4) === 'fLaC',
  },
  aac: {
    label: 'AAC',
    extensions: ['aac'],
    types: ['audio/aac'],
    matches: header => header[0] === 0xff && (header[1] & 0xf6) === 0xf0,
  },
  m4a: {
    label: 'M4A',
    extensions: ['m4a'],
    types: ['audio/mp4', 'audio/x-m4a'],
    matches: firstBlock('ftyp'),
  },
  mp4: { label: 'MP4', extensions: ['mp4'], types: ['video/mp4'], matches: firstBlock('ftyp') },
  mov: {
    label: 'MOV',
    extensions: ['mov'],
    types: ['video/quicktime'],
    // Les anciens fichiers QuickTime commencent sans bloc « ftyp ».
    matches: firstBlock('ftyp', 'moov', 'mdat', 'wide', 'free', 'skip'),
  },
  webm: { label: 'WebM', extensions: ['webm'], types: ['video/webm', 'audio/webm'], matches: matroska },
  mkv: { label: 'MKV', extensions: ['mkv'], types: ['video/x-matroska'], matches: matroska },
  avi: { label: 'AVI', extensions: ['avi'], types: ['video/x-msvideo', 'video/avi'], matches: riff('AVI ') },
  pdf: {
    label: 'PDF',
    extensions: ['pdf'],
    types: ['application/pdf'],
    matches: header => text(header, 0, 5) === '%PDF-',
  },
} satisfies Record<string, Format>;

/** Formats que `FileUpload` sait reconnaître à leur contenu. */
export type FileFormat = keyof typeof formats;

const messages = {
  fr: {
    problem: (name: string, problem: string) => `${name} : ${problem}`,
    format: (labels: string) => `ce format n’est pas accepté. Formats possibles : ${labels}.`,
    empty: 'ce fichier est vide. Choisissez-en un autre.',
    size: (size: string) => `ce fichier dépasse ${size}. Choisissez-en un plus léger.`,
    unreadable: 'ce fichier n’a pas pu être ouvert. Vérifiez qu’il existe toujours, puis réessayez.',
    signature: 'ce fichier semble abîmé ou mal nommé. Essayez de l’exporter à nouveau.',
    duplicate: 'déjà ajouté.',
    limit: (limit: number, extra: number) =>
      `${limit > 1 ? `La limite est de ${limit} fichiers` : 'Un seul fichier est accepté'} : ${
        extra > 1 ? `${extra} fichiers n’ont pas été ajoutés` : '1 fichier n’a pas été ajouté'
      }.`,
    units: ['Ko', 'Mo', 'Go'],
  },
  en: {
    problem: (name: string, problem: string) => `${name}: ${problem}`,
    format: (labels: string) => `this format is not accepted. Possible formats: ${labels}.`,
    empty: 'this file is empty. Choose another one.',
    size: (size: string) => `this file is larger than ${size}. Choose a lighter one.`,
    unreadable: 'this file could not be opened. Check that it still exists, then try again.',
    signature: 'this file looks damaged or misnamed. Try exporting it again.',
    duplicate: 'already added.',
    limit: (limit: number, extra: number) =>
      `${limit > 1 ? `The limit is ${limit} files` : 'Only one file is accepted'}: ${
        extra > 1 ? `${extra} files were not added` : '1 file was not added'
      }.`,
    units: ['KB', 'MB', 'GB'],
  },
};

export function formatSize(size: number, locale: Locale) {
  const power = size < 1024 ** 2 ? 1 : size < 1024 ** 3 ? 2 : 3;
  const value = Math.max(1, size / 1024 ** power);
  const digits = power === 1 ? 0 : 1;
  return `${value.toLocaleString(locale, { maximumFractionDigits: digits })}\u00a0${messages[locale].units[power - 1]}`;
}

export const formatLabels = (accept: FileFormat[]) => accept.map(format => formats[format].label).join(', ');

/** Valeur de l'attribut `accept` : types et extensions, car un système ne connaît pas toujours les deux. */
export const inputAccept = (accept: FileFormat[]) =>
  accept
    .flatMap(format => [...formats[format].types, ...formats[format].extensions.map(name => `.${name}`)])
    .join(',');

/**
 * Format annoncé par le fichier, parmi ceux acceptés. L'extension d'abord : le type MIME donné par
 * le navigateur change d'un système à l'autre et manque parfois (MKV, HEIC). Le type ensuite, pour
 * les fichiers sans extension (galerie d'Android).
 */
function formatOf(file: File, accept: FileFormat[]) {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
  return (
    accept.find(format => formats[format].extensions.some(name => name === extension)) ??
    accept.find(format => formats[format].types.some(type => type === file.type))
  );
}

/** Ce qu'on affiche d'un fichier retenu : nom du format et famille. */
export function describeFile(file: File, accept: FileFormat[]) {
  const format = formatOf(file, accept);
  if (!format) return { label: undefined, family: undefined };
  const { label, types } = formats[format];
  return { label, family: types[0].split('/')[0] };
}

/** Identité d'un fichier : le navigateur ne donne pas son chemin. */
export const fileKey = (file: File) => `${file.name}/${file.size}/${file.lastModified}`;

type Candidate = {
  file: File;
  /** Premiers octets ; `null` si le fichier n'a pas pu être lu. */
  header: Uint8Array | null;
};

/** Lit seulement le début du fichier : une vidéo de plusieurs Go se vérifie aussi vite qu'une photo. */
export async function readCandidate(file: File): Promise<Candidate> {
  try {
    return { file, header: new Uint8Array(await file.slice(0, headerLength).arrayBuffer()) };
  } catch {
    return { file, header: null };
  }
}

/** Trie les fichiers proposés : ceux à garder en plus de `kept`, et une phrase par refus. */
export function reviewFiles(
  candidates: Candidate[],
  kept: File[],
  { accept, maxSize, limit }: { accept: FileFormat[]; maxSize: number; limit: number },
  locale: Locale,
) {
  const t = messages[locale];
  const known = new Set(kept.map(fileKey));
  const accepted: File[] = [];
  const errors: string[] = [];
  let extra = 0;

  const problemOf = ({ file, header }: Candidate) => {
    const format = formatOf(file, accept);
    if (!format) return t.format(formatLabels(accept));
    if (!file.size) return t.empty;
    if (file.size > maxSize) return t.size(formatSize(maxSize, locale));
    if (!header) return t.unreadable;
    if (!formats[format].matches(header)) return t.signature;
    if (known.has(fileKey(file))) return t.duplicate;
  };

  for (const candidate of candidates) {
    const { file } = candidate;
    const problem = problemOf(candidate);
    if (problem) errors.push(t.problem(file.name, problem));
    else if (known.size >= limit) extra++;
    else {
      known.add(fileKey(file));
      accepted.push(file);
    }
  }
  if (extra) errors.push(t.limit(limit, extra));
  return { accepted, errors };
}
