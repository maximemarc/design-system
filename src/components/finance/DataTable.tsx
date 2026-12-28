import { Fragment, useState, type ReactNode } from 'react';
import { Skeleton } from '@/components/dashboard/Skeleton';

export type DataTableColumn<T> = {
  cle: string;
  libelle: string;
  rendu: (ligne: T) => ReactNode;
  /** Valeur de tri ; fournie, la colonne est triable (null passe en dernier). */
  valeurTri?: (ligne: T) => string | number | null;
  /** Alignement : nombres à droite. */
  align?: 'start' | 'end';
  /** Colonne qui nomme la ligne (en-tête de ligne ; titre de la carte sur téléphone). */
  principale?: boolean;
  /** Sur téléphone, la valeur s'affiche sans son libellé (actions…). */
  sansEtiquette?: boolean;
};

export type DataTableSort = { cle: string; sens: 'asc' | 'desc' };

export type DataTableGroup = { cle: string; libelle: string };

/**
 * Tableau triable : en-têtes cliquables (aria-sort), lignes regroupables avec un résumé par groupe,
 * ligne de total en tête. Sur téléphone (moins de 520 px), chaque ligne devient une carte où chaque
 * valeur garde son libellé ; les tris restent disponibles en boutons au-dessus.
 */
export function DataTable<T>({
  titre,
  colonnes,
  lignes,
  cleDe,
  triInitial,
  groupes,
  groupeDe,
  resumeGroupe,
  total,
  libelleTotal = 'Total',
  vide,
  chargement = false,
  lignesChargement = 5,
  className,
}: {
  /** Légende du tableau (lue par les lecteurs d'écran). */
  titre: string;
  colonnes: DataTableColumn<T>[];
  lignes: T[];
  cleDe: (ligne: T) => string;
  triInitial?: DataTableSort;
  /** Regroupement, dans l'ordre des groupes ; absent, la liste est à plat. */
  groupes?: DataTableGroup[];
  groupeDe?: (ligne: T) => string;
  /** Cellules de la ligne d'en-tête d'un groupe, par clé de colonne. */
  resumeGroupe?: (groupe: DataTableGroup, lignes: T[]) => Partial<Record<string, ReactNode>>;
  /** Cellules de la ligne de total, par clé de colonne (la colonne principale porte le libellé). */
  total?: Partial<Record<string, ReactNode>>;
  libelleTotal?: ReactNode;
  /** Contenu affiché quand aucune ligne n'est à montrer. */
  vide?: ReactNode;
  /** Premier chargement : lignes fantômes à la forme du tableau, à la place de `vide`. */
  chargement?: boolean;
  lignesChargement?: number;
  className?: string;
}) {
  const enAttente = chargement && !lignes.length;
  const [tri, setTri] = useState<DataTableSort | null>(triInitial ?? null);
  const colonneTri = tri ? colonnes.find(colonne => colonne.cle === tri.cle) : undefined;
  const triees = colonneTri?.valeurTri
    ? [...lignes].sort((a, b) => {
        const va = colonneTri.valeurTri!(a);
        const vb = colonneTri.valeurTri!(b);
        if (va === null || vb === null) return va === vb ? 0 : va === null ? 1 : -1;
        const ordre =
          typeof va === 'number' && typeof vb === 'number'
            ? va - vb
            : String(va).localeCompare(String(vb), 'fr');
        return tri!.sens === 'asc' ? ordre : -ordre;
      })
    : lignes;

  const trier = (colonne: DataTableColumn<T>) => {
    if (tri?.cle === colonne.cle) setTri({ cle: colonne.cle, sens: tri.sens === 'asc' ? 'desc' : 'asc' });
    else {
      // Premier clic : les nombres du plus grand au plus petit, les textes de A à Z.
      const exemple = lignes.map(colonne.valeurTri!).find(valeur => valeur !== null);
      setTri({ cle: colonne.cle, sens: typeof exemple === 'number' ? 'desc' : 'asc' });
    }
  };

  const cellules = (contenu: Partial<Record<string, ReactNode>>, principal: ReactNode, classe: string) => (
    <tr className={classe}>
      {colonnes.map(colonne =>
        colonne.principale ? (
          <th
            key={colonne.cle}
            scope="row"
            className={`data-table-cell is-principale is-${colonne.align ?? 'start'}`}
          >
            {principal}
          </th>
        ) : (
          <td
            key={colonne.cle}
            className={`data-table-cell is-${colonne.align ?? 'start'}${contenu[colonne.cle] === undefined ? ' is-empty' : ''}`}
            data-label={colonne.sansEtiquette ? undefined : colonne.libelle}
          >
            {contenu[colonne.cle]}
          </td>
        ),
      )}
    </tr>
  );

  const rangee = (ligne: T) => (
    <tr key={cleDe(ligne)} className="data-table-row">
      {colonnes.map(colonne =>
        colonne.principale ? (
          <th
            key={colonne.cle}
            scope="row"
            className={`data-table-cell is-principale is-${colonne.align ?? 'start'}`}
          >
            {colonne.rendu(ligne)}
          </th>
        ) : (
          <td
            key={colonne.cle}
            className={`data-table-cell is-${colonne.align ?? 'start'}`}
            data-label={colonne.sansEtiquette ? undefined : colonne.libelle}
          >
            {colonne.rendu(ligne)}
          </td>
        ),
      )}
    </tr>
  );

  const parGroupe =
    groupes && groupeDe
      ? groupes
          .map(groupe => ({ groupe, lignes: triees.filter(ligne => groupeDe(ligne) === groupe.cle) }))
          .filter(item => item.lignes.length)
      : null;

  return (
    <div className={`data-table${className ? ` ${className}` : ''}`} aria-busy={chargement || undefined}>
      <table>
        <caption className="sr-only">{titre}</caption>
        <thead>
          <tr>
            {colonnes.map(colonne => {
              const actif = tri?.cle === colonne.cle;
              return (
                <th
                  key={colonne.cle}
                  scope="col"
                  className={`data-table-head is-${colonne.align ?? 'start'}${colonne.valeurTri ? ' is-sortable' : ''}`}
                  aria-sort={
                    actif
                      ? tri!.sens === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : colonne.valeurTri
                        ? 'none'
                        : undefined
                  }
                >
                  {colonne.valeurTri ? (
                    <button type="button" className="data-table-sort" onClick={() => trier(colonne)}>
                      {colonne.libelle}
                      <span className="data-table-sort-icon" aria-hidden="true">
                        {actif ? (tri!.sens === 'asc' ? '↑' : '↓') : '↕'}
                      </span>
                    </button>
                  ) : (
                    <span className={colonne.sansEtiquette ? 'sr-only' : undefined}>{colonne.libelle}</span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {enAttente &&
            Array.from({ length: lignesChargement }, (_, index) => (
              <tr key={index} className="data-table-row" aria-hidden="true">
                {colonnes.map(colonne => (
                  <td
                    key={colonne.cle}
                    className={`data-table-cell is-${colonne.align ?? 'start'}${colonne.principale ? ' is-principale' : ''}`}
                  >
                    <Skeleton width={colonne.principale ? '70%' : '45%'} height={13} />
                  </td>
                ))}
              </tr>
            ))}
          {total && triees.length > 0 && cellules(total, libelleTotal, 'data-table-total')}
          {parGroupe
            ? parGroupe.map(({ groupe, lignes: duGroupe }) => (
                <Fragment key={groupe.cle}>
                  {cellules(resumeGroupe?.(groupe, duGroupe) ?? {}, groupe.libelle, 'data-table-group')}
                  {duGroupe.map(rangee)}
                </Fragment>
              ))
            : triees.map(rangee)}
        </tbody>
      </table>
      {!triees.length && !enAttente && vide}
    </div>
  );
}
