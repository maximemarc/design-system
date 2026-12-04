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

Polices : DM Sans (texte) et Manrope (titres), à charger par l'application
(par exemple `@fontsource-variable/dm-sans` et `@fontsource-variable/manrope`).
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
