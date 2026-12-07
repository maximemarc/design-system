import { useId, type ComponentType } from 'react';

export type IconPickerOption<T extends string> = {
  value: T;
  /** Nom accessible de l'icône (« Maison »). */
  label: string;
  icon: ComponentType<{ size?: number; 'aria-hidden'?: boolean | 'true' }>;
};

export type IconPickerProps<T extends string> = {
  label?: string;
  options: IconPickerOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

/**
 * Choix d'une icône dans une petite liste : boutons radio natifs (flèches du clavier, un seul arrêt
 * de tabulation), tuiles de 44 px, nom de chaque icône donné aux lecteurs d'écran et en infobulle.
 */
export function IconPicker<T extends string>({
  label = 'Icône',
  options,
  value,
  onChange,
}: IconPickerProps<T>) {
  const name = useId();
  return (
    <fieldset className="ds-icon-picker">
      <legend className="field-label">{label}</legend>
      <div className="ds-icon-picker-grid">
        {options.map(option => {
          const Icon = option.icon;
          return (
            <label key={option.value} className="ds-icon-picker-option" title={option.label}>
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={option.value === value}
                onChange={() => onChange(option.value)}
                aria-label={option.label}
              />
              <Icon size={20} aria-hidden="true" />
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
