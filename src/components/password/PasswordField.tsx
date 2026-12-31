import './password.css';
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { Check, Copy, Eye, EyeOff, RefreshCw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useLocale } from '@/lib/locale';
import { IconSwap } from '@/components/micro';
import { assessPassword, generatePassword } from './strength';
import { useKeySounds } from './useKeySounds';

const messages = {
  fr: {
    label: 'Mot de passe',
    suggested: 'Mot de passe fort choisi. Gardez-le dans votre gestionnaire.',
    sounds: 'Sons de frappe',
    show: 'Afficher le mot de passe',
    copied: 'Copié',
    copy: 'Copier le mot de passe',
    use: 'Utiliser',
    another: 'Proposer un autre mot de passe',
  },
  en: {
    label: 'Password',
    suggested: 'Strong password chosen. Keep it in your password manager.',
    sounds: 'Typing sounds',
    show: 'Show password',
    copied: 'Copied',
    copy: 'Copy password',
    use: 'Use',
    another: 'Suggest another password',
  },
};

type Mood = 'watching' | 'away' | 'covering' | 'happy';

/** Petit personnage accoudé au champ. Décoratif : son humeur ne dit rien que le texte ne dise. */
function Companion({ mood }: { mood: Mood }) {
  return (
    <svg className="password-companion" data-mood={mood} viewBox="0 0 96 52" aria-hidden="true">
      <g className="password-companion-head">
        <path className="password-companion-skin" d="M16 60V38a32 32 0 0 1 64 0v22z" />
        <g className="password-companion-face">
          <g className="password-companion-eyes">
            <ellipse cx="37" cy="33" rx="7" ry="8" />
            <ellipse cx="59" cy="33" rx="7" ry="8" />
            <circle cx="38" cy="34" r="3.4" />
            <circle cx="58" cy="34" r="3.4" />
          </g>
          <path className="password-companion-smile" d="M43 45q5 4 10 0" />
        </g>
      </g>
      <ellipse className="password-companion-hand" cx="27" cy="51" rx="9" ry="7" />
      <ellipse className="password-companion-hand" cx="69" cy="51" rx="9" ry="7" />
    </svg>
  );
}

/**
 * Création d'un mot de passe, sans champ de confirmation : on peut l'afficher, ce qui suffit à
 * se relire. Le contour du champ sert de jauge, une phrase dit le prochain geste, et un mot de
 * passe fort est proposé d'emblée. Rien n'est rouge pendant la saisie.
 *
 * Tant que le mot de passe est refusé, le champ est invalide : le navigateur bloque l'envoi du
 * formulaire (hors `noValidate`, où `assessPassword().accepted` est à vérifier soi-même).
 * Pour une connexion, garder un champ simple : il n'y a rien à évaluer.
 */
