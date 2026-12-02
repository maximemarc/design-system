import { type ReactNode } from 'react';
import { initials } from './helpers';

/** Une personne d'un foyer : monogramme, nom, rôle, et ses actions (ChoiceTile, badge…). */
export function PersonCard({ name, role, children }: { name: string; role?: string; children?: ReactNode }) {
  return (
    <section className="person-card" aria-label={name}>
      <div className="person-card-head">
        <span className="person-card-monogram" aria-hidden="true">
          {initials(name)}
        </span>
        <div>
          <p className="person-card-name">{name}</p>
          {role && <p className="person-card-role">{role}</p>}
        </div>
      </div>
      {children && <div className="person-card-actions">{children}</div>}
    </section>
  );
}

export type GuestPassDetail = { label: string; value: string };

/** Billet d'invité : bandeau d'accent, perforation, détails et un emplacement de code (QR). */
export function GuestPass({
  kicker = 'Pass invité',
  title,
  subtitle,
  details,
  code,
}: {
  kicker?: string;
  title: string;
  subtitle?: string;
  details: GuestPassDetail[];
  /** Contenu libre à droite, typiquement un QR code. */
  code?: ReactNode;
}) {
  return (
    <article className="guest-pass" aria-label={`${kicker} : ${title}`}>
      <header className="guest-pass-band">
        <span className="guest-pass-kicker">{kicker}</span>
        <span className="guest-pass-title">{title}</span>
        {subtitle && <span className="guest-pass-subtitle">{subtitle}</span>}
      </header>
      <div className="guest-pass-perforation" aria-hidden="true" />
      <div className="guest-pass-body">
        <dl>
          {details.map(detail => (
            <div key={detail.label}>
              <dt>{detail.label}</dt>
              <dd>{detail.value}</dd>
            </div>
          ))}
        </dl>
        {code && <div className="guest-pass-code">{code}</div>}
      </div>
    </article>
  );
}
