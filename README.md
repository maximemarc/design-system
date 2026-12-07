# design-system.

Système de design React de la vitrine `design-system`, publié aussi en
paquet npm : **`@maximemarc/design-system`** (GitHub Packages).

## Vitrine

```bash
npm ci
npm run dev
```

Image `ghcr.io/maximemarc/design-system`, publiée par `.github/workflows/image.yml`.

## Paquet

Contenu (`src/lib/index.ts`) : jetons de thème clair et sombre, composants de
base (`Button`, `Badge`, `Switch`, `Modal`…), primitives (`Checkbox`,
`Breadcrumb`, `Spinner`, `EmptyState`…), superpositions, kit de tableau de bord
(`Tile`, `StatTile`, `TabBar`, `Callout`…), notifications, composants du labo
(`Accordion`, `Stepper`, `Timeline`, `Tooltip`, `Drawer`, `CommandPalette`…), kit
**Célébration** (voir plus bas), `designSystemStyle()` et `designSystemClassName()`.

```bash
# .npmrc du projet consommateur
@maximemarc:registry=https://npm.pkg.github.com
# jeton : GITHUB_TOKEN (packages: read) en CI, PAT classique read:packages ailleurs
npm install @maximemarc/design-system
```

```tsx
import '@maximemarc/design-system/design-system.css';
import { Button, designSystemStyle } from '@maximemarc/design-system';

<div className={`design-system${dark ? ' dark' : ''}`} style={designSystemStyle({ dark })}>
  <Button>Créer</Button>
</div>;
```

Police : DM Sans, pour le texte comme pour les titres (depuis 2.3.0), à charger
par l'application avec son axe de taille optique (par exemple
`@fontsource-variable/dm-sans/opsz.css`). Manrope n'est plus utilisée.
Cormorant Garamond (`--font-display`, noms et grands chiffres) est facultative :
Georgia la remplace si l'application ne la charge pas.

## Kit Célébration (2.1.0)

Pensé pour le site de mariage, réutilisable ailleurs.

```tsx
import {
  designSystemClassName,
  designSystemStyle,
  DonutChart,
  FloatingHearts,
} from '@maximemarc/design-system';

<div
  className={designSystemClassName({ dark, scale: 'public' })}
  style={designSystemStyle({ preset: 'amour', dark })}
>
  <FloatingHearts />
  <DonutChart
    title="Réponses"
    data={[
      { label: 'Oui', value: 52 },
      { label: 'Non', value: 12 },
    ]}
  />
</div>;
```

| Élément           | Rôle                                                                                                                                            |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `preset: 'amour'` | rose `#c52c73`, fonds rosés, second accent cœur, rayons de 16 px ; clair et sombre vérifiés en contraste                                        |
| `scale: 'public'` | texte de 16 px dans les champs, boutons de 48 px, cibles de 44 px au moins                                                                      |
| jetons            | `--celebration`, `--celebration-ink`, `--celebration-soft`, `--font-display`, `--chart-1` à `--chart-3`, `--chart-rest`, `--chart-grid`         |
| champs            | `TextField` (libellé, aide, erreur reliés), `ChoiceTile`, `ChipToggleGroup`                                                                     |
| personnes         | `PersonCard`, `GuestPass`                                                                                                                       |
| suivi             | `ActionCard`, `ActivityFeed` (`aria-live` en direct)                                                                                            |
| graphiques        | `ColumnChart` (bâtons), `DonutChart` (camembert) : animés à l'entrée, figés si le mouvement est réduit, données lisibles au lecteur d'écran     |
| mise en page      | `Sidebar` redimensionnable (souris, doigt, clavier) avec `SidebarAction`, `SidebarNav`, `SidebarToggle`, `SidebarExpanded` ; `PermissionMatrix` |
| décor             | `FloatingHearts` (se fond dans le fond, clair comme sombre)                                                                                     |

Les couleurs de séries suivent un ordre fixe (rose, violet, ambre), validé pour
les daltonismes ; au-delà de trois parts, regroupez en « Autres » avec `--chart-rest`.
`Timeline` accepte `status: 'past' | 'live' | 'next'` pour un programme du jour J.

`--muted` passe de `#6e756d` à `#626a62` : l'ancien gris tombait à 4,4:1 sur
`--muted-surface`, sous le seuil AA.

## Raffinements du parcours public (2.2.0)

Rétrocompatibles : aucune API n'est retirée ni renommée, et chaque nouvelle option
garde par défaut le rendu d'avant. Ces changements de rendu valent en revanche
pour toutes les applications :

