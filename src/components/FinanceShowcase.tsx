import { useId, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Car,
  Download,
  GraduationCap,
  Home,
  Landmark,
  Palmtree,
  PiggyBank,
  ShoppingBasket,
  Wallet,
} from 'lucide-react';
import { Button } from '@/components/ui';
import {
  ActionToastViewport,
  BarList,
  CalendarHeatmap,
  ChartHeader,
  DataTable,
  DateRangeNavigator,
  DeadlineTimeline,
  DeltaBadge,
  DifficultyBadge,
  exportSvg,
  FilterMenu,
  GoalCard,
  IconPicker,
  KeyFigures,
  LegendPills,
  LineChart,
  NumberField,
  PeriodSelector,
  Sankey,
  ScoreRing,
  SegmentedControl,
  segmentPanelId,
  segmentTabId,
  ShareBar,
  Sparkline,
  SplitSlider,
  StackedColumnChart,
  TargetBar,
  TotalTabs,
  useActionToasts,
  type DataTableColumn,
} from '@/components/finance';
import '@/components/finance-showcase.css';

/* Données de démonstration : un foyer fictif, montants en euros. */
const euros = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});
const eurosCompacts = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  notation: 'compact',
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});
const formatEuros = (valeur: number) => euros.format(valeur);
const formatCompact = (valeur: number) => eurosCompacts.format(valeur);
const pourcent = new Intl.NumberFormat('fr-FR', { style: 'percent', maximumFractionDigits: 0 });

const mois = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
];
const moisLongs = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];
const abscisses2026 = mois.map((court, index) => ({ court, long: `${moisLongs[index]} 2026` }));

const patrimoine = [41200, 41850, 41100, 42600, 43400, 43150, 44300, 44900, 44200, 45600, 46350, 47120];
const objectifPatrimoine = [
  41000, 41500, 42000, 42500, 43000, 43500, 44000, 44500, 45000, 45500, 46000, 46500,
];

type Periode = '1M' | '3M' | 'YTD' | '1A' | 'TOUT';
const periodes: { value: Periode; label: string; description: string }[] = [
  { value: '1M', label: '1M', description: '1 mois' },
  { value: '3M', label: '3M', description: '3 mois' },
  { value: 'YTD', label: 'YTD', description: 'depuis le 1er janvier' },
  { value: '1A', label: '1A', description: '1 an' },
  { value: 'TOUT', label: 'TOUT', description: 'tout l’historique' },
];
const pointsParPeriode: Record<Periode, number> = { '1M': 2, '3M': 3, YTD: 12, '1A': 12, TOUT: 12 };

type Raccourci = '1M' | '3M' | '1A' | 'perso';
const raccourcis: { value: Raccourci; label: string; description?: string }[] = [
  { value: '1M', label: '1M', description: '1 mois' },
  { value: '3M', label: '3M', description: '3 mois' },
  { value: '1A', label: '1A', description: '1 an' },
  { value: 'perso', label: 'Personnalisé' },
];

type Ligne = {
  id: string;
  nom: string;
  type: 'Livret' | 'PEA' | 'Assurance-vie' | 'Compte courant';
  etablissement: string;
  valeur: number;
  plusValue: number | null;
  historique: number[];
};
const lignes: Ligne[] = [
  {
    id: 'a',
    nom: 'Livret A',
    type: 'Livret',
    etablissement: 'Banque du Port',
    valeur: 12400,
    plusValue: null,
    historique: [11800, 11900, 12000, 12100, 12200, 12300, 12400],
  },
  {
    id: 'b',
    nom: 'LDDS',
    type: 'Livret',
    etablissement: 'Banque du Port',
    valeur: 6100,
    plusValue: null,
    historique: [6000, 6020, 6040, 6050, 6070, 6080, 6100],
  },
  {
    id: 'c',
    nom: 'PEA – ETF Monde',
    type: 'PEA',
    etablissement: 'Courtier Horizon',
    valeur: 15850,
    plusValue: 2140,
    historique: [13200, 13900, 13500, 14600, 15100, 14800, 15850],
  },
  {
    id: 'd',
    nom: 'Assurance-vie – fonds euros',
    type: 'Assurance-vie',
    etablissement: 'Mutuelle Atlantique',
    valeur: 9320,
    plusValue: 320,
    historique: [9000, 9050, 9100, 9150, 9200, 9260, 9320],
  },
  {
    id: 'e',
    nom: 'Compte joint',
    type: 'Compte courant',
    etablissement: 'Banque du Port',
    valeur: 3450,
    plusValue: null,
    historique: [2900, 3600, 3100, 4200, 3300, 3800, 3450],
  },
];
const totalLignes = lignes.reduce((total, ligne) => total + ligne.valeur, 0);

