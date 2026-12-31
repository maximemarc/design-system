import { useState } from 'react';
import {
  Coins,
  Crown,
  Flame,
  Gem,
  Medal,
  Rocket,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  Target,
  Trophy,
  Volume2,
} from 'lucide-react';
import { SegmentedControl } from '@/components/finance';
import {
  AchievementCard,
  CopyCode,
  Countdown,
  Keyboard,
  LevelMeter,
  RaceTrack,
  RankBadge,
  RewardChip,
  StarRating,
  TierLadder,
  TypingText,
  UnlockCard,
  type KeyboardLayout,
} from '@/components/game';
import { Button, SettingRow, Switch } from '@/components/ui';
import { designSystemClassName, designSystemStyle, themePresets, type ThemePreset } from '@/lib/theme';
import '@/components/game-showcase.css';

const sample = 'Être prêt, c’est déjà gagner : la forêt s’éveille doucement après une longue nuit d’été.';

const tiers = [
  { id: 'bronze', label: 'Bronze', icon: Shield, detail: '0 XP' },
  { id: 'argent', label: 'Argent', icon: Medal, detail: '250 XP' },
  { id: 'or', label: 'Or', icon: Trophy, detail: '750 XP' },
  { id: 'platine', label: 'Platine', icon: Star, detail: '1 500 XP' },
  { id: 'diamant', label: 'Diamant', icon: Gem, detail: '3 000 XP' },
];

const lanes = [
  { id: 'a', name: 'Camille', progress: 100, detail: '62 MPM', rank: 1 },
  { id: 'b', name: 'Hugo', progress: 74, detail: '48 MPM', me: true },
  { id: 'c', name: 'Inès', progress: 51, detail: '37 MPM' },
];

/** Page « Jeu » de la vitrine : le kit Jeu (3.1.0), né de TypeQuest. Données fictives. */
export default function GameShowcase({ dark }: { dark: boolean }) {
  const [layout, setLayout] = useState<KeyboardLayout>('azerty');
  const [typed, setTyped] = useState<boolean[]>([]);
  const [round, setRound] = useState(0);
  const [count, setCount] = useState(3);
  const [sound, setSound] = useState(false);
  const finished = typed.length >= sample.length;
  return (
    <div className="game-showcase">
      <p>
        Kit Jeu (3.1.0) : frappe au clavier, niveaux, récompenses, paliers et course en direct. Données
        fictives.
      </p>

      <section className="game-card">
        <h4>Frappe guidée</h4>
        <TypingText
          key={round}
          text={sample}
          typed={typed}
          label="Zone de frappe d’exemple"
          focusHint="Cliquez ici, puis tapez"
          lines={2}
          disabled={finished}
          onInsert={char =>
            setTyped(previous => {
              const expected = sample[previous.length];
              return expected === undefined
                ? previous
                : [...previous, char === expected || (char === "'" && expected === '’')];
            })
          }
          onErase={() => setTyped(previous => previous.slice(0, -1))}
        />
        <Keyboard layout={layout} nextChar={sample[typed.length] ?? null} />
        <div className="game-row">
          <SegmentedControl
            label="Disposition du clavier"
            variant="radio"
            options={[
              { value: 'azerty', label: 'AZERTY' },
              { value: 'qwerty', label: 'QWERTY' },
            ]}
            value={layout}
            onChange={setLayout}
          />
          <Button
            variant="secondary"
            size="small"
            onClick={() => {
              setTyped([]);
              setRound(round + 1);
            }}
          >
            <RotateCcw size={16} />
            Recommencer
          </Button>
        </div>
      </section>

      <section className="game-card">
        <h4>Touches à travailler</h4>
        <Keyboard layout={layout} heat={{ e: 14, é: 9, m: 6, p: 3, ' ': 4 }} />
      </section>

      <div className="game-columns">
        <section className="game-card">
          <h4>Niveau et récompenses</h4>
          <LevelMeter level={7} value={260} target={400} />
          <div className="game-row">
            <RewardChip icon={Flame} value={12} label="jours de suite" showLabel />
            <RewardChip icon={Coins} value="1 240" label="pièces" showLabel />
            <RewardChip icon={Sparkles} value="+45" label="XP" tone="reward" showLabel />
          </div>
          <div className="game-row">
            <StarRating value={2} />
            <RankBadge rank={1} />
            <RankBadge rank={2} />
            <RankBadge rank={3} />
            <RankBadge rank={14} />
          </div>
        </section>
        <section className="game-card">
          <h4>Course en direct</h4>
          <RaceTrack label="Course d’exemple" lanes={lanes} />
        </section>
        <section className="game-card">
          <h4>Départ</h4>
          <Countdown value={count} label="Préparez-vous" />
          <Button variant="secondary" size="small" onClick={() => setCount(count > 1 ? count - 1 : 3)}>
            Chiffre suivant
          </Button>
        </section>
        <section className="game-card">
          <h4>Invitation</h4>
          <CopyCode code="K7M2QX" label="Partagez ce code avec vos amis" />
        </section>
      </div>

      <section className="game-card">
        <h4>Paliers</h4>
        <TierLadder label="Ligues" tiers={tiers} current="or" />
      </section>

      <section className="game-card">
        <h4>Succès</h4>
        <div className="game-tiles">
          <AchievementCard
            icon={Rocket}
            title="Premiers pas"
            description="Terminer une première session"
            earned
          />
          <AchievementCard icon={Target} title="Sans faute" description="Terminer un texte à 100 %" earned />
          <AchievementCard
            icon={Crown}
            title="Légende"
            description="Atteindre 100 mots par minute"
            earned={false}
          />
        </div>
      </section>

      <section className="game-card">
        <h4>Articles à débloquer</h4>
        <div className="game-tiles">
          <UnlockCard
            preview={
              <Button variant="secondary" size="small">
                <Volume2 size={16} />
                Écouter
              </Button>
            }
            title="Machine à écrire"
            description="Une frappe d’époque"
            price={<RewardChip icon={Coins} value={250} label="pièces" />}
            action={
              <Button variant="secondary" size="small">
                Débloquer
              </Button>
            }
          />
          <UnlockCard title="Doux" description="Le son de départ" active />
        </div>
      </section>

      <section className="game-card">
        <h4>Préréglages de thème</h4>
        <p className="game-note">
          <code>designSystemStyle(&#123; preset: &apos;lagon&apos;, dark &#125;)</code>
        </p>
        <div className="game-tiles">
          {(Object.keys(themePresets) as ThemePreset[]).map(preset => (
            <div
              key={preset}
              className={designSystemClassName({ dark, className: 'game-swatch' })}
              style={designSystemStyle({ preset, dark })}
            >
              <strong>{preset}</strong>
              <span>Texte secondaire</span>
              <Button size="small">Action</Button>
            </div>
          ))}
        </div>
      </section>

      <section className="game-card">
        <h4>Ligne de réglage</h4>
        <div>
          <SettingRow title="Sons de frappe" description="Un clic discret à chaque touche">
            <Switch checked={sound} onChange={setSound} label="Sons de frappe" />
          </SettingRow>
          <SettingRow title="Disposition" description="Suit votre clavier">
            <SegmentedControl
              label="Disposition"
              variant="radio"
              size="small"
              options={[
                { value: 'azerty', label: 'AZERTY' },
                { value: 'qwerty', label: 'QWERTY' },
              ]}
              value={layout}
              onChange={setLayout}
            />
          </SettingRow>
        </div>
      </section>
    </div>
  );
}
