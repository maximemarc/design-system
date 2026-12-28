import '@/components/finance/segmented-control.css';
import '@/components/templates/pricing.css';
import { useState } from 'react';
import { Tag } from 'lucide-react';
import { Button } from '@/components/ui';
import { type Notify } from '@/components/useToasts';
import { ActionBar } from '@/components/flow';
import { RangeSlider } from '@/components/lab/inputs';
import { SegmentedControl } from '@/components/finance/SegmentedControl';

type Mode = 'period' | 'usage' | 'custom';

const money = (value: number) =>
  value.toLocaleString('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  });

const monthly = 29;
const periods = [
  { id: 'month', label: 'Mensuel', months: 1, price: 29 },
  { id: 'quarter', label: 'Trimestriel', months: 3, price: 78 },
  { id: 'year', label: 'Annuel', months: 12, price: 278 },
];

/** Paliers d'usage : le curseur avance par palier, pour couvrir de mille à un million d'envois. */
const volumes = [1_000, 5_000, 10_000, 25_000, 50_000, 100_000, 250_000, 500_000, 1_000_000];
/** Tarif dégressif par tranche, en euros les mille envois. */
const tiers = [
  { upTo: 10_000, rate: 0.9 },
  { upTo: 100_000, rate: 0.6 },
  { upTo: Infinity, rate: 0.35 },
];
function usagePrice(volume: number) {
  let previous = 0;
  let total = 0;
  for (const { upTo, rate } of tiers) {
    if (volume > previous) total += ((Math.min(volume, upTo) - previous) / 1000) * rate;
    previous = upTo;
  }
  return Math.round(total * 100) / 100;
}

const modules = [
  { id: 'crm', label: 'Contacts', detail: 'Fiches, étiquettes, historique', price: 12 },
  { id: 'invoices', label: 'Factures', detail: 'Devis, relances, export comptable', price: 15 },
  { id: 'agenda', label: 'Agenda partagé', detail: 'Rendez-vous et rappels', price: 6 },
  { id: 'reports', label: 'Rapports', detail: 'Tableaux de bord et envoi du lundi', price: 9 },
];

/** Tarifs en trois modèles : par période, à l'usage, ou composés à la carte. */
export function PricingTemplate({ notify }: { notify: Notify }) {
  const [mode, setMode] = useState<Mode>('period');
  const [periodId, setPeriodId] = useState('year');
  const [volumeIndex, setVolumeIndex] = useState(3);
  const [chosen, setChosen] = useState<string[]>(['crm', 'invoices']);

  const period = periods.find(item => item.id === periodId) ?? periods[0];
  const volume = volumes[volumeIndex];
  const custom = modules.filter(item => chosen.includes(item.id));
  const total =
    mode === 'period'
      ? period.price
      : mode === 'usage'
        ? usagePrice(volume)
        : custom.reduce((sum, item) => sum + item.price, 0);
  const detail =
    mode === 'period'
      ? period.months === 1
        ? 'par mois, sans engagement'
        : `tous les ${period.months} mois, soit ${money(Math.round((period.price / period.months) * 100) / 100)} par mois`
      : mode === 'usage'
        ? `par mois pour ${volume.toLocaleString('fr-FR')} envois, soit ${money(Math.round((total / volume) * 100_000) / 100)} les mille`
        : custom.length
          ? `par mois pour ${custom.map(item => item.label.toLocaleLowerCase('fr')).join(', ')}`
          : 'Cochez au moins un module.';

  return (
    <article className="specimen lab-example">
      <div className="specimen-label">
        M <span>Tarifs</span>
        <Tag size={17} />
      </div>
      <div className="advanced-heading">
        <div>
          <h3>Payez ce que vous utilisez.</h3>
          <p>Trois façons de choisir, un total toujours à jour.</p>
        </div>
      </div>
      <form
        className="pricing"
        onSubmit={event => {
          event.preventDefault();
          notify(`Choix retenu : ${money(total)} ${detail}. Démonstration : aucun paiement demandé.`);
        }}
      >
        <SegmentedControl<Mode>
          label="Mode de tarification"
          variant="radio"
          block
          value={mode}
          onChange={setMode}
          options={[
            { value: 'period', label: 'Abonnement' },
            { value: 'usage', label: 'À l’usage' },
            { value: 'custom', label: 'À la carte' },
          ]}
        />
        <div className="pricing-panel">
          {mode === 'period' && (
            <fieldset className="pricing-options">
              <legend>Tous les combien souhaitez-vous payer ?</legend>
              {periods.map(item => {
                const saving = monthly * item.months - item.price;
                return (
                  <label key={item.id} className="pricing-option">
                    <input
                      type="radio"
                      name="pricing-period"
                      checked={item.id === periodId}
                      onChange={() => setPeriodId(item.id)}
                    />
                    <span>
                      {item.label}
                      {saving > 0 && (
                        <small className="pricing-saving">
                          Vous économisez {money(saving)}
                          {item.months < 12 ? ' par trimestre' : ' par an'}
                        </small>
                      )}
                    </span>
                    <span className="pricing-price">{money(item.price)}</span>
                  </label>
                );
              })}
            </fieldset>
          )}
          {mode === 'usage' && (
            <RangeSlider
              label="E-mails envoyés par mois"
              min={0}
              max={volumes.length - 1}
              value={volumeIndex}
              onChange={setVolumeIndex}
              format={index => volumes[index].toLocaleString('fr-FR')}
            />
          )}
          {mode === 'custom' && (
            <fieldset className="pricing-options">
              <legend>De quoi avez-vous besoin ?</legend>
              {modules.map(item => (
                <label key={item.id} className="pricing-option">
                  <input
                    type="checkbox"
                    checked={chosen.includes(item.id)}
                    onChange={event =>
                      setChosen(previous =>
                        event.target.checked ? [...previous, item.id] : previous.filter(id => id !== item.id),
                      )
                    }
                  />
                  <span>
                    {item.label}
                    <small>{item.detail}</small>
                  </span>
                  <span className="pricing-price">{money(item.price)}</span>
                </label>
              ))}
            </fieldset>
          )}
        </div>
        <output className="pricing-total">
          <strong>{money(total)}</strong>
          <span>{detail}</span>
        </output>
        <ActionBar
          sticky
          hint="Prix fictifs, TTC."
          primary={
            <Button type="submit" disabled={mode === 'custom' && !custom.length}>
              Choisir cette formule
            </Button>
          }
        />
      </form>
    </article>
  );
}