const depenses = {
  Logement: [880, 880, 880, 880, 880, 880, 880, 880, 880, 880, 905, 905],
  Courses: [410, 385, 432, 398, 455, 420, 470, 512, 401, 428, 437, 498],
  Transports: [140, 128, 165, 150, 120, 210, 260, 245, 150, 142, 138, 155],
  Loisirs: [95, 80, 120, 140, 110, 180, 260, 320, 90, 115, 105, 210],
  Santé: [35, 60, 20, 45, 30, 25, 40, 15, 55, 30, 65, 40],
  Autres: [60, 75, 50, 80, 65, 70, 90, 110, 60, 55, 70, 140],
};

/** Jours de décembre 2026 avec des dépenses plausibles (fixées, pas de hasard au rendu). */
const joursDecembre = Array.from({ length: 31 }, (_, index) => {
  const jour = index + 1;
  const valeur = [
    0, 24, 0, 62, 18, 140, 0, 35, 0, 12, 48, 0, 95, 0, 21, 0, 57, 33, 0, 180, 9, 0, 76, 210, 0, 0, 44, 15, 0,
    38, 120,
  ][index];
  return {
    date: `2026-12-${String(jour).padStart(2, '0')}`,
    valeur,
    detail: valeur ? `${1 + (jour % 3)} opération${jour % 3 ? 's' : ''}` : undefined,
  };
});

const icones = [
  { value: 'maison', label: 'Maison', icon: Home },
  { value: 'voiture', label: 'Voiture', icon: Car },
  { value: 'vacances', label: 'Vacances', icon: Palmtree },
  { value: 'etudes', label: 'Études', icon: GraduationCap },
  { value: 'epargne', label: 'Épargne', icon: PiggyBank },
  { value: 'courses', label: 'Courses', icon: ShoppingBasket },
] as const;
type Icone = (typeof icones)[number]['value'];

/**
 * Page « Finance » de la vitrine : le kit Finance (2.4.0), sur des données fictives d'un foyer.
 * Chaque carte montre un composant ; les graphiques se parcourent au clavier.
 */
