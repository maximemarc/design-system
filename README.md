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
(`Accordion`, `Stepper`, `Timeline`, `Tooltip`, `Drawer`, `CommandPalette`…),
choix de fichiers (`FileUpload`), kits **Célébration**, **Finance** et **Jeu** (voir plus bas),
`designSystemStyle()` et `designSystemClassName()`.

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

## Kit Finance (2.4.0)

Repris de l'application Patrimoine (`src/components/ds/`), pour les tableaux de bord
financiers : graphiques en SVG, chiffres clés, contrôles. Props seules, textes français par
défaut (surchargeables), jetons du thème uniquement, utilisables au clavier ; chaque graphique
porte un tableau de ses données pour les lecteurs d'écran. Page « Finance » de la vitrine.

```tsx
import '@maximemarc/design-system/design-system.css';
import { ChartHeader, DeltaBadge, LineChart, PeriodSelector } from '@maximemarc/design-system';

const euros = (v: number) => v.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });

<ChartHeader
  titre={<h2>Patrimoine net</h2>}
  actions={
    <PeriodSelector
      options={[
        { value: '1M', label: '1M', description: '1 mois' },
        { value: '1A', label: '1A', description: '1 an' },
      ]}
      value={periode}
      onChange={setPeriode}
    />
  }
  valeur={euros(47120)}
  variation={<DeltaBadge montant={5920} relative={0.1437} format={euros} />}
  libelleVariation="depuis janvier 2026"
/>;
<LineChart
  titre="Évolution du patrimoine net"
  abscisses={[
    { court: 'nov.', long: 'novembre 2026' },
    { court: 'déc.', long: 'décembre 2026' },
  ]}
  series={[{ cle: 'net', label: 'Patrimoine net', valeurs: [46350, 47120], aire: true }]}
  format={euros}
/>;
```

| Composant                                                                                         | Rôle                                                                                                                                             |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `LineChart`                                                                                       | courbes sur un axe : aire, bande min/max, repère vertical, pointillés (projection), aires empilées (`empile`), sélection d'une abscisse, clavier |
| `StackedColumnChart`                                                                              | colonnes empilées (cinq séries puis « Autres »), infobulle à la souris et au clavier                                                             |
| `Sankey`                                                                                          | flux de gauche à droite, rubans proportionnels, flèches pour parcourir, défile dans son cadre sur petit écran                                    |
| `CalendarHeatmap`                                                                                 | mois en calendrier, intensité par jour, flèches jour/semaine                                                                                     |
| `Sparkline`                                                                                       | mini-courbe d'une ligne de tableau ou d'une carte                                                                                                |
| `BarList`, `ShareBar`                                                                             | liste à barres de répartition (filtrable, liens possibles) ; barre de part seule                                                                 |
| `TargetBar`                                                                                       | réalisé contre un repère (budgets), dépassement écrit en clair                                                                                   |
| `ScoreRing`                                                                                       | anneau de note (6/10)                                                                                                                            |
| `ChartHeader`                                                                                     | en-tête de graphique : titre, commandes, grande valeur, variation, date                                                                          |
| `DeltaBadge`                                                                                      | variation signée + pourcentage, flèche et signe (jamais la couleur seule), `inverse` pour les dettes                                             |
| `KeyFigures`                                                                                      | grille de chiffres clés                                                                                                                          |
| `LegendPills`                                                                                     | légende en pastilles chiffrées                                                                                                                   |
| `GoalCard`, `DifficultyBadge`                                                                     | carte d'objectif (progression, détails) ; pastille de difficulté (icône + mot)                                                                   |
| `DeadlineTimeline`                                                                                | frise d'échéances numérotées                                                                                                                     |
| `DataTable`                                                                                       | tableau triable, groupes avec résumé, ligne de total ; cartes sous 520 px                                                                        |
| `FilterMenu`                                                                                      | filtre en pastille (« + Type ») à cases à cocher                                                                                                 |
| `SegmentedControl`, `PeriodSelector`                                                              | contrôle segmenté (bascule, radio ou onglets) ; préréglage « Période » compact                                                                   |
| `DateRangeNavigator`                                                                              | précédent / suivant autour de la plage, raccourcis, dates libres                                                                                 |
| `TotalTabs`                                                                                       | onglets avec leur total (« Entrées 3 950 € »)                                                                                                    |
| `NumberField`, `SplitSlider`                                                                      | champ numérique à unité, − / +, aide ⓘ ; curseur de répartition entre deux postes                                                                |
| `IconPicker`                                                                                      | choix d'une icône (boutons radio)                                                                                                                |
| `ActionToastViewport`, `useActionToasts`                                                          | notifications avec action (« Annuler »), au gabarit de `ToastViewport`                                                                           |
| `exportSvg`, `exportPng`, `backgroundOf`                                                          | export d'un graphique SVG (fond du thème compris)                                                                                                |
| `lireNombre`, `couleursEmpilees`, `segmentTabId`, `segmentPanelId`, `libellesDifficulteParDefaut` | aides : lecture d'un nombre saisi en français, ordre des couleurs, ids d'onglets, libellés par défaut                                            |

