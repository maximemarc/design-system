export type TimelineMarker = {
  cle: string;
  /** Nom du repère (« Vacances »). */
  label: string;
  /** Date lisible (« juin 2027 »). */
  date: string;
  /** Position sur la frise, de 0 (début) à 1 (fin). */
  position: number;
  /** Détail facultatif lu après la date (« Atteint », « 2 000 € »…). */
  detail?: string;
};

/**
 * Frise des échéances : de « aujourd'hui » à la dernière échéance, un repère numéroté par élément.
 * La frise dessinée est décorative ; la liste ordonnée qui suit porte toute l'information
 * (numéro, nom, date), y compris pour les lecteurs d'écran.
 */
export function DeadlineTimeline({
  titre = 'Frise des échéances',
  debut,
  fin,
  reperes,
}: {
  titre?: string;
  /** Libellé du point de départ (« Aujourd'hui »). */
  debut: string;
  /** Libellé de l'extrémité (« 2028 »). */
  fin: string;
  reperes: TimelineMarker[];
}) {
  const borne = (valeur: number) => Math.max(0, Math.min(1, valeur));
  return (
    <section className="deadline-timeline" aria-label={titre}>
      <div className="deadline-timeline-track" aria-hidden="true">
        <span className="deadline-timeline-line" />
        <span className="deadline-timeline-start" />
        {reperes.map((repere, rang) => (
          <span
            key={repere.cle}
            className="deadline-timeline-dot"
            style={{ left: `${borne(repere.position) * 100}%` }}
            title={`${repere.label} · ${repere.date}`}
          >
            {rang + 1}
          </span>
        ))}
      </div>
      <div className="deadline-timeline-ends" aria-hidden="true">
        <span>{debut}</span>
        <span>{fin}</span>
      </div>
      <ol className="deadline-timeline-list">
        {reperes.map((repere, rang) => (
          <li key={repere.cle}>
            <span className="deadline-timeline-number" aria-hidden="true">
              {rang + 1}
            </span>
            <span className="deadline-timeline-label">{repere.label}</span>
            <span className="deadline-timeline-date">
              {repere.date}
              {repere.detail && ` · ${repere.detail}`}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