export default function FinanceShowcase() {
  const [periode, setPeriode] = useState<Periode>('1A');
  const [vue, setVue] = useState<'classe' | 'compte' | 'ligne'>('classe');
  const [onglet, setOnglet] = useState<'courbe' | 'empile'>('courbe');
  const [raccourci, setRaccourci] = useState<Raccourci>('1M');
  const [decalage, setDecalage] = useState(0);
  const [debut, setDebut] = useState('2026-12-01');
  const [fin, setFin] = useState('2026-12-31');
  const [types, setTypes] = useState<string[]>([]);
  const [etablissements, setEtablissements] = useState<string[]>([]);
  const [jour, setJour] = useState<string | null>(null);
  const [classe, setClasse] = useState<string | null>(null);
  const [moisChoisi, setMoisChoisi] = useState<number | null>(11);
  const [flux, setFlux] = useState<'entrees' | 'sorties' | 'recurrentes'>('sorties');
  const [capital, setCapital] = useState('10 000');
  const [versement, setVersement] = useState('200');
  const [taux, setTaux] = useState('4,5');
  const [repartition, setRepartition] = useState(60);
  const [icone, setIcone] = useState<Icone>('vacances');
  const sankeyRef = useRef<SVGSVGElement>(null);
  const toasts = useActionToasts();
  const idBase = useId().replace(/:/g, '');
  const fluxPanneau = `${idBase}-flux`;

  const visibles = pointsParPeriode[periode];
  const debutCourbe = 12 - visibles;
  const valeurFin = patrimoine[11];
  const valeurDebut = patrimoine[debutCourbe];
  const ecart = valeurFin - valeurDebut;

  const filtrees = lignes.filter(
    ligne =>
      (!types.length || types.includes(ligne.type)) &&
      (!etablissements.length || etablissements.includes(ligne.etablissement)),
  );

  const colonnes: DataTableColumn<Ligne>[] = [
    {
      cle: 'nom',
      libelle: 'Actif',
      principale: true,
      rendu: ligne => ligne.nom,
      valeurTri: ligne => ligne.nom,
    },
    { cle: 'type', libelle: 'Type', rendu: ligne => ligne.type, valeurTri: ligne => ligne.type },
    {
      cle: 'part',
      libelle: 'Répartition',
      rendu: ligne => (
        <span className="finance-share">
          <ShareBar part={ligne.valeur / totalLignes} />
          {pourcent.format(ligne.valeur / totalLignes)}
        </span>
      ),
      valeurTri: ligne => ligne.valeur,
    },
    {
      cle: 'tendance',
      libelle: 'Tendance 6 mois',
      rendu: ligne => {
        const premier = ligne.historique[0];
        const dernier = ligne.historique[ligne.historique.length - 1];
        return (
          <Sparkline
            valeurs={ligne.historique}
            ton={dernier > premier ? 'hausse' : dernier < premier ? 'baisse' : 'neutre'}
            libelle={`${ligne.nom} sur 6 mois : de ${formatEuros(premier)} à ${formatEuros(dernier)}`}
          />
        );
      },
    },
    {
      cle: 'valeur',
      libelle: 'Valeur',
      align: 'end',
      rendu: ligne => formatEuros(ligne.valeur),
      valeurTri: ligne => ligne.valeur,
    },
    {
      cle: 'plusValue',
      libelle: '+/- value',
      align: 'end',
      rendu: ligne =>
        ligne.plusValue === null ? '—' : <DeltaBadge montant={ligne.plusValue} format={formatEuros} />,
      valeurTri: ligne => ligne.plusValue,
    },
  ];

  const repartitions = useMemo(() => {
    if (vue === 'classe')
      return [
        { cle: 'livrets', label: 'Livrets', total: 18500 },
        { cle: 'bourse', label: 'Bourse', total: 15850 },
        { cle: 'assurance', label: 'Assurance-vie', total: 9320 },
        { cle: 'liquidites', label: 'Liquidités', total: 3450 },
      ];
    if (vue === 'compte')
      return [
        { cle: 'port', label: 'Banque du Port', total: 21950 },
        { cle: 'horizon', label: 'Courtier Horizon', total: 15850 },
        { cle: 'atlantique', label: 'Mutuelle Atlantique', total: 9320 },
      ];
    return lignes.map(ligne => ({ cle: ligne.id, label: ligne.nom, total: ligne.valeur }));
  }, [vue]);
  const totalRepartition = repartitions.reduce((total, item) => total + item.total, 0);

  const plage = (() => {
    if (raccourci === 'perso') return `${debut} – ${fin}`;
    const nombreMois = raccourci === '1M' ? 1 : raccourci === '3M' ? 3 : 12;
    const finMois = 11 + decalage * nombreMois;
    const debutMois = finMois - nombreMois + 1;
    const nom = (index: number) => {
      const annee = 2026 + Math.floor(index / 12);
      return `${mois[((index % 12) + 12) % 12]} ${annee}`;
    };
    return nombreMois === 1 ? nom(finMois) : `${nom(debutMois)} – ${nom(finMois)}`;
  })();

  const capitalNombre = Number(capital.replace(/\s/g, '').replace(',', '.')) || 0;
  const versementNombre = Number(versement.replace(/\s/g, '').replace(',', '.')) || 0;
  const tauxNombre = Number(taux.replace(',', '.')) / 100 || 0;
  const annees = Array.from({ length: 11 }, (_, index) => index);
  const versements = annees.map(an => capitalNombre + versementNombre * 12 * an);
  const valeurs = annees.map(an => {
    let total = capitalNombre;
    for (let i = 0; i < an * 12; i += 1) total = total * (1 + tauxNombre / 12) + versementNombre;
    return Math.round(total);
  });
  const interets = valeurs.map((valeur, index) => Math.max(0, valeur - versements[index]));

  return (
    <div className="finance-showcase">
      <p className="finance-intro">
        Kit Finance (2.4.0) : graphiques, chiffres clés et contrôles d’un tableau de bord financier. Données
        fictives. Les graphiques se parcourent au clavier (Tab, puis flèches, Début, Fin).
      </p>

      <div className="finance-grid">
        <section className="finance-card finance-wide" aria-labelledby={`${idBase}-evolution`}>
          <ChartHeader
            titre={<h4 id={`${idBase}-evolution`}>Patrimoine net</h4>}
            actions={<PeriodSelector options={periodes} value={periode} onChange={setPeriode} />}
            date="31 déc. 2026"
            valeur={formatEuros(valeurFin)}
            variation={<DeltaBadge montant={ecart} relative={ecart / valeurDebut} format={formatEuros} />}
            libelleVariation={`depuis ${abscisses2026[debutCourbe].long}`}
          />
          <LineChart
            titre="Évolution du patrimoine net en 2026"
            abscisses={abscisses2026.slice(debutCourbe)}
            series={[
              { cle: 'net', label: 'Patrimoine net', valeurs: patrimoine.slice(debutCourbe), aire: true },
              { cle: 'objectif', label: 'Trajectoire visée', valeurs: objectifPatrimoine.slice(debutCourbe) },
            ]}
            format={formatEuros}
            formatAxe={formatCompact}
            depuisZero={false}
            pointillesDepuis={visibles - 2}
            libellePointilles="Mois en cours"
            selection={moisChoisi === null || moisChoisi < debutCourbe ? null : moisChoisi - debutCourbe}
            onSelect={index => setMoisChoisi(index + debutCourbe)}
            pointsMaxEtroit={6}
          />
        </section>

        <section className="finance-card" aria-labelledby={`${idBase}-repartition`}>
          <div className="finance-card-head">
            <h4 id={`${idBase}-repartition`}>Répartition</h4>
          </div>
          <SegmentedControl
            label="Répartir les actifs"
            options={[
              { value: 'classe', label: 'Par classe' },
              { value: 'compte', label: 'Par compte' },
              { value: 'ligne', label: 'Par ligne' },
            ]}
            value={vue}
            onChange={value => {
              setVue(value);
              setClasse(null);
            }}
            size="small"
            block
          />
          <BarList
            titre="Répartition du patrimoine"
            items={repartitions.map((item, index) => ({
              cle: item.cle,
              label: item.label,
              valeur: formatEuros(item.total),
              part: item.total / totalRepartition,
              partTexte: pourcent.format(item.total / totalRepartition),
              couleur: index < 3 ? `var(--chart-${index + 1})` : 'var(--chart-rest)',
            }))}
            selection={classe}
            onSelect={cle => setClasse(current => (current === cle ? null : cle))}
            libelleAction={item => `Filtrer sur ${item.label}`}
          />
        </section>

        <section className="finance-card" aria-labelledby={`${idBase}-scores`}>
          <h4 id={`${idBase}-scores`}>Diversification</h4>
          <div className="finance-scores">
            <div>
              <ScoreRing note={8} ton="bon" libelle="Diversification géographique : 8 sur 10" />
              <span>Géographique</span>
            </div>
            <div>
              <ScoreRing note={6} ton="moyen" libelle="Diversification sectorielle : 6 sur 10" />
              <span>Sectorielle</span>
            </div>
            <div>
              <ScoreRing note={3} ton="faible" libelle="Frais : 3 sur 10" />
              <span>Frais</span>
            </div>
          </div>
          <KeyFigures
            colonnes={2}
            items={[
              {
                cle: 'revenus',
                label: 'Revenus passifs sur 12 mois',
                valeur: formatEuros(1240),
                principal: true,
              },
              { cle: 'frais', label: 'Frais annuels', valeur: formatEuros(186), note: '0,4 % des encours' },
            ]}
          />
        </section>

        <section className="finance-card finance-wide" aria-labelledby={`${idBase}-actifs`}>
          <div className="finance-card-head">
            <h4 id={`${idBase}-actifs`}>Actifs</h4>
            <div className="finance-filters">
              <FilterMenu
                libelle="Type"
                options={['Livret', 'PEA', 'Assurance-vie', 'Compte courant'].map(valeur => ({
                  valeur,
                  label: valeur,
                }))}
                selection={types}
                onChange={setTypes}
              />
              <FilterMenu
                libelle="Établissement"
                options={['Banque du Port', 'Courtier Horizon', 'Mutuelle Atlantique'].map(valeur => ({
                  valeur,
                  label: valeur,
                }))}
                selection={etablissements}
                onChange={setEtablissements}
              />
            </div>
          </div>
          <DataTable
            titre="Actifs du foyer, groupés par type"
            colonnes={colonnes}
            lignes={filtrees}
            cleDe={ligne => ligne.id}
            triInitial={{ cle: 'valeur', sens: 'desc' }}
            groupes={[
              { cle: 'Livret', libelle: 'Livrets' },
              { cle: 'PEA', libelle: 'PEA' },
              { cle: 'Assurance-vie', libelle: 'Assurance-vie' },
              { cle: 'Compte courant', libelle: 'Comptes courants' },
            ]}
            groupeDe={ligne => ligne.type}
            resumeGroupe={(_, liste) => ({
              valeur: formatEuros(liste.reduce((total, ligne) => total + ligne.valeur, 0)),
            })}
            total={{ valeur: formatEuros(filtrees.reduce((total, ligne) => total + ligne.valeur, 0)) }}
            vide={<p className="finance-muted">Aucun actif ne correspond à ces filtres.</p>}
          />
        </section>

        <section className="finance-card finance-wide" aria-labelledby={`${idBase}-budget`}>
          <h4 id={`${idBase}-budget`}>Budget</h4>
          <DateRangeNavigator<Raccourci>
            plage={plage}
            onPrecedent={() => setDecalage(valeur => valeur - 1)}
            onSuivant={() => setDecalage(valeur => valeur + 1)}
            raccourcis={raccourcis}
            raccourci={raccourci}
            onRaccourci={valeur => {
              setRaccourci(valeur);
              setDecalage(0);
            }}
            perso="perso"
            personnalise={{
              debut,
              fin,
              onChange: (nouveauDebut, nouvelleFin) => {
                setDebut(nouveauDebut);
                setFin(nouvelleFin);
              },
              erreur: fin < debut ? 'La date de fin précède la date de début.' : undefined,
            }}
          />
          <SegmentedControl
            label="Graphique des dépenses"
            variant="tabs"
            idBase={idBase}
            options={[
              { value: 'courbe', label: 'Entrées et sorties' },
              { value: 'empile', label: 'Par catégorie' },
            ]}
            value={onglet}
            onChange={setOnglet}
          />
          <div
            role="tabpanel"
            id={segmentPanelId(idBase, onglet)}
            aria-labelledby={segmentTabId(idBase, onglet)}
            className="finance-panel"
          >
            {onglet === 'courbe' ? (
              <LineChart
                titre="Entrées et sorties mensuelles en 2026"
                abscisses={abscisses2026}
                series={[
                  {
                    cle: 'entrees',
                    label: 'Entrées',
                    valeurs: [2650, 2650, 2700, 2650, 2900, 2650, 2650, 2650, 2650, 2700, 2650, 3950],
                  },
                  {
                    cle: 'sorties',
                    label: 'Sorties',
                    valeurs: [1620, 1608, 1667, 1693, 1660, 1785, 2000, 2082, 1636, 1650, 1720, 1948],
                  },
                ]}
                bande={{
                  serie: 'sorties',
                  min: [1500, 1500, 1500, 1520, 1520, 1550, 1700, 1750, 1500, 1500, 1550, 1700],
                  max: [1800, 1800, 1850, 1850, 1850, 1950, 2150, 2250, 1850, 1850, 1900, 2150],
                  label: 'Fourchette habituelle',
                }}
                marqueur={{ index: 11, label: 'Aujourd’hui' }}
                extras={[
                  {
                    label: 'Épargne',
                    valeurs: [1030, 1042, 1033, 957, 1240, 865, 650, 568, 1014, 1050, 930, 2002],
                  },
                ]}
                format={formatEuros}
                formatAxe={formatCompact}
                pointsMaxEtroit={6}
              />
            ) : (
              <StackedColumnChart
                titre="Dépenses par catégorie en 2026"
                abscisses={abscisses2026}
                series={Object.entries(depenses).map(([label, valeursMois]) => ({
                  cle: label,
                  label,
                  valeurs: valeursMois,
                  reste: label === 'Autres',
                }))}
                format={formatEuros}
                formatAxe={formatCompact}
              />
            )}
          </div>
          <TotalTabs
            libelle="Opérations du mois"
            panneau={fluxPanneau}
            onglets={[
              { valeur: 'entrees', label: 'Entrées', total: formatEuros(3950), detail: '3 opérations' },
              { valeur: 'sorties', label: 'Sorties', total: formatEuros(1948), detail: '42 opérations' },
              {
                valeur: 'recurrentes',
                label: 'Dépenses récurrentes',
                total: formatEuros(1123),
                detail: '7 opérations',
              },
            ]}
            valeur={flux}
            onChange={setFlux}
          />
          <div role="tabpanel" id={fluxPanneau} aria-labelledby={`${fluxPanneau}-onglet-${flux}`}>
            <TargetBar
              titre="Budgets du mois"
              iconeDepasse={<AlertTriangle size={14} />}
              items={[
                {
                  cle: 'courses',
                  label: 'Courses',
                  valeur: 498,
                  cible: 450,
                  texte: '498 € sur 450 €',
                  message: 'Dépassé de 48 €',
                  etat: 'depasse',
                  icone: <ShoppingBasket size={16} />,
                },
                {
                  cle: 'loisirs',
                  label: 'Loisirs',
                  valeur: 210,
                  cible: 220,
                  texte: '210 € sur 220 €',
                  message: 'Reste 10 €',
                  etat: 'proche',
                  icone: <Palmtree size={16} />,
                },
                {
                  cle: 'transports',
                  label: 'Transports',
                  valeur: 155,
                  cible: 250,
                  texte: '155 € sur 250 €',
                  etat: 'ok',
                  icone: <Car size={16} />,
                },
              ]}
            />
          </div>
        </section>

        <section className="finance-card" aria-labelledby={`${idBase}-calendrier`}>
          <h4 id={`${idBase}-calendrier`}>Dépenses de décembre</h4>
          <CalendarHeatmap
            titre="Dépenses de décembre 2026"
            jours={joursDecembre}
            format={formatEuros}
            selection={jour}
            onSelect={date => setJour(current => (current === date ? null : date))}
          />
        </section>

        <section className="finance-card" aria-labelledby={`${idBase}-objectif`}>
          <h4 id={`${idBase}-objectif`} className="sr-only">
            Objectif
          </h4>
          <GoalCard
            titre="Vacances au Portugal"
            niveauTitre={4}
            sousTitre="Dans 7 mois · juin 2027"
            pastille={
              <DifficultyBadge niveau="bonne-voie" explication="Au rythme actuel, atteint en mai 2027." />
            }
            actuel={formatEuros(2150)}
            cible={formatEuros(3500)}
            progression={2150 / 3500}
            details={[
              { label: 'Reste à épargner', valeur: formatEuros(1350) },
              { label: 'Par mois', valeur: formatEuros(193) },
            ]}
          />
          <DeadlineTimeline
            debut="Aujourd’hui"
            fin="2028"
            reperes={[
              {
                cle: 'fonds',
                label: 'Épargne de précaution',
                date: 'mars 2027',
                position: 0.2,
                detail: 'Atteint',
              },
              { cle: 'vacances', label: 'Vacances', date: 'juin 2027', position: 0.4 },
              {
                cle: 'voiture',
                label: 'Voiture',
                date: 'avril 2028',
                position: 0.95,
                detail: formatEuros(12000),
              },
            ]}
          />
          <div className="finance-badges">
            <DifficultyBadge niveau="atteint" />
            <DifficultyBadge niveau="atteignable" />
            <DifficultyBadge niveau="difficile" />
          </div>
        </section>

        <section className="finance-card finance-wide" aria-labelledby={`${idBase}-sankey`}>
          <div className="finance-card-head">
            <h4 id={`${idBase}-sankey`}>Flux du budget mensuel</h4>
            <Button
              variant="secondary"
              onClick={() => sankeyRef.current && exportSvg(sankeyRef.current, 'flux-budget.svg')}
            >
              <Download size={16} aria-hidden="true" /> Exporter le graphique
            </Button>
          </div>
          <Sankey
            title="Flux du budget mensuel"
            svgRef={sankeyRef}
            formatValue={formatEuros}
            total={2500}
            nodes={[
              { id: 'salaire', label: 'Salaire', color: 'var(--chart-1)' },
              { id: 'budget', label: 'Budget', color: 'var(--chart-rest)' },
              { id: 'invest', label: 'Investissements', color: 'var(--chart-2)' },
              { id: 'logement', label: 'Logement', color: 'var(--chart-3)' },
              { id: 'quotidien', label: 'Vie quotidienne', color: 'var(--chart-4)' },
              { id: 'dispo', label: 'Disponible', color: 'var(--chart-5)' },
              { id: 'actions', label: 'Actions', color: 'var(--chart-2)' },
              { id: 'av', label: 'Assurance-vie', color: 'var(--chart-2)' },
              { id: 'loyer', label: 'Loyer', color: 'var(--chart-3)' },
              { id: 'charges', label: 'Charges', color: 'var(--chart-3)' },
              { id: 'courses', label: 'Courses', color: 'var(--chart-4)' },
              { id: 'resto', label: 'Restaurants', color: 'var(--chart-4)' },
            ]}
            links={[
              { source: 'salaire', target: 'budget', value: 2500 },
              { source: 'budget', target: 'invest', value: 400 },
              { source: 'budget', target: 'logement', value: 780 },
              { source: 'budget', target: 'quotidien', value: 310 },
              { source: 'budget', target: 'dispo', value: 1010 },
              { source: 'invest', target: 'actions', value: 250 },
              { source: 'invest', target: 'av', value: 150 },
              { source: 'logement', target: 'loyer', value: 690 },
              { source: 'logement', target: 'charges', value: 90 },
              { source: 'quotidien', target: 'courses', value: 230 },
              { source: 'quotidien', target: 'resto', value: 80 },
            ]}
          />
        </section>

        <section className="finance-card finance-wide" aria-labelledby={`${idBase}-simulateur`}>
          <h4 id={`${idBase}-simulateur`}>Intérêts composés</h4>
          <div className="finance-form">
            <NumberField
              label="Capital initial"
              unit="€"
              step={500}
              min={0}
              value={capital}
              onChange={setCapital}
            />
            <NumberField
              label="Épargne mensuelle"
              unit="€"
              step={50}
              min={0}
              value={versement}
              onChange={setVersement}
              hint="Versée chaque fin de mois"
            />
            <NumberField
              label="Taux annuel"
              unit="%"
              step={0.5}
              decimals={1}
              min={0}
              max={20}
              value={taux}
              onChange={setTaux}
              info="Rendement annuel moyen supposé, avant impôts ; capitalisation mensuelle."
              error={tauxNombre > 0.15 ? 'Un taux au-delà de 15 % par an n’est pas réaliste.' : undefined}
            />
            <SplitSlider
              label="Répartition des versements"
              value={repartition}
              onChange={setRepartition}
              firstLabel="Bourse"
              secondLabel="Fonds euros"
            />
          </div>
          <LegendPills
            items={[
              { label: 'Versements', valeur: formatEuros(versements[10]), couleur: 'var(--chart-1)' },
              { label: 'Intérêts', valeur: formatEuros(interets[10]), couleur: 'var(--chart-2)' },
            ]}
          />
          <LineChart
            titre="Capital sur 10 ans : versements et intérêts"
            abscisses={annees.map(an => ({
              court: an === 0 ? 'Auj.' : `${an} a`,
              long: an === 0 ? 'aujourd’hui' : `dans ${an} an${an > 1 ? 's' : ''}`,
            }))}
            series={[
              { cle: 'versements', label: 'Versements', valeurs: versements },
              { cle: 'interets', label: 'Intérêts', valeurs: interets },
            ]}
            empile
            libelleTotal="Capital"
            afficherLegende={false}
            format={formatEuros}
            formatAxe={formatCompact}
          />
          <p className="finance-muted">
            Illustration, pas une prévision : les rendements passés ne préjugent pas des rendements futurs.
          </p>
        </section>

        <section className="finance-card" aria-labelledby={`${idBase}-categorie`}>
          <h4 id={`${idBase}-categorie`}>Nouvelle catégorie</h4>
          <IconPicker options={[...icones]} value={icone} onChange={setIcone} />
          <div className="finance-actions">
            <Button
              variant="secondary"
              onClick={() =>
                toasts.notify('Catégorie « Vacances » supprimée.', 'info', {
                  label: 'Annuler',
                  onAction: () => toasts.notify('Suppression annulée.', 'success'),
                })
              }
            >
              <Wallet size={16} aria-hidden="true" /> Supprimer (avec annulation)
            </Button>
            <Button
              variant="secondary"
              onClick={() => toasts.notify('Le fichier importé ne contient aucune opération.', 'error')}
            >
              <Landmark size={16} aria-hidden="true" /> Simuler une erreur
            </Button>
          </div>
        </section>
      </div>
      <ActionToastViewport notifications={toasts.notifications} dismiss={toasts.dismiss} />
    </div>
  );
}
