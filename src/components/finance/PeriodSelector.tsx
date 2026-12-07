import { SegmentedControl, type SegmentedControlProps } from './SegmentedControl';

export type PeriodSelectorProps<T extends string | number> = Omit<
  SegmentedControlProps<T>,
  'label' | 'size'
> & {
  /** Nom du groupe ; « Période » par défaut. */
  label?: string;
  size?: SegmentedControlProps<T>['size'];
};

/**
 * Préréglage du contrôle segmenté pour les graphiques d'évolution : nommé « Période », compact
 * (`size="small"`), en boutons à bascule.
 */
export function PeriodSelector<T extends string | number>({
  label = 'Période',
  size = 'small',
  ...props
}: PeriodSelectorProps<T>) {
  return <SegmentedControl<T> label={label} size={size} {...props} />;
}