- les corrections de contraste : `--border-control`, contour de
  `.button-secondary` en sombre, surtitre et sous-titre de `GuestPass` en pleine
  opacité, surtitre passé de 11 à 12 px ;
- la mise en page de `ChoiceTile` (détaillée plus bas) ;
- `overflow-wrap: anywhere` sur les noms et titres de `PersonCard`, `GuestPass`,
  `ActionCard` et `ActivityFeed` : un mot très long se coupe au lieu d'être rogné ;
- les titres des questions d'`Accordion` portent la classe
  `.lab-accordion-heading` et héritent de la police du texte (`font: inherit`),
  quel que soit leur niveau.

Nouveautés :

- **`--border-control`** : nouveau jeton, contour des contrôles dont il est le seul
  indice (`TextField`, `ChoiceTile`, `ChipToggleGroup`, `Checkbox`, `RadioGroup`),
  3:1 au moins en clair et en sombre ; il borde aussi `.button-secondary` en sombre.
- **`.display-heading`** : titre d'apparat en police d'affichage (`--font-display`),
  qui l'emporte sur la règle des `h1`-`h3` ; taille et graisse restent à
  l'application, aucun gras ni italique synthétisé. Pour un « & » en vrai
  italique, charger la face italique (par exemple `@fontsource/cormorant-garamond/500-italic.css`) :

  ```tsx
  <h1 className="display-heading">
    Mathilde <em>&amp;</em> Maxime
  </h1>
  ```

  De même, un titre d'apparat en gras (`font-semibold`) demande la face 600
  (`@fontsource/cormorant-garamond/600.css`) : sans elle, faute de gras
  synthétisé, il reste dans la graisse chargée la plus proche.

- **`ChoiceTile`** : contenu centré, marges internes autour de l'icône ; les tuiles
  se partagent la ligne à parts égales tant que chaque libellé tient sur une
  ligne, et passent l'une sous l'autre, en pleine largeur, sinon
  (`.person-card-actions` passe à la ligne).
- **`ChoiceTileGroup`** : question à réponse unique en tuiles, exposée en groupe
  radio nommé (`role="radiogroup"`, `role="radio"`, `aria-checked`) ; une seule
  tuile dans l'ordre de tabulation, flèches pour changer de réponse. `value: null`
  ne présélectionne rien ; `error` affiche un message relié au groupe et à
  chaque tuile, lu dès que le focus arrive sur l'une d'elles.

  ```tsx
  <h2 id="question">Serez-vous des nôtres ?</h2>
  <ChoiceTileGroup
    labelledBy="question"
    required
    options={[
      { value: 'yes', label: 'Je viens', icon: Heart },
      { value: 'no', label: 'Je ne viens pas', icon: X },
    ]}
    value={response}
    onChange={setResponse}
    error={missing ? 'Choisissez une réponse.' : undefined}
  />
  ```

- **`Accordion`** : `headingLevel` (2 à 6, `4` par défaut) règle le niveau des
  titres des questions, pour suivre le titre de la section (`headingLevel={3}`
  sous un `h2`) ; chaque panneau `role="region"` est nommé par sa question
  (`aria-labelledby`).
- **`FloatingHearts`** : `clearColumn` (largeur CSS) laisse libre une colonne
  centrale ; tous les cœurs restent dans les marges, rétrécis si elles sont
  étroites, absents si elles sont nulles. Sans l'option, rendu inchangé.
  `<FloatingHearts clearColumn="min(42rem, 100% - 2rem)" />` suit une colonne de
  texte de 42rem centrée avec 1rem de marge de chaque côté. Quand la marge ne
  fait que 1rem (téléphone), les cœurs n'y mesurent plus que 10 px : `band` les
  pose plutôt dans un bandeau sans texte, l'espace entre deux sections (56 px de
  haut au moins), régulièrement espacés sur toute sa largeur (60 px par cœur
  au moins pour qu'ils ne se touchent pas) et entiers dans sa hauteur ; `seed`
  change le tirage d'un bandeau à l'autre.

  ```tsx
  <section className="relative py-16">
    <div className="absolute inset-x-0 top-0 h-16">
      <FloatingHearts band count={5} seed={1} />
    </div>
    …
  </section>
  ```

Publication : aligner `version` dans `package.json`, fusionner, puis pousser
l'étiquette `vX.Y.Z` sur le commit de fusion. `.github/workflows/paquet.yml`
publie le paquet, `image.yml` l'image de la vitrine. Une version publiée n'est
jamais republiée.

## Accessibilité (2.3.0)

Aucune API retirée ni renommée ; `usePrefersDark()` et `prefersDark()` sont ajoutés,
et le surtitre (`eyebrow`) de `SectionHeading` devient facultatif.
Changements de rendu pour toutes les applications :

- **taille de texte minimale de 11 px** : les textes de 6 à 10 px passent à 11 px,
  et `.button` passe de 11 à 12 px pour rester au-dessus de `.button-small` ;
- **tailles de police en `rem`** (1 rem = 16 px) : le rendu est le même avec le
  réglage par défaut du navigateur, et le texte grandit maintenant quand la
  personne augmente la taille du texte ;
- **texte sur l'accent en `--on-accent`** (`.button-primary`, jour choisi du
  calendrier) : un accent clair reçoit un texte sombre, comme l'a toujours calculé
  `accentContrast()`, au lieu du blanc ;
