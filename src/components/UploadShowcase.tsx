import { useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { Badge } from '@/components/ui';
import { FileUpload } from '@/components/upload';

export default function UploadShowcase() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <article className="specimen upload-card">
      <div className="specimen-label">
        09 <span>Fichiers & glisser-déposer</span>
        <UploadCloud size={17} />
      </div>
      <div className="advanced-heading">
        <div>
          <h3>Déposez. Vérifié. C’est prêt.</h3>
          <p>Images, audio et vidéo, contrôlés à leur contenu avant d’être retenus.</p>
        </div>
        <Badge>Démo locale</Badge>
      </div>
      <FileUpload
        label="Fichiers à préparer"
        accept={['png', 'jpeg', 'webp', 'heic', 'mp3', 'wav', 'mp4', 'mov', 'pdf']}
        files={files}
        onChange={setFiles}
        maxSize={100 * 1024 * 1024}
        multiple
        maxFiles={5}
      />
      <p className="demo-note">
        Aucun fichier n’est envoyé ni conservé après la fermeture de la page. Dans une application, le serveur
        refait ces contrôles.
      </p>
    </article>
  );
}
