import { useId, useRef, useState, type KeyboardEvent } from 'react';

export type CalendarHeatmapDay = {
  /** Date AAAA-MM-JJ. */
  date: string;
  valeur: number;
  /** Précision ajoutée au nom du jour (« 2 opérations »). */
  detail?: string;
};

export type CalendarHeatmapProps = {
  /** Nom du calendrier, lu par les lecteurs d'écran (« Dépenses de décembre 2026 »). */
  titre: string;
  /** Les jours d'un mois, dans l'ordre. */
  jours: CalendarHeatmapDay[];
  /** Valeur complète (« 70 € »). */
  format?: (valeur: number) => string;
  /** Jour choisi (clic ou Entrée), à surligner. */
  selection?: string | null;
  onSelect?: (date: string) => void;
  /** Noms des jours, du lundi au dimanche. */
  joursSemaine?: { court: string; long: string }[];
  libelleJour?: string;
  libelleValeur?: string;
  libelleMoins?: string;
  libellePlus?: string;
  libelleRien?: string;
  libelleClavier?: string;
};

const nombre = new Intl.NumberFormat('fr-FR');
const semaineParDefaut = [
  { court: 'L', long: 'lundi' },
  { court: 'M', long: 'mardi' },
  { court: 'M', long: 'mercredi' },
  { court: 'J', long: 'jeudi' },
  { court: 'V', long: 'vendredi' },
  { court: 'S', long: 'samedi' },
  { court: 'D', long: 'dimanche' },
];
const dateLongue = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
/** Quatre niveaux au-dessus de zéro : échelle séquentielle d'une seule teinte, claire → foncée. */
const niveaux = 4;

const versDate = (date: string) => new Date(`${date}T12:00:00`);
/** Rang du jour dans la semaine, lundi = 0. */
const rangSemaine = (date: string) => (versDate(date).getDay() + 6) % 7;

/**
 * Calendrier en carte de chaleur : un carré par jour du mois, plus foncé quand la valeur est forte.
 * L'intensité double toujours un texte (nom accessible, détail affiché au survol ou au focus,
 * tableau masqué) : jamais la couleur seule. Clavier : flèches (jour, semaine), Début, Fin, Entrée.
 */
export function CalendarHeatmap({
  titre,
  jours,
  format = valeur => nombre.format(valeur),
  selection,
  onSelect,
  joursSemaine = semaineParDefaut,
  libelleJour = 'Jour',
  libelleValeur = 'Montant',
  libelleMoins = 'Moins',
  libellePlus = 'Plus',
  libelleRien = 'Rien',
  libelleClavier = 'flèches pour changer de jour, Haut et Bas pour changer de semaine',
}: CalendarHeatmapProps) {
  const [focus, setFocus] = useState(() => Math.max(0, jours.length - 1));
  const [survol, setSurvol] = useState<number | null>(null);
  const boutons = useRef<(HTMLButtonElement | null)[]>([]);
  const titreId = useId();
  const max = Math.max(0, ...jours.map(jour => jour.valeur));
  const niveau = (valeur: number) =>
    valeur <= 0 || !max ? 0 : Math.max(1, Math.ceil((valeur / max) * niveaux));
  const decalage = jours.length ? rangSemaine(jours[0].date) : 0;
  const nomDuJour = (jour: CalendarHeatmapDay) =>
    `${dateLongue.format(versDate(jour.date))} : ${jour.valeur > 0 ? format(jour.valeur) : libelleRien}${
      jour.detail ? `, ${jour.detail}` : ''
    }`;
  const courant = Math.min(focus, jours.length - 1);
  const montre = survol ?? null;

  const aller = (index: number) => {
    const cible = Math.max(0, Math.min(jours.length - 1, index));
    setFocus(cible);
    boutons.current[cible]?.focus();
  };
  const clavier = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const sauts: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 };
    if (event.key in sauts) {
      event.preventDefault();
      aller(index + sauts[event.key]);
    } else if (event.key === 'Home') {
      event.preventDefault();
      aller(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      aller(jours.length - 1);
    }
  };

  if (!jours.length) return null;
  // Bornes de l'échelle, en texte : la légende ne repose pas sur la couleur seule.
  const legende = Array.from({ length: niveaux + 1 }, (_, index) => index);

  return (
    <figure className="calendar-heatmap" aria-labelledby={titreId}>
      <figcaption id={titreId} className="sr-only">
        {titre}
      </figcaption>
      <div className="calendar-heatmap-head" aria-hidden="true">
        {joursSemaine.map((jour, index) => (
          <span key={index}>{jour.court}</span>
        ))}
      </div>
      <div className="calendar-heatmap-grid" role="group" aria-label={`${titre}. ${libelleClavier}.`}>
        {Array.from({ length: decalage }, (_, index) => (
          <span key={`vide-${index}`} className="calendar-heatmap-blank" aria-hidden="true" />
        ))}
        {jours.map((jour, index) => (
          <button
            key={jour.date}
            ref={element => {
              boutons.current[index] = element;
            }}
            type="button"
            className={`calendar-heatmap-cell${selection === jour.date ? ' is-selected' : ''}`}
            data-niveau={niveau(jour.valeur)}
            tabIndex={index === courant ? 0 : -1}
            aria-label={nomDuJour(jour)}
            aria-pressed={onSelect ? selection === jour.date : undefined}
            onKeyDown={event => clavier(event, index)}
            onFocus={() => {
              setFocus(index);
              setSurvol(index);
            }}
            onBlur={() => setSurvol(null)}
            onPointerEnter={() => setSurvol(index)}
            onPointerLeave={() => setSurvol(null)}
            onClick={onSelect ? () => onSelect(jour.date) : undefined}
          >
            <span aria-hidden="true">{Number(jour.date.slice(8, 10))}</span>
          </button>
        ))}
      </div>
      <div className="calendar-heatmap-foot">
        <p className="calendar-heatmap-detail" aria-hidden="true">
          {montre !== null && jours[montre] ? nomDuJour(jours[montre]) : ' '}
        </p>
        <p className="calendar-heatmap-legend" aria-hidden="true">
          <span>{libelleMoins}</span>
          {legende.map(index => (
            <span key={index} className="calendar-heatmap-key" data-niveau={index} />
          ))}
          <span>{libellePlus}</span>
        </p>
      </div>
      <div className="sr-only">
        <table>
          <caption>{titre}</caption>
          <thead>
            <tr>
              <th scope="col">{libelleJour}</th>
              <th scope="col">{libelleValeur}</th>
            </tr>
          </thead>
          <tbody>
            {jours
              .filter(jour => jour.valeur > 0)
              .map(jour => (
                <tr key={jour.date}>
                  <th scope="row">{dateLongue.format(versDate(jour.date))}</th>
                  <td>
                    {format(jour.valeur)}
                    {jour.detail ? `, ${jour.detail}` : ''}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