- **réglages du système respectés par le paquet** : `prefers-reduced-motion`
  ramène `--motion-duration` à 0 et arrête le soulèvement des boutons au survol ;
  `prefers-reduced-transparency` retire les flous (`backdrop-filter`) et épaissit
  le voile des modales. `designSystemStyle()` ne pose plus `--motion-duration`
  en style en ligne quand `motion` vaut `true` (le style en ligne l'emportait
  sur le réglage du système) ; `motion: false` le force toujours à 0 ;
- **`prefers-contrast: more`** renforce `--muted` et les traits (calculés depuis
  `--text` et `--surface`, préréglages compris) ; en **couleurs forcées**,
  l'interrupteur garde un contour et un bouton visibles ;
- **interrupteur** : 36 × 22 px (51 × 31 px en échelle publique), rail éteint en
  `--border-control` (3:1 au moins, clair et sombre ; surcharge possible par
  `--switch-track`) au lieu d'un gris fixe ;
- **champs** : contour en `--border-control`, et au focus un trait de 2 px à
  l'encre d'accent plus un halo, porté par le cadre seul : le champ intérieur ne dessine
  plus de second contour (`.input-wrap`, boîte d'étiquettes, recherche de l'en-tête de la
  vitrine, qui n'avait aucun indicateur) ;
- **encres d'accent** : `accentContrast()` tire `lightInk` et `darkInk` de l'accent
  lui-même (assombri ou éclairci à 40 %) au lieu de couleurs sauge fixes ; un accent rose
  garde une encre et un anneau de focus roses (contraste de 5,5 à 9,7:1) ;
- **apparence** : `color-scheme` suit `.dark` (barres de défilement, listes et
  dates natives) ; `usePrefersDark()` suit l'apparence du système, à prendre
  comme valeur par défaut, le choix de la personne restant une surcharge
  (`const dark = choix ?? usePrefersDark()`). Sans préférence enregistrée, la
  vitrine part de l'apparence du système ;
- **titres en DM Sans** (`--font-title` vaut `--font-text`) et espacement négatif
  des titres réduit de 40 % en conséquence ;
- `.badge-success` lit `--success-bg` et `--success`, et `.button` ne se soulève
  plus au survol.
- **anneau de focus** à l'encre d'accent (`--accent-ink`) au lieu de l'accent brut :
  11,9:1 sur la surface sombre au lieu de 3,2:1 ;
- `Carousel` : un voile sombre sous le texte garde le blanc lisible sur n'importe
  quelle teinte ; `ColorPicker` : la coche des pastilles prend la couleur calculée
  par `accentContrast()` ; libellés de `CustomChart` en rem.

## Mouvement et gestes (2.3.0)

Revue selon les principes des interfaces fluides d'Apple (WWDC, _Designing Fluid Interfaces_) :

- **courbes en jetons** : `--ease-out` (arrivées et réponses, proche d'un ressort amorti
  sans rebond), `--ease-in` (sorties), `--ease-in-out` (déplacements) ;
- **retour à l'appui** : `.button` et `.icon-button` se resserrent à 97 % dès l'enfoncement
  (`:active`), le contrôle segmenté à 95 % ;
- **sorties animées sur le chemin de l'entrée** : `Modal`, `AlertDialog`, `Drawer` (repart
  par la droite), `CommandPalette`, menus déroulants, `HoverCard` et toasts. Échap passe
  par la même sortie. Les menus et cartes naissent de leur déclencheur (`transform-origin`
  selon `side` et `align`). Les toasts ont enfin leur animation dans le paquet (l'image
  clé ne vivait que dans la vitrine) ;
