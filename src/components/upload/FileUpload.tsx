import './upload.css';
import { useEffect, useId, useRef, useState, type DragEvent, type ImgHTMLAttributes } from 'react';
import { Eye, FileText, Film, Image, Music, UploadCloud, X } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import { useLocale } from '@/lib/locale';
import {
  describeFile,
  fileKey,
  formatLabels,
  formatSize,
  inputAccept,
  readCandidate,
  reviewFiles,
  type FileFormat,
} from './files';

const messages = {
  fr: {
    prompt: (multiple: boolean) => (multiple ? 'Glissez vos fichiers ici' : 'Glissez votre fichier ici'),
    drop: 'Relâchez pour ajouter',
    browse: (multiple: boolean, replacing: boolean) =>
      multiple ? 'Parcourir les fichiers' : replacing ? 'Remplacer le fichier' : 'Choisir un fichier',
    checking: 'Vérification…',
    perFile: (size: string) => `${size} par fichier`,
    most: (limit: number) => `${limit} fichiers maximum`,
    count: (count: number, limit: number) =>
      `${count} fichier${count > 1 ? 's' : ''}${limit > 1 && Number.isFinite(limit) ? ` sur ${limit}` : ''}`,
    full: 'Retirez-en un pour en ajouter un autre.',
    clear: 'Tout retirer',
    show: (name: string) => `Agrandir ${name}`,
    remove: (name: string) => `Retirer ${name}`,
    preview: 'Aperçu de l’image',
  },
  en: {
    prompt: (multiple: boolean) => (multiple ? 'Drop your files here' : 'Drop your file here'),
    drop: 'Release to add',
    browse: (multiple: boolean, replacing: boolean) =>
      multiple ? 'Browse files' : replacing ? 'Replace the file' : 'Choose a file',
    checking: 'Checking…',
    perFile: (size: string) => `${size} per file`,
    most: (limit: number) => `${limit} files at most`,
    count: (count: number, limit: number) =>
      `${count} file${count > 1 ? 's' : ''}${limit > 1 && Number.isFinite(limit) ? ` out of ${limit}` : ''}`,
    full: 'Remove one to add another.',
    clear: 'Remove all',
    show: (name: string) => `Enlarge ${name}`,
    remove: (name: string) => `Remove ${name}`,
    preview: 'Image preview',
  },
};

const icons = { image: Image, audio: Music, video: Film };

/** Un texte ou un lien glissé dans la page n'est pas un fichier. */
const carriesFiles = (event: DragEvent) => event.dataTransfer.types.includes('Files');

/** Image lue sur l'appareil ; son adresse temporaire est libérée avec l'élément. */
function LocalImage({ file, ...props }: { file: File } & ImgHTMLAttributes<HTMLImageElement>) {
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (image.current) image.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return <img ref={image} {...props} />;
}

function UploadItem({
  file,
  accept,
  onPreview,
  onRemove,
}: {
  file: File;
  accept: FileFormat[];
  onPreview: () => void;
  onRemove: () => void;
}) {
  const locale = useLocale();
  const t = messages[locale];
  // Le navigateur n'affiche pas tous les formats (HEIC, TIFF) : le fichier reste bon, sans aperçu.
  const [image, setImage] = useState<'loading' | 'shown' | 'failed'>('loading');
  const { label, family } = describeFile(file, accept);
  const Icon = icons[family as keyof typeof icons] ?? FileText;
  return (
    <li>
      <div className="upload-thumbnail">
        {family === 'image' && image !== 'failed' ? (
          <LocalImage
            file={file}
            alt=""
            onLoad={() => setImage('shown')}
            onError={() => setImage('failed')}
          />
        ) : (
          <Icon size={21} aria-hidden="true" />
        )}
      </div>
      <div className="upload-file">
        <p className="upload-file-name" title={file.name}>
          {file.name}
        </p>
        <p className="upload-file-details">
          {label && `${label} · `}
          {formatSize(file.size, locale)}
        </p>
      </div>
      {image === 'shown' && (
        <button type="button" className="icon-button" onClick={onPreview} aria-label={t.show(file.name)}>
          <Eye size={17} />
        </button>
      )}
      <button
        type="button"
        className="icon-button upload-remove"
        onClick={onRemove}
        aria-label={t.remove(file.name)}
      >
        <X size={17} />
      </button>
    </li>
  );
}

/**
 * Choix de fichiers, par glisser-déposer ou par bouton. Contrôlé : l'application garde la liste
 * (`files`) et reçoit la nouvelle à chaque ajout ou retrait ; l'envoi reste à sa charge.
 *
 * Chaque fichier est vérifié avant d'être retenu : format, taille, nombre, doublon, et premiers
 * octets conformes au format annoncé. C'est un confort, pas une protection : le serveur doit
 * refaire ces contrôles. Les refus s'affichent sous la zone, avec quoi faire.
 */