**Jetons.** `--chart-4` (bleu, `#1f7fc4` clair / `#3d97d9` sombre) et `--chart-5` (vert d'eau,
`#0f9a7a` / `#1fae8a`) rejoignent `tokens.css`. Palette `--chart-1..5` validée avec le script du
skill dataviz : paires voisines, toutes les vérifications passent en clair (sur `#ffffff`) et en
sombre (sur `#1d2420`) ; seul avertissement, l'ambre `--chart-3` à 2,2:1 sur blanc, compensé par les
légendes et les tableaux. En revanche, comparées **deux à deux**, certaines paires non voisines se
confondent (vert d'eau et rose en deutéranopie) : réservez `--chart-4` et `--chart-5` aux séries
**ordonnées** (colonnes ou aires empilées, toujours légendées), pas à des courbes libres ; une courbe
s'arrête à trois séries.

**`DeltaBadge`** : l'encre est tirée de 20 % vers `--text` ; `--success` seul tombait à 4,0:1 sur sa
pastille teintée posée sur `--muted-surface` (clair). Mesuré sur `--surface`, `--bg` et
`--muted-surface` : vert 4,9:1 et rouge 5,9:1 au moins en clair, 5,9:1 au moins en sombre.

**`.sr-only`** est maintenant défini par le paquet (`core.css`) : les tableaux masqués des graphiques
du kit Célébration et du kit Finance s'affichaient dans une application sans Tailwind.

### Migration depuis Patrimoine (`src/components/ds/`)

- Imports : `@/components/ds/<Nom>` devient `@maximemarc/design-system` ; les feuilles par
  composant disparaissent (tout est dans `design-system.css`), de même que les jetons `--chart-4` et
  `--chart-5` posés par `stackedColumnChart.css`. Le paquet n'a pas de `'use client'` : n'importez ces
  composants que depuis des composants client.
- Toutes les API sont identiques (noms d'export, props, classes CSS), **sauf le contrôle segmenté**,
  fusionné en un seul `SegmentedControl` :

| Lot 1 (`PeriodSelector.tsx`)                | 2.4.0                                     |
| ------------------------------------------- | ----------------------------------------- |
| `libelle`                                   | `label`                                   |
| `valeur`                                    | `value`                                   |
| `onChange`                                  | `onChange` (inchangé)                     |
| `options: { valeur, label, description? }`  | `options: { value, label, description? }` |
| `className`                                 | `className` (inchangé)                    |
| boutons `aria-pressed` dans un `role=group` | `variant="toggle"` (défaut)               |
| rendu compact (32 px)                       | `size="small"`                            |

| Lot 3 (`SegmentedControl.tsx`)                                                       | 2.4.0                                                   |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| `label`, `options: { value, label }`, `value`, `onChange`, `idBase`, `block`, `size` | inchangés                                               |
| `variant` absent (radio par défaut)                                                  | `variant="radio"` à écrire (le défaut devient `toggle`) |
| `variant="tabs"`                                                                     | inchangé                                                |
| `segmentTabId`, `segmentPanelId`                                                     | inchangés (acceptent aussi un nombre)                   |

- `PeriodSelector` reste le préréglage : nouvelle API ci-dessus, `label` vaut « Période » et `size`
  `small` par défaut.
- `DateRangeNavigator` : ses `raccourcis` prennent le nouveau `SegmentedOption`, donc `value` au
  lieu de `valeur` (`{ value: '1M', label: '1M', description: '1 mois' }`). Ses autres props ne
  changent pas.
- Classe CSS : `.segmented-control` et `.segmented-control-option` (celles du lot 1) ; `.ds-segmented`
  du lot 3 disparaît.

**Doublons connus**, laissés en place : `BarList` et `ShareBar` recoupent `ProgressBar` (barre de
progression du labo) ; `TargetBar` aussi ; `ActionToastViewport`/`useActionToasts` étendent
`ToastViewport`/`useToasts` d'une action ; `TextField` (Célébration) et `NumberField` partagent la
classe `.text-field` ; la classe `.segmented` du cœur (sans composant) fait le même travail que
`SegmentedControl` ; `DeadlineTimeline` recoupe `Timeline`. La vitrine avait sa propre classe
`.data-table` (démonstration de tableau), renommée `.showcase-data-table` pour laisser la place au
`DataTable` du kit.

## Correctif de focus des tuiles (2.4.1)

- `Tile` et `ServiceRow` ne s'entourent plus au focus de n'importe quel élément
  intérieur : le contour n'apparaît que lorsque leur lien couvrant (`.tile-link`)
  a le focus. Un champ ou un bouton placé dans une tuile garde son propre
  indicateur, sans second contour autour de la tuile.

## Tendance des `StatTile` (2.5.0)

`StatTile` sait afficher une tendance, pour remplacer le composant local `Indicateur` de
Patrimoine. Les props existantes ne changent pas ; les nouvelles sont facultatives et ne
s'affichent qu'à l'état `ok` (chargement, hors ligne et accès restreint restent inchangés).
Section « Tendance » de la page Tableau de bord de la vitrine.

```tsx
import { DeltaBadge, StatTile } from '@maximemarc/design-system';

<StatTile
  label="Dettes"
  icon={Landmark}
  value={euros(18450)}
  courbe={[16200, 16900, 17100, null, 17800, 18100, 18450]}
  libelleCourbe="Sur 7 mois : de 16 200 € à 18 450 €"
  inverse
  variation={<DeltaBadge montant={350} relative={0.019} format={euros} inverse />}
  libelleVariation="depuis novembre"
  note="Mois de septembre non relevé"
  span={4}
/>;
```

| Prop               | Type                 | Rôle                                                                                              |
| ------------------ | -------------------- | ------------------------------------------------------------------------------------------------- |
| `courbe`           | `(number \| null)[]` | série de la `Sparkline` à droite de la valeur ; `null` coupe la courbe, moins de 2 valeurs : rien |
| `libelleCourbe`    | `string`             | nom accessible de la courbe (début, fin) ; absent, la courbe est décorative                       |
| `inverse`          | `boolean`            | une hausse est mauvaise (dettes, dépenses) : la courbe prend la teinte opposée                    |
| `variation`        | `ReactNode`          | pastille de variation, en pratique un `DeltaBadge` (lui passer le même `inverse`)                 |
| `libelleVariation` | `string`             | ce à quoi la variation se compare (« depuis novembre »)                                           |
| `note`             | `ReactNode`          | note libre sous la variation                                                                      |

- La teinte de la courbe (hausse, baisse, neutre) vient de `sensDe(courbe)`, exporté : dernière
  valeur connue contre la première, trous ignorés. Elle ne porte jamais seule l'information :
  la variation reste écrite (signe, flèche et pourcentage du `DeltaBadge`).
- `inverse` ne s'applique qu'à la courbe : `variation` est un nœud libre, c'est au `DeltaBadge`
  de recevoir son propre `inverse`.
- Jetons seulement (`--muted` pour le libellé et la note, `--success`/`--danger` via `Sparkline`
  et `DeltaBadge`), donc clair et sombre sans règle dédiée. Si la tuile est trop étroite pour la
  valeur et la courbe, la courbe passe sous la valeur.
- Classes ajoutées : `.stat-tile-figure`, `.stat-tile-sparkline`, `.stat-tile-delta`,
  `.stat-tile-delta-label`, `.stat-tile-note`. Le paragraphe `.stat-tile-caption` n'est plus
  rendu quand la légende est vide.

### Migration depuis `Indicateur` (Patrimoine)

`<Indicateur label icon valeur … />` devient `<StatTile label icon value … />` : seule `valeur`
change de nom (`value`), les autres props (`courbe`, `libelleCourbe`, `inverse`, `variation`,
`libelleVariation`, `note`, `span`) sont reprises telles quelles, et `sensDe` s'importe du paquet.
L'icône passe par `AppIcon` (pastille du kit tableau de bord) au lieu de la pastille locale
`.indicateur-icone`, et la valeur suit `.stat-tile-value` (1,75rem au lieu de 1,625rem). Les règles
`.indicateur*` de `app.css` peuvent alors disparaître.

## Correctif de centrage d'`AlertDialog` (2.5.1)

- `AlertDialog` s'ouvre de nouveau au centre de l'écran : la préflight de Tailwind
  (`margin: 0`) annulait le centrage natif du `<dialog>` modal, qui se collait en haut
  à gauche. La boîte reprend `margin: auto` et, comme `Modal`, ne dépasse plus la
  hauteur de l'écran (défilement interne au-delà).

## Règles de design (3.0.0)

Version majeure parce que **le rendu change dans toutes les applications**, pas les API : aucun
composant publié n'est retiré ni renommé. Les règles viennent du skill `ux-ui`.

**Ce qui change à l'écran**

- **Espacements** : suite de Fibonacci, en jetons (`--space-1`, `-2`, `-3`, `-5`, `-8`, `-13`, `-21`,
  `-34`, `-55`, `-89`). 8 entre deux petits éléments, 13 entre des groupes, 34 entre les sections.
  `--card-padding` passe de 24 à 21 px (de 20 à 13 px en densité compacte).
- **Texte** : trois tailles, dans la même suite : `--type-body` (13 px), `--type-title` (21 px),
  `--type-display` (34 px). `scale: 'public'` les porte à 16, 26 et 42 px. Les textes de 11 et 12 px
  passent donc à 13 px, et les grandes valeurs de `StatTile` de 28 à 21 px.
- **Accent** : réservé à ce qui est cliquable, sélectionné ou actif. Surtitres, icônes décoratives,
  barres et anneaux de progression, `Stepper`, `Callout` et `Badge tone="accent"` deviennent
  neutres. Le bandeau de `GuestPass` passe de l'accent plein à `--celebration-soft`.
- **Contraste** : `--muted` à 7:1 au moins sur les fonds de page et de carte (`#474f48` en clair, `#bac4bd` en sombre).
- **Ombres** : aucune sur les cartes ; `--elevated-shadow`, très légère, sur ce qui flotte.
- **Sombre** : plus un élément est proche, plus il est clair. Fond `#131714`, cartes `--surface`,
  fenêtres et menus `--surface-overlay` (avec `--muted-surface-overlay` et `--border-overlay`).
- **Icônes** : trait de 1,5 px quelle que soit la taille.
- **Contrôles** : boutons d'environ 46 px de haut (41 avant), interrupteur de 40 × 24 px dont le rond
  s'étire à l'appui. `.button-ghost` devient un lien lisible (`--text`, souligné au survol).
- **Au doigt** (`pointer: coarse`) : boutons de 44 px, 40 px en petite taille ; bouton icône et
  interrupteur gardent leur dessin, leur zone sensible passe à 44 px.
- **Fenêtres** : elles grandissent depuis l'élément qui les ouvre. « Annuler » d'`AlertDialog` est
  un lien discret : une seule action ressort.
- **Police de repli** au gabarit de DM Sans (`DM Sans Repli`) : le texte ne saute plus au
  chargement. Rien à faire côté application.

**Nouveaux composants**

| Élément                                             | Rôle                                                                                                                                |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `Button pending`, `pendingLabel`                    | retour immédiat, nouveaux clics ignorés, focus conservé                                                                             |
| `ActionBar`                                         | une action principale, un repli ; `sticky` la garde en bas sur téléphone                                                            |
| `StepProgress`, `goalProgress()`                    | avancement d'un parcours : part à 15 %, accélère vers la fin (dès quatre étapes), annonce le rang exact                             |
| `SuccessMoment`                                     | dernier écran d'un parcours ; le titre reçoit le focus                                                                              |
| `PasswordField`                                     | création de mot de passe : contour-jauge, mot de passe fort proposé, sans rouge ni confirmation ; `companion` et `sounds` en option |
| `assessPassword()`, `generatePassword()`            | contrôle et tirage, utilisables seuls ; **le serveur doit refaire le contrôle**                                                     |
| `ProgressButton`                                    | bouton qui devient sa barre de progression, puis revient                                                                            |
| `LikeButton`, `MagneticButton`, `ExpandingSearch`   | micro-interactions, sobres en mouvement réduit                                                                                      |
| `SuccessPulse`, `IconSwap`                          | réussite dite par une pulsation ; icône qui se transforme dans un léger flou                                                        |
| `SkeletonReveal`, `DataTable chargement`            | attente à la forme du contenu                                                                                                       |
| `ProgressiveImage`                                  | aperçu flou, AVIF et WebP, tailles adaptées                                                                                         |
| `friendlyError()`                                   | panne technique traduite en phrase utile, avec quoi faire                                                                           |
| `prefetchOn()`, `onIntent` (`TabBar`, `SidebarNav`) | précharge l'écran suivant avant le clic                                                                                             |

```tsx
<form onSubmit={envoyer}>
  <StepProgress steps={['Vous', 'Votre demande']} current={etape} />
  {/* une question par écran */}
  <ActionBar
    sticky
    hint={manque}
    primary={
      <Button type="submit" pending={envoi} pendingLabel="Envoi…">
        Envoyer ma demande
      </Button>
    }
    secondary={<Button variant="ghost">Retour</Button>}
  />
</form>
```

**Choix assumés.** Les actions partent au `click`, pas au `pointerdown` : sinon un défilement au
doigt en déclenche, et on ne peut plus annuler en glissant hors du bouton (WCAG 2.5.2, RGAA 13.11).
Le `pointerdown` sert à répondre et à précharger. `goalProgress()` est réservé aux parcours par
étapes : une quantité mesurée s'affiche telle quelle, avec `ProgressBar`.

**Vitrine** : polices hébergées avec le site (plus d'appel à Google Fonts, retiré de la CSP), pages
chargées à la demande, `PasswordStrength` remplacé par `PasswordField`, gabarits d'accueil (vingt
écrans), de contact et de tarifs réécrits, faux clients et chiffres invérifiables retirés.

## Petits téléphones (3.0.1)

Le texte passé à 13 px en 3.0.0 faisait déborder certains composants sous 360 px. Aucune API ne change :

- `ChartHeader` et `SegmentedControl` : le sélecteur de période se rétrécit et défile dans son cadre ;
  il poussait la page de quelques pixels à 320 px ;
- colonnes de grille en `minmax(0, 1fr)` partout : elles descendent sous la largeur de leur contenu ;
- `TabBar` : libellés à 11 px sous 360 px, seule exception aux trois tailles, pour rester entiers ;
- `DonutChart`, `CalendarHeatmap`, `PersonCard` et `UserChip` suivent la largeur de leur cadre ;
- `GuestPass` : faute de place, le code passe sous les détails au lieu de couper les noms ;
- `Button` : sous 360 px, un long libellé passe sur deux lignes ;

Vitrine : le panneau « À votre image » débordait de 45 px à 320 px et de 6 px à 360 px, sur toutes les pages.

## Bouton icône positionné (3.0.2)

Depuis la 3.0.0, au doigt, un bouton icône (`.icon-button`) placé avec la classe `absolute` de Tailwind
quittait sa place : la règle qui agrandit la zone sensible l'emportait sur l'utilitaire. Elle passe dans
la couche `base`, sous les utilitaires. Aucune API ne change ; les `absolute!` ajoutés pour contourner
le défaut peuvent redevenir `absolute`.

## Kit Jeu (3.1.0)

Né de TypeQuest (apprentissage du clavier), réutilisable pour tout ce qui se pratique et progresse.
Version additive : aucune API retirée ni renommée. Page « Jeu » de la vitrine.

```tsx
import { Keyboard, TypingText } from '@maximemarc/design-system';

<TypingText
  text={texte}
  typed={frappes} // true juste, false faux, une entrée par caractère
  onInsert={caractere => ajouter(caractere)}
  onErase={retirer}
  label="Zone de frappe"
  focusHint="Clique ici, puis tape"
/>
<Keyboard layout="azerty" nextChar={texte[frappes.length] ?? null} />
<Keyboard layout="azerty" heat={{ e: 14, é: 9, ' ': 3 }} />
```

| Élément                  | Rôle                                                                                                                              |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `TypingText`             | texte à recopier ; saisie par un vrai champ, donc accents composés et claviers de téléphone. N'évalue rien : l'application compte |
| `Keyboard`               | AZERTY ou QWERTY ; `nextChar` guide (touche, Maj du côté opposé, doigt nommé), `heat` montre les touches ratées, compte écrit     |
| `keystrokeFor()`         | touche, Maj et doigt pour un caractère, accents composés compris                                                                  |
| `LevelMeter`             | niveau dans un anneau de progression                                                                                              |
| `RewardChip`             | solde (`neutral`) ou gain (`reward`) : icône, valeur, libellé toujours lu                                                         |
| `StarRating`             | étoiles en lecture seule                                                                                                          |
| `AchievementCard`        | succès obtenu ou à débloquer, texte lisible dans les deux cas                                                                     |
| `TierLadder`             | paliers ordonnés (ligues, grades) ; en colonne quand la place manque                                                              |
| `UnlockCard`             | article à débloquer : aperçu, prix, bouton ou « Actif »                                                                           |
| `RaceTrack`, `RankBadge` | couloirs d'une course en direct, puis classement ; rang                                                                           |
| `Countdown`, `CopyCode`  | compte à rebours d'un départ ; code d'invitation à copier                                                                         |
| `SettingRow`             | ligne de réglage : titre, effet, contrôle                                                                                         |

**Langue.** `<LocaleProvider value="en">` traduit les textes que les composants écrivent eux-mêmes :
`Modal`, `Drawer`, `AlertDialog`, `ToastViewport`, `Sidebar`, `TabBar`, `StatTile`, `UserChip`, `Spinner`,
`ScoreRing`, `LineChart`, `PasswordField` et le kit Jeu ; `ColumnChart` et `DonutChart` y prennent leur
format de nombre. `assessPassword(valeur, mots, locale)` et `friendlyError(cause, locale)` la reçoivent
en argument. Sans fournisseur, tout reste en français. Les autres composants ne sont pas encore traduits.

**Préréglages.** `encre`, `menthe`, `papier`, `mousse`, `peche`, `graphite` et `lagon` rejoignent `amour`
dans `designSystemStyle({ preset })`. Neutres tirés d'une seule teinte ; contrastes mesurés en clair et en
sombre : `--muted` à 7:1 sur les trois fonds, encre d'accent et texte des boutons à 4,5:1.

**Aussi.** Jeton `--font-typing` (JetBrains Mono si l'application la charge, sinon la chasse fixe du
système). `SidebarNav` passe l'événement à `onSelect(id, event)` : une application à navigation interne
garde de vrais liens. `UserChip compact` : déconnexion en icône ; un nom long se coupe au lieu d'écraser
l'avatar. `ColumnChart` : au-delà de dix colonnes sur téléphone, un libellé sur deux.

## Fichiers et fenêtres centrées (3.2.0)

Version additive : aucune API retirée ni renommée.

**`FileUpload`** : choix de fichiers par glisser-déposer ou par bouton. Contrôlé : l'application garde
la liste et l'envoie.

```tsx
import { FileUpload } from '@maximemarc/design-system';

const [fichiers, setFichiers] = useState<File[]>([]);

<FileUpload
  label="Fichiers à convertir"
  accept={['png', 'jpeg', 'mp3', 'mp4']}
  files={fichiers}
  onChange={setFichiers}
  maxSize={100 * 1024 * 1024} // octets, par fichier
  multiple
  maxFiles={10}
/>;
```

| Propriété           | Rôle                                                                          |
| ------------------- | ----------------------------------------------------------------------------- |
| `label`             | ce qu'on attend : titre visible et nom du groupe                              |
| `accept`            | formats (`FileFormat`), affichés dans l'ordre donné                           |
| `files`, `onChange` | liste retenue ; `onChange` reçoit la nouvelle liste à chaque ajout ou retrait |
| `maxSize`           | taille maximale d'un fichier, en octets                                       |
| `multiple`          | plusieurs fichiers ; sans lui, un nouveau fichier remplace le précédent       |
| `maxFiles`          | nombre maximal, avec `multiple` ; sans lui, pas de limite                     |

- **Formats** : images `png`, `jpeg`, `webp`, `gif`, `bmp`, `tiff`, `heic` ; audio `mp3`, `wav`, `ogg`, `flac`,
  `aac`, `m4a` ; vidéo `mp4`, `mov`, `webm`, `mkv`, `avi` ; document `pdf`. Le SVG n'y est pas : il peut
  contenir du script.
- **Contrôles** : format, taille, nombre, doublon, puis signature. Seuls les 16 premiers octets sont lus,
  donc une vidéo lourde se vérifie aussi vite qu'une photo. Le serveur doit refaire ces contrôles.
- **Refus** : une phrase par fichier, avec quoi faire, annoncée aux lecteurs d'écran.
- **Clavier** : le bouton ouvre le même sélecteur que la zone de dépôt ; après un retrait, le focus passe
  au fichier suivant, ou revient au bouton. Au doigt, seul le bouton est proposé.
- **Aperçu** des images que le navigateur sait afficher. Avec une CSP, ajouter `blob:` à `img-src` ; sans
  lui, une icône remplace la vignette et le fichier reste retenu.

**`Modal`** s'ouvre au centre avec Tailwind, comme `AlertDialog` depuis la 2.5.1, et défile au-delà de la
hauteur de l'écran. Les règles `.modal { margin: auto }` ajoutées dans les applications peuvent être
retirées (avec `max-height` et `overflow-y` si elles y sont).

**`Modal` et `Drawer`** restent ouverts quand on annule un sélecteur de fichiers, ou une fenêtre ouverte
par-dessus : ils prenaient ces annulations pour leur propre Échap.

**Vitrine** : la démonstration de fichiers utilise le composant publié, et sa CSP accepte `blob:` pour les
images ; les vignettes étaient bloquées en ligne.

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
