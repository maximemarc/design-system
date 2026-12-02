import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { type LucideIcon } from 'lucide-react';

type FieldLabels = {
  label: string;
  /** Aide sous le champ, toujours visible. */
  hint?: string;
  /** Message d'erreur : passe le champ en invalide et remplace l'aide. */
  error?: string;
};

type ControlProps = {
  id: string;
  className: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
};

/** Enveloppe commune : libellé, contrôle, aide ou erreur reliés par aria-describedby. */
function Field({
  label,
  hint,
  error,
  render,
}: FieldLabels & { render: (control: ControlProps) => ReactNode }) {
  const id = useId();
  const noteId = error || hint ? `${id}-note` : undefined;
  return (
    <div className={`text-field ${error ? 'is-invalid' : ''}`}>
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      {render({
        id,
        className: 'text-field-control',
        'aria-invalid': error ? true : undefined,
        'aria-describedby': noteId,
      })}
      {noteId && (
        <p id={noteId} className="text-field-note">
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

export type TextFieldProps = FieldLabels & Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'>;

/** Champ texte d'une ligne avec libellé, aide et erreur. */
export function TextField({ label, hint, error, type = 'text', ...input }: TextFieldProps) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      render={control => <input type={type} {...input} {...control} />}
    />
  );
}

export type TextAreaFieldProps = FieldLabels &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'className'>;

/** Zone de texte de plusieurs lignes avec libellé, aide et erreur. */
export function TextAreaField({ label, hint, error, rows = 4, ...textarea }: TextAreaFieldProps) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      render={control => <textarea rows={rows} {...textarea} {...control} />}
    />
  );
}

/** Grand choix à bascule (« Sera là » / « Ne pourra pas ») : aria-pressed, 48 px de haut. */
export function ChoiceTile({
  pressed,
  onPress,
  icon: Icon,
  children,
}: {
  pressed: boolean;
  onPress: () => void;
  icon?: LucideIcon;
  children: ReactNode;
}) {
  return (
    <button type="button" className="choice-tile" aria-pressed={pressed} onClick={onPress}>
      {Icon && <Icon size={18} aria-hidden="true" />}
      {children}
    </button>
  );
}

export type ChipOption<T extends string> = { value: T; label: string };

/** Groupe de puces à sélection multiple (régimes, centres d'intérêt…). */
export function ChipToggleGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  /** Nom du groupe, lu par les lecteurs d'écran. */
  label: string;
  options: ChipOption<T>[];
  value: T[];
  onChange: (value: T[]) => void;
}) {
  return (
    <div className="chip-toggle-group" role="group" aria-label={label}>
      {options.map(option => {
        const on = value.includes(option.value);
        return (
          <button
            key={option.value}
            type="button"
            className="chip-toggle"
            aria-pressed={on}
            onClick={() =>
              onChange(on ? value.filter(item => item !== option.value) : [...value, option.value])
            }
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