export function PasswordField({
  value,
  onChange,
  id: givenId,
  label,
  name,
  personal,
  error,
  required = false,
  companion = false,
  sounds = false,
}: {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  label?: string;
  name?: string;
  /** Nom, e-mail, nom du service : refusés dans le mot de passe. */
  personal?: string[];
  /** Message après un envoi refusé ; remplace la phrase d'aide. */
  error?: string;
  required?: boolean;
  /** Petit personnage qui détourne le regard pendant la frappe, sur fond de verre dépoli. */
  companion?: boolean;
  /** Ajoute un bouton pour activer les sons de frappe. Ils sont coupés au départ. */
  sounds?: boolean;
}) {
  const locale = useLocale();
  const t = messages[locale];
  const fallbackId = useId();
  const id = givenId ?? fallbackId;
  const input = useRef<HTMLInputElement>(null);
  const cells = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const [typing, setTyping] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [copied, setCopied] = useState(false);
  const [suggestion, setSuggestion] = useState(generatePassword);
  const [announced, setAnnounced] = useState('');
  const play = useKeySounds(soundOn);
  const { level, ratio, accepted, message } = assessPassword(value, personal, locale);
  const suggested = value === suggestion;
  const text = error ?? (suggested ? t.suggested : message);

  useEffect(() => {
    input.current?.setCustomValidity(value && !accepted ? message : '');
  }, [value, accepted, message]);
  useEffect(() => {
    if (!typing) return;
    const timer = window.setTimeout(() => setTyping(false), 1200);
    return () => window.clearTimeout(timer);
  }, [typing, value]);
  // Lecteurs d'écran : l'avis n'est annoncé qu'une fois la frappe posée, pas à chaque touche.
  useEffect(() => {
    if (!value) return;
    const timer = window.setTimeout(() => setAnnounced(text), 900);
    return () => window.clearTimeout(timer);
  }, [value, text]);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  // Les points dessinés suivent le défilement du champ quand le texte dépasse.
  const syncScroll = () =>
    requestAnimationFrame(() => {
      if (input.current && cells.current) cells.current.style.translate = `${-input.current.scrollLeft}px 0`;
    });
  useEffect(() => {
    syncScroll();
  }, [value, visible]);

  const change = (next: string) => {
    const wasAccepted = accepted;
    const isAccepted = assessPassword(next, personal).accepted;
    play(isAccepted && !wasAccepted ? 'accepted' : next.length < value.length ? 'erase' : 'type');
    setTyping(true);
    onChange(next);
  };
  const applySuggestion = () => {
    play('accepted');
    setVisible(true);
    setTyping(false);
    onChange(suggestion);
    input.current?.focus();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      input.current?.select();
    }
  };
  const mood: Mood = visible && value ? 'covering' : typing ? 'away' : accepted ? 'happy' : 'watching';

  return (
    <div
      className="password-field"
      data-level={level}
      data-companion={companion || undefined}
      data-visible={visible || undefined}
    >
      <label className="field-label" htmlFor={id}>
        {label ?? t.label}
      </label>
      <div className="password-stage">
        {companion && <Companion mood={mood} />}
        <div className="password-control">
          <svg className="password-gauge" aria-hidden="true">
            <rect className="password-gauge-track" />
            <rect
              className="password-gauge-value"
              pathLength={100}
              style={{ '--password-ratio': ratio } as CSSProperties}
            />
          </svg>
          <div className="password-input">
            <input
              ref={input}
              id={id}
              name={name}
              type={visible ? 'text' : 'password'}
              value={value}
              required={required}
              autoComplete="new-password"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={128}
              aria-describedby={`${id}-advice`}
              aria-invalid={error ? true : undefined}
              onChange={event => change(event.target.value)}
              onScroll={syncScroll}
              onKeyUp={syncScroll}
              onSelect={syncScroll}
            />
            <span className="password-cells" aria-hidden="true">
              <span ref={cells}>
                {[...value].map((char, index) => (
                  <i
                    key={index}
                    style={{ '--cell': index } as CSSProperties}
                    data-char={visible ? char : ''}
                  />
                ))}
              </span>
            </span>
          </div>
          {sounds && (
            <button
              type="button"
              className="icon-button"
              aria-label={t.sounds}
              aria-pressed={soundOn}
              onClick={() => setSoundOn(!soundOn)}
            >
              <IconSwap active={soundOn} from={<VolumeX size={17} />} to={<Volume2 size={17} />} />
            </button>
          )}
          <button
            type="button"
            className="icon-button"
            aria-label={t.show}
            aria-pressed={visible}
            aria-controls={id}
            onClick={() => {
              play('reveal');
              setVisible(!visible);
            }}
          >
            <IconSwap active={visible} from={<Eye size={17} />} to={<EyeOff size={17} />} />
          </button>
        </div>
      </div>
      <p id={`${id}-advice`} className="password-advice">
        {accepted && !error && <Check size={14} aria-hidden="true" />}
        {text}
      </p>
      <p className="sr-only" role="status">
        {announced}
      </p>
      {suggested ? (
        <button type="button" className="password-suggestion" onClick={() => void copy()}>
          <IconSwap active={copied} from={<Copy size={15} />} to={<Check size={15} />} />
          {copied ? t.copied : t.copy}
        </button>
      ) : (
        !accepted && (
          <div className="password-suggestion-row">
            <button type="button" className="password-suggestion" onClick={applySuggestion}>
              <Sparkles size={15} aria-hidden="true" />
              <span>{t.use}</span>
              <code>{suggestion}</code>
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label={t.another}
              onClick={() => setSuggestion(generatePassword())}
            >
              <RefreshCw size={15} />
            </button>
          </div>
        )
      )}
    </div>
  );
}
