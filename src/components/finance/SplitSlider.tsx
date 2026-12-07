import { useId } from 'react';

export type SplitSliderProps = {
  label: string;
  /** Part du premier poste, de 0 à 100 ; le second prend le reste. */
  value: number;
  onChange: (value: number) => void;
  firstLabel: string;
  secondLabel: string;
  /** Pas du curseur, en points (5 par défaut). */
  step?: number;
};

/**
 * Curseur de répartition entre deux postes (« Bourse 50 % / Autre 50 % ») : un seul réglage, les
 * deux parts toujours affichées et annoncées ensemble aux lecteurs d'écran.
 */
export function SplitSlider({ label, value, onChange, firstLabel, secondLabel, step = 5 }: SplitSliderProps) {
  const id = useId();
  const premier = Math.round(Math.min(100, Math.max(0, value)));
  const second = 100 - premier;
  return (
    <div className="ds-split-slider">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={step}
        value={premier}
        aria-valuetext={`${firstLabel} ${premier} %, ${secondLabel} ${second} %`}
        onChange={event => onChange(Number(event.target.value))}
      />
      <div className="ds-split-slider-legend" aria-hidden="true">
        <span>
          {firstLabel} <strong>{premier} %</strong>
        </span>
        <span>
          {secondLabel} <strong>{second} %</strong>
        </span>
      </div>
    </div>
  );
}