export function FileUpload({
  label,
  accept,
  files,
  onChange,
  maxSize,
  multiple = false,
  maxFiles = Infinity,
}: {
  /** Ce qu'on attend (« Photos à convertir ») : titre visible et nom du groupe. */
  label: string;
  /** Formats acceptés, du plus courant au plus rare : ils sont affichés dans cet ordre. */
  accept: FileFormat[];
  files: File[];
  onChange: (files: File[]) => void;
  /** Taille maximale d'un fichier, en octets. */
  maxSize: number;
  /** Sans lui, un nouveau fichier remplace le précédent. */
  multiple?: boolean;
  /** Nombre maximal de fichiers, avec `multiple`. */
  maxFiles?: number;
}) {
  const locale = useLocale();
  const t = messages[locale];
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const browse = useRef<HTMLButtonElement>(null);
  const dragDepth = useRef(0);
  /** Liste à jour pour une vérification qui se termine après un autre ajout. */
  const latest = useRef(files);
  /** Rang du fichier qui vient d'être retiré : le focus passe à celui qui prend sa place. */
  const removedAt = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [checking, setChecking] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [preview, setPreview] = useState<File | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const limit = multiple ? maxFiles : 1;
  const full = multiple && files.length >= limit;

  useEffect(() => {
    latest.current = files;
    if (removedAt.current === null) return;
    const buttons = root.current?.querySelectorAll<HTMLButtonElement>('.upload-remove');
    const next = buttons?.[Math.min(removedAt.current, buttons.length - 1)];
    (next ?? browse.current)?.focus();
    removedAt.current = null;
  });

  const update = (next: File[]) => {
    latest.current = next;
    onChange(next);
  };
  const add = async (incoming: File[]) => {
    if (!incoming.length) return;
    // Presque toujours instantané ; un disque réseau peut faire attendre, et alors on le dit.
    const timer = window.setTimeout(() => setChecking(true), 300);
    const candidates = await Promise.all(incoming.map(readCandidate));
    window.clearTimeout(timer);
    setChecking(false);
    const kept = multiple ? latest.current : [];
    const review = reviewFiles(candidates, kept, { accept, maxSize, limit }, locale);
    setErrors(review.errors);
    if (review.accepted.length) update([...kept, ...review.accepted]);
  };
  const remove = (index: number) => {
    removedAt.current = index;
    setErrors([]);
    update(files.filter((_, position) => position !== index));
  };

  return (
    <div ref={root} className="upload" role="group" aria-labelledby={`${id}-label`}>
      <span id={`${id}-label`} className="field-label">
        {label}
      </span>
      <input
        ref={input}
        type="file"
        className="upload-input"
        accept={inputAccept(accept)}
        multiple={multiple}
        onChange={event => {
          // Copie d'abord : vider le champ (pour pouvoir rechoisir le même fichier) vide aussi sa liste.
          const incoming = Array.from(event.target.files ?? []);
          event.target.value = '';
          void add(incoming);
        }}
      />
      <div
        className="upload-dropzone"
        data-dragging={dragging || undefined}
        onDragEnter={event => {
          if (!carriesFiles(event)) return;
          event.preventDefault();
          dragDepth.current++;
          setDragging(true);
        }}
        onDragOver={event => {
          if (!carriesFiles(event)) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = 'copy';
        }}
        onDragLeave={event => {
          if (!carriesFiles(event)) return;
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (!dragDepth.current) setDragging(false);
        }}
        onDrop={event => {
          if (!carriesFiles(event)) return;
          event.preventDefault();
          dragDepth.current = 0;
          setDragging(false);
          void add(Array.from(event.dataTransfer.files));
        }}
      >
        <UploadCloud className="upload-symbol" size={34} aria-hidden="true" />
        <p className="upload-prompt">{dragging ? t.drop : t.prompt(multiple)}</p>
        <Button
          ref={browse}
          variant="secondary"
          pending={checking}
          pendingLabel={t.checking}
          aria-disabled={checking || full || undefined}
          aria-describedby={`${id}-limits ${id}-count`}
          onClick={() => {
            if (!full) input.current?.click();
          }}
        >
          {t.browse(multiple, files.length > 0)}
        </Button>
        <p id={`${id}-limits`} className="upload-limits">
          {[
            formatLabels(accept),
            t.perFile(formatSize(maxSize, locale)),
            limit > 1 && Number.isFinite(limit) && t.most(limit),
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </div>
      {errors.length > 0 && (
        <div className="upload-errors" role="alert">
          {errors.map((error, index) => (
            <p key={index}>{error}</p>
          ))}
        </div>
      )}
      <div className={files.length ? 'upload-summary' : undefined}>
        <p id={`${id}-count`} role="status">
          {files.length > 0 && t.count(files.length, limit)}
          {full && ` · ${t.full}`}
        </p>
        {files.length > 1 && (
          <Button
            variant="ghost"
            size="small"
            onClick={() => {
              removedAt.current = 0;
              setErrors([]);
              update([]);
            }}
          >
            {t.clear}
          </Button>
        )}
      </div>
      {files.length > 0 && (
        <ul className="upload-list">
          {files.map((file, index) => (
            <UploadItem
              key={fileKey(file)}
              file={file}
              accept={accept}
              onPreview={() => {
                setPreview(file);
                setPreviewOpen(true);
              }}
              onRemove={() => remove(index)}
            />
          ))}
        </ul>
      )}
      {preview && (
        <Modal open={previewOpen} onClose={() => setPreviewOpen(false)} title={t.preview}>
          <LocalImage className="upload-preview" file={preview} alt={preview.name} />
          <p className="upload-preview-caption">{preview.name}</p>
        </Modal>
      )}
    </div>
  );
}
