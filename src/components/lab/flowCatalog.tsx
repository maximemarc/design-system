import { type LabEntry } from '@/components/lab/labTypes';
import {
  ExpandingSearchDemo,
  LikeDemo,
  PasswordFieldDemo,
  PendingDemo,
  ProgressButtonDemo,
  ProgressiveImageDemo,
  SkeletonRevealDemo,
  StepProgressDemo,
  SuccessDemo,
  SuccessPulseDemo,
} from '@/components/lab/flowDemos';

/** Parcours, mot de passe, images et micro-interactions (3.0.0). */
export const flowCatalog: LabEntry[] = [
  {
    id: 'password-field',
    name: 'Mot de passe',
    category: 'Saisie',
    description: 'Contour qui sert de jauge, mot de passe fort proposé, aucun rouge.',
    Demo: PasswordFieldDemo,
    code: `<PasswordField value={mdp} onChange={setMdp} personal={[nom, email]} companion sounds />`,
  },
  {
    id: 'step-progress',
    name: 'Avancement et barre d’actions',
    category: 'Navigation',
    description: 'Part avec une avance, accélère vers la fin. Une seule action principale.',
    Demo: StepProgressDemo,
    code: `<StepProgress steps={['Compte', 'Profil']} current={0} />
<ActionBar sticky primary={<Button type="submit">Continuer</Button>} />`,
  },
  {
    id: 'success-moment',
    name: 'Écran de réussite',
    category: 'Affichage',
    description: 'La fin d’un parcours, celle dont on se souvient.',
    Demo: SuccessDemo,
    code: `<SuccessMoment title="Tout est prêt, Camille !" action={<Button>Ouvrir mon espace</Button>} />`,
  },
  {
    id: 'button-pending',
    name: 'Bouton en attente',
    category: 'Affichage',
    description: 'Répond dès le clic et ignore les clics suivants.',
    Demo: PendingDemo,
    code: `<Button pending={envoi} pendingLabel="Envoi…" onClick={envoyer}>Envoyer</Button>`,
  },
  {
    id: 'progress-button',
    name: 'Bouton-barre de progression',
    category: 'Affichage',
    description: 'Devient la barre, puis redevient bouton.',
    Demo: ProgressButtonDemo,
    code: `<ProgressButton progress={avancement} onStart={lancer} onFinished={remettre}>Télécharger</ProgressButton>`,
  },
  {
    id: 'success-pulse',
    name: 'Réussite qui pulse',
    category: 'Affichage',
    description: 'L’élément pulse et son icône se transforme dans un léger flou.',
    Demo: SuccessPulseDemo,
    code: `<SuccessPulse trigger={enregistrements}>
  <Button><IconSwap active={fait} from={<Save />} to={<Check />} /> Enregistrer</Button>
</SuccessPulse>`,
  },
  {
    id: 'like-button',
    name: 'Cœur liquide',
    category: 'Affichage',
    description: 'Se remplit au tap, ballotte puis se pose.',
    Demo: LikeDemo,
    code: `<LikeButton liked={aime} onChange={setAime} count={128} />`,
  },
  {
    id: 'expanding-search',
    name: 'Recherche dépliable',
    category: 'Saisie',
    description: 'L’icône se déroule jusqu’à devenir le champ.',
    Demo: ExpandingSearchDemo,
    code: `<ExpandingSearch value={recherche} onChange={setRecherche} />`,
  },
  {
    id: 'skeleton-reveal',
    name: 'Squelette qui se dévoile',
    category: 'Affichage',
    description: 'Le contenu recouvre sa silhouette d’un bord à l’autre.',
    Demo: SkeletonRevealDemo,
    code: `<SkeletonReveal loading={!data} skeleton={<Silhouette />}><Fiche data={data} /></SkeletonReveal>`,
  },
  {
    id: 'progressive-image',
    name: 'Image progressive',
    category: 'Affichage',
    description: 'Aperçu flou, formats modernes, bonne taille pour chaque écran.',
    Demo: ProgressiveImageDemo,
    code: `<ProgressiveImage src="/photo-960.jpg" alt="…" width={960} height={640} placeholder={miniature}
  sources={[{ type: 'image/avif', srcSet: '/photo-480.avif 480w, /photo-960.avif 960w' }]}
  sizes="(max-width: 600px) 100vw, 480px" />`,
  },
];