- **mouvement réduit** : fondu court (150 ms à l'entrée, 120 ms à la sortie) au lieu de
  couper net ;
- **`Carousel`** : la piste suit le doigt à l'identique, se reprend en plein mouvement,
  choisit la diapositive d'après la vitesse du geste (projection du défilement d'Apple) et
  résiste aux bords au lieu de boucler ; les boutons précédent et suivant se désactivent
  aux extrémités ;
- **`KanbanBoard`** : glisser-déposer au pointeur (souris, stylet, et au doigt par la
  poignée) au lieu du glisser-déposer HTML5 ; la carte suit le pointeur depuis l'endroit
  saisi et glisse jusqu'à sa nouvelle colonne. Les boutons flèches restent l'alternative
  au clavier ;
- **espacement des lettres en `em`**, proportionnel à la taille du texte.
- **menu contextuel** : sortie animée lui aussi, et origine du côté où il s'ouvre ;
- **`switchTheme(update)`** (nouvel export) : bascule clair/sombre en fondu enchaîné de toute
  la page (View Transitions), au lieu d'un passage brutal ; changement direct si le
  navigateur ne les a pas ;
- **barre latérale** (`Sidebar`) : la poignée se saisit sans saut, un geste vif replie ou
  déplie d'après l'élan, et la largeur glisse vers sa valeur hors geste ;
- **vitrine** : le fond saisonnier ne dérive plus en boucle sous la page, et la page des
  effets a un bouton Pause (`ComponentLab` prend `pausable`).

## Finitions de mouvement (2.3.0)

Revue selon la grille de design engineering d'Emil Kowalski :

- **courbes** : sorties en `--ease-out` (le jeton `--ease-in` est retiré : il démarre
  lentement), `--ease-in-out` plus franc, `--ease-drawer` (courbe iOS) pour `Drawer` ;
- **`CommandPalette`** : ouverte au clavier, ni animée ni retardée à la fermeture
  (`useDialog(ref, open, false)`) ;
- **toasts, menus, `HoverCard`** : transitions avec `@starting-style` au lieu d'images clés,
  donc interruptibles ; les toasts se ferment d'un coup de doigt (vitesse > 0,11 px/ms ou
  80 px) dans le sens du geste, et leur minuteur s'arrête quand l'onglet est caché ;
- **`Drawer`** : glisser vers la droite pour fermer (élan ou un tiers de la largeur),
  résistance vers la gauche ;
- **`Tooltip`** : 500 ms avant la première bulle, puis bulles voisines immédiates et sans
  animation ; immédiate au clavier ;
- **`AnimatedTabs` et `ProgressBar`** : indicateur et remplissage découpés par `clip-path`
  au lieu d'une largeur animée ; changement d'onglet au clavier sans animation ;
- **détails** : plus de `transition: all`, point radio qui part de `scale(0.5)` et non de
  zéro, effets de survol qui bougent neutralisés sur écran tactile, carrousel à 300 ms en
  `ease-in-out` et protégé contre un second doigt, carte Kanban sans animation d'apparition
  au dépôt, barre latérale sans animation au clavier.
- **revue des animations restantes** : plus d'apparition rejouée à chaque frappe ou changement
  d'onglet (cartes du labo, panneaux d'onglets, étiquettes, liste du combobox, favori),
  succès ramenés sous 300 ms, frise chronologique en cascade (50/90/120/140 ms), poignée de
  la barre latérale en `scaleY`, et mouvement réduit dans `primitives.css`, `lab.css` et
  `workflow.css` : fondus, et indicateurs de chargement qui pulsent en opacité au lieu de
  rebondir.

## Migration depuis `@maximemarc/forma` (2.0.0)

Le design system s'appelait **forma.** jusqu'à la 1.4.1 (dépôt `Design-System-react`,
image `design-system-react`). La 2.0.0 ne change que les noms :

| 1.x (forma)                       | 2.0.0                                           |
| --------------------------------- | ----------------------------------------------- |
| `@maximemarc/forma`               | `@maximemarc/design-system`                     |
| `@maximemarc/forma/forma.css`     | `@maximemarc/design-system/design-system.css`   |
| `formaStyle`, `FormaStyleOptions` | `designSystemStyle`, `DesignSystemStyleOptions` |
| classe racine `.forma`            | `.design-system`                                |
| image `design-system-react`       | `ghcr.io/maximemarc/design-system`              |

La vitrine recopie au démarrage les réglages enregistrés sous `forma-*` vers
`design-system-*` (`src/migrateStorage.ts`).
