import { type LabEntry } from '@/components/lab/labTypes';
import { flowCatalog } from '@/components/lab/flowCatalog';
import { primitivesCatalog } from '@/components/lab/primitivesCatalog';
import { overlaysCatalog } from '@/components/lab/overlaysCatalog';
import { backgroundsCatalog } from '@/components/lab/backgroundsCatalog';
import { textEffectsCatalog } from '@/components/lab/textEffectsCatalog';
import {
  AccordionDemo,
  TabsDemo,
  TooltipDemo,
  DrawerDemo,
  StepperDemo,
  TimelineDemo,
  RatingDemo,
  TagDemo,
  RangeDemo,
  OtpDemo,
  ComboboxDemo,
  ColorDemo,
  CopyDemo,
  RingDemo,
  SkeletonDemo,
  TickerDemo,
  SpotlightDemo,
  CarouselDemo,
  CompareDemo,
  KanbanDemo,
  CommandDemo,
} from '@/components/lab/labDemos';

export type { LabCategory, LabEntry } from '@/components/lab/labTypes';

const baseLabCatalog: LabEntry[] = [
  {
    id: 'accordion',
    name: 'Accordéon',
    category: 'Navigation',
    description: 'Sections repliables, simples ou multiples.',
    Demo: AccordionDemo,
    code: `<Accordion multiple items={[{ id: 'a', title: 'Question', content: 'Réponse' }]} />`,
  },
  {
    id: 'tabs',
    name: 'Onglets animés',
    category: 'Navigation',
    description: 'Indicateur fluide et flèches du clavier.',
    Demo: TabsDemo,
    code: `<AnimatedTabs label="Vue" tabs={[{ id: 'a', label: 'Aperçu', content: <Resume /> }]} />`,
  },
  {
    id: 'tooltip',
    name: 'Infobulle',
    category: 'Navigation',
    description: 'Au survol et au focus, fermée par Échap.',
    Demo: TooltipDemo,
    code: `<Tooltip label="Partager"><button>…</button></Tooltip>`,
  },
  {
    id: 'drawer',
    name: 'Panneau latéral',
    category: 'Navigation',
    description: 'Fenêtre glissante accessible.',
    Demo: DrawerDemo,
    code: `<Drawer open={open} onClose={close} title="Filtres">…</Drawer>`,
  },
  {
    id: 'stepper',
    name: 'Étapes',
    category: 'Navigation',
    description: 'Progression d’un parcours en plusieurs temps.',
    Demo: StepperDemo,
    code: `<Stepper steps={['Compte', 'Profil']} current={1} />`,
  },
  {
    id: 'timeline',
    name: 'Chronologie',
    category: 'Affichage',
    description: 'Historique d’activité avec tonalités.',
    Demo: TimelineDemo,
    code: `<Timeline items={[{ id: '1', title: 'Publié', time: '09:42', tone: 'success' }]} />`,
  },
  {
    id: 'rating',
    name: 'Notation',
    category: 'Saisie',
    description: 'Étoiles avec aperçu au survol.',
    Demo: RatingDemo,
    code: `<Rating label="Votre avis" value={note} onChange={setNote} />`,
  },
  {
    id: 'tags',
    name: 'Étiquettes',
    category: 'Saisie',
    description: 'Ajout au clavier, doublons refusés.',
    Demo: TagDemo,
    code: `<TagInput label="Compétences" tags={tags} onChange={setTags} max={8} />`,
  },
  {
    id: 'range',
    name: 'Curseur de valeur',
    category: 'Saisie',
    description: 'Piste remplie et valeur formatée.',
    Demo: RangeDemo,
    code: `<RangeSlider label="Budget" min={0} max={5000} value={v} onChange={setV} format={n => n + ' €'} />`,
  },
  {
    id: 'otp',
    name: 'Code à usage unique',
    category: 'Saisie',
    description: 'Saut automatique et collage du code.',
    Demo: OtpDemo,
    code: `<OtpInput label="Code" length={6} value={code} onChange={setCode} />`,
  },
  {
    id: 'combobox',
    name: 'Liste à recherche',
    category: 'Saisie',
    description: 'Filtrage instantané et navigation clavier.',
    Demo: ComboboxDemo,
    code: `<Combobox label="Ville" options={villes} value={ville} onChange={setVille} />`,
  },
  {
    id: 'color',
    name: 'Sélecteur de couleur',
    category: 'Saisie',
    description: 'Nuancier, couleur libre et code validé.',
    Demo: ColorDemo,
    code: `<ColorPicker label="Marque" value={color} onChange={setColor} />`,
  },
  {
    id: 'copy',
    name: 'Champ à copier',
    category: 'Saisie',
    description: 'Copie en un clic avec retour visible.',
    Demo: CopyDemo,
    code: `<CopyField label="Clé" value="design-system_demo" />`,
  },
  {
    id: 'ring',
    name: 'Anneau de progression',
    category: 'Affichage',
    description: 'Pourcentage circulaire animé.',
    Demo: RingDemo,
    code: `<ProgressRing value={68} label="Complété" />`,
  },
  {
    id: 'skeleton',
    name: 'Squelette de chargement',
    category: 'Affichage',
    description: 'Silhouette scintillante en attendant.',
    Demo: SkeletonDemo,
    code: `{loading ? <Skeleton lines={3} /> : <Contenu />}`,
  },
  {
    id: 'ticker',
    name: 'Compteur animé',
    category: 'Affichage',
    description: 'Les chiffres glissent vers leur valeur.',
    Demo: TickerDemo,
    code: `<NumberTicker value={12480} />`,
  },
  {
    id: 'spotlight',
    name: 'Carte projecteur',
    category: 'Affichage',
    description: 'Halo lumineux qui suit le pointeur.',
    Demo: SpotlightDemo,
    code: `<SpotlightCard>…</SpotlightCard>`,
  },
  {
    id: 'carousel',
    name: 'Carrousel',
    category: 'Affichage',
    description: 'Glisser, flèches et points de navigation.',
    Demo: CarouselDemo,
    code: `<Carousel label="Galerie" slides={slides} />`,
  },
  {
    id: 'compare',
    name: 'Comparateur avant/après',
    category: 'Affichage',
    description: 'Séparateur déplaçable entre deux états.',
    Demo: CompareDemo,
    code: `<CompareSlider label="Comparer" before={<Avant />} after={<Apres />} />`,
  },
  {
    id: 'kanban',
    name: 'Tableau Kanban',
    category: 'Flux de travail',
    description: 'Glisser-déposer et boutons de déplacement.',
    Demo: KanbanDemo,
    code: `<KanbanBoard columns={colonnes} cards={cartes} onMove={deplacer} />`,
  },
  {
    id: 'command',
    name: 'Palette de commandes',
    category: 'Flux de travail',
    description: 'Recherche d’actions au clavier.',
    Demo: CommandDemo,
    code: `<CommandPalette open={open} onClose={close} commands={commandes} />`,
  },
];

/** Nombre de composants présentés avant le laboratoire, dans la vitrine principale. */
export const showcaseComponentCount = 15;
export const labStartNumber = showcaseComponentCount + 1;
export const labCatalog: LabEntry[] = [
  ...flowCatalog,
  ...baseLabCatalog,
  ...primitivesCatalog,
  ...overlaysCatalog,
];
export const effectsCatalog: LabEntry[] = [...textEffectsCatalog, ...backgroundsCatalog];
export const effectsStartNumber = labStartNumber + labCatalog.length;
