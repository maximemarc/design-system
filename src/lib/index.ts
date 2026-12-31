/**
 * @maximemarc/design-system — point d'entrée du paquet.
 *
 * Usage :
 *   import '@maximemarc/design-system/design-system.css';
 *   import { Button, Badge, designSystemStyle } from '@maximemarc/design-system';
 *   <div className="design-system dark" style={designSystemStyle({ dark: true })}>…</div>
 *
 * Les modules ci-dessous sont ceux de la vitrine, publiés tels quels : la
 * vitrine reste la démonstration vivante de ce que le paquet contient.
 */
import './tokens.css';
import './core.css';

export {
  accentContrast,
  defaultAccent,
  designSystemClassName,
  designSystemStyle,
  themePresets,
  type DesignSystemClassOptions,
  type DesignSystemStyleOptions,
  type ThemePreset,
} from './theme';

export { LocaleProvider, useLocale, type Locale } from './locale';
export { prefersDark, usePrefersDark } from './usePrefersDark';
export { switchTheme } from './themeTransition';

export { Badge, Button, Modal, SectionHeading, SettingRow, Switch, type BadgeTone } from '../components/ui';

export {
  Breadcrumb,
  Checkbox,
  Divider,
  EmptyState,
  Kbd,
  KbdShortcut,
  Notification,
  ProgressBar,
  RadioGroup,
  ScrollArea,
  Spinner,
  type BreadcrumbItem,
  type KbdSize,
  type NotificationTone,
  type ProgressTone,
  type RadioOption,
  type SpinnerSize,
  type SpinnerVariant,
} from '../components/lab/primitives';

export {
  AlertDialog,
  ContextMenu,
  Dropdown,
  HoverCard,
  type AlertTone,
  type MenuGroup,
  type MenuItem,
} from '../components/lab/overlays';

export { useMotionAllowed } from '../components/lab/motion';

export {
  AppIcon,
  BentoGrid,
  Callout,
  FavoriteChip,
  Launcher,
  ServiceList,
  ServiceRow,
  Skeleton,
  StarToggle,
  StatTile,
  StatusMeter,
  TabBar,
  Tile,
  TileHead,
  TileLabel,
  TileLink,
  UserChip,
  isNoteworthy,
  monogram,
  sensDe,
  statusLabels,
  statusTones,
  type AppIconSize,
  type BentoSpan,
  type LauncherItem,
  type ServiceRowProps,
  type ServiceStatus,
  type StatTileState,
  type StatTileTrend,
  type TabBarItem,
  type TileTone,
} from '../components/dashboard';

export { ToastViewport } from '../components/Toast';
export {
  useToasts,
  type Notification as ToastNotification,
  type Notify,
  type ToastPosition,
  type ToastTone,
} from '../components/useToasts';

export {
  Accordion,
  AnimatedTabs,
  Drawer,
  Stepper,
  Timeline,
  Tooltip,
  type AccordionItem,
  type TabItem,
  type TimelineEntry,
} from '../components/lab/disclosure';

export {
  CommandPalette,
  KanbanBoard,
  type Command,
  type KanbanCard,
  type KanbanColumn,
} from '../components/lab/workflow';

export { ActionBar, StepProgress, SuccessMoment, goalProgress } from '../components/flow';

export {
  PasswordField,
  assessPassword,
  generatePassword,
  passwordMinLength,
  type PasswordAssessment,
} from '../components/password';

export { ProgressiveImage } from '../components/media';
export { FileUpload, type FileFormat } from '../components/upload';
export {
  ExpandingSearch,
  IconSwap,
  LikeButton,
  MagneticButton,
  ProgressButton,
  SkeletonReveal,
  SuccessPulse,
} from '../components/micro';
export { friendlyError, type FriendlyError } from './friendlyError';
export { prefetchOn } from './prefetch';

export * from '../components/celebration';

export * from '../components/finance';

export * from '../components/game';
