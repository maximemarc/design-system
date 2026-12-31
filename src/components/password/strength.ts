import { type Locale } from '@/lib/locale';

/** Longueur minimale : 12 caractères, comme le demande la CNIL. */
export const passwordMinLength = 12;

/** Mots les plus fréquents dans les fuites, français et internationaux, sous forme normalisée. */
const commonWords = (
  'password passwort motdepasse mdp secret azerty azertyuiop qwerty qwertyuiop wxcvbn admin ' +
  'administrateur administrator root welcome bienvenue letmein changeme default utilisateur login ' +
  'bonjour soleil doudou loulou chouchou coucou jetaime iloveyou amour monamour princesse princess ' +
  'marseille olympique france paris football dragon monkey sunshine shadow master superman batman ' +
  'pokemon starwars minecraft fortnite naruto nicolas camille julien thomas alexandre maxime ' +
  'charlotte vacances printemps automne hiver janvier decembre chocolat bisous trustno freedom ' +
  'whatever computer internet google facebook samsung iphone'
).split(' ');

const sequences = ['abcdefghijklmnopqrstuvwxyz', '01234567890', 'azertyuiop', 'qsdfghjklm', 'qwertyuiop'];
const leet: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't' };
const symbols: Record<string, string> = { '@': 'a', $: 's', '!': 'i', '€': 'e' };

const plain = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
/** « P@ssw0rd » et « password » sont le même mot pour un attaquant. */
const unleet = (value: string) => value.replace(/[013457@$!€]/g, char => leet[char] ?? symbols[char] ?? char);

/** Remplace chaque suite (« 1234 », « azerty », « dcba ») de quatre caractères ou plus par un seul. */
function collapseSequences(value: string) {
  let result = '';
  let found = false;
  for (let start = 0; start < value.length;) {
    let length = 1;
    for (const base of sequences) {
      for (const row of [base, [...base].reverse().join('')]) {
        let size = 1;
        while (start + size < value.length && row.includes(value.slice(start, start + size + 1))) size++;
        length = Math.max(length, size);
      }
    }
    found ||= length >= 4;
    result += length >= 4 ? value[start] : value.slice(start, start + length);
    start += length;
  }
  return { result, found };
}

const messages = {
  fr: {
    empty: `${passwordMinLength} caractères ou plus. Une phrase fait très bien l’affaire.`,
    excellent: 'Excellent mot de passe.',
    good: 'Bon mot de passe.',
    personal: 'Évitez votre nom ou votre e-mail : c’est la première chose essayée.',
    common: 'Trop courant pour être sûr : ajoutez deux ou trois mots.',
    sequence: 'Évitez les suites comme 1234 ou azerty.',
    missing: (count: number) => `Encore ${count} caractère${count > 1 ? 's' : ''}.`,
    repetitive: 'Trop répétitif : variez un peu les caractères.',
  },
  en: {
    empty: `${passwordMinLength} characters or more. A sentence works very well.`,
    excellent: 'Excellent password.',
    good: 'Good password.',
    personal: 'Avoid your name or e-mail: it is the first thing people try.',
    common: 'Too common to be safe: add two or three words.',
    sequence: 'Avoid sequences like 1234 or qwerty.',
    missing: (count: number) => `${count} more character${count > 1 ? 's' : ''}.`,
    repetitive: 'Too repetitive: vary the characters a little.',
  },
};

export type PasswordAssessment = {
  /** 0 vide, 1 à compléter, 2 presque, 3 accepté, 4 excellent. */
  level: 0 | 1 | 2 | 3 | 4;
  /** Remplissage de la jauge, de 0 à 1 ; au-dessus de 0,6 seulement si le mot de passe est accepté. */
  ratio: number;
  /** À exiger avant l'envoi, et à revérifier côté serveur. */
  accepted: boolean;
  /** Prochain geste à faire, ou constat positif. */
  message: string;
};

/**
 * Estime la résistance d'un mot de passe : ce qui se devine (mot courant même maquillé, nom ou
 * e-mail de la personne, suite de clavier, année, répétition) ne compte presque pas, le reste
 * compte selon sa longueur et sa variété. `personal` : nom, e-mail, nom du service…
 *
 * C'est un garde-fou d'interface : le serveur doit refaire le contrôle, avec une liste de mots de
 * passe compromis.
 */
export function assessPassword(
  value: string,
  personal: string[] = [],
  locale: Locale = 'fr',
): PasswordAssessment {
  const t = messages[locale];
  if (!value)
    return {
      level: 0,
      ratio: 0,
      accepted: false,
      message: t.empty,
    };

  let rest = plain(value);
  const removeWords = (words: string[]) => {
    let found = false;
    for (const word of words) {
      const direct = rest.indexOf(word);
      const index = direct >= 0 ? direct : unleet(rest).indexOf(word);
      if (index < 0) continue;
      rest = `${rest.slice(0, index)}·${rest.slice(index + word.length)}`;
      found = true;
    }
    return found;
  };
  const personalWords = personal
    .flatMap(item => plain(item).split(/[^a-z0-9]+/))
    .filter(word => word.length >= 3);
  const hasPersonal = removeWords(personalWords);
  const hasCommon = removeWords(commonWords);
  const { result, found: hasSequence } = collapseSequences(rest);
  rest = result.replace(/(19|20)\d{2}/g, '·').replace(/(.)\1{2,}/g, '$1');

  const pool =
    (/[a-z]/.test(value) ? 26 : 0) +
    (/[A-Z]/.test(value) ? 26 : 0) +
    (/\d/.test(value) ? 10 : 0) +
    (/[^A-Za-z0-9]/.test(value) ? 32 : 0);
  const bits = rest.length * Math.log2(pool);
  const accepted =
    value.length >= passwordMinLength && rest.length >= 8 && new Set(rest).size >= 6 && bits >= 50;
  if (accepted) {
    const excellent = bits >= 90;
    return {
      level: excellent ? 4 : 3,
      ratio: excellent ? 1 : 0.6 + 0.4 * ((bits - 50) / 40),
      accepted,
      message: excellent ? t.excellent : t.good,
    };
  }
  const missing = passwordMinLength - value.length;
  const message = hasPersonal
    ? t.personal
    : hasCommon
      ? t.common
      : hasSequence
        ? t.sequence
        : missing > 0
          ? t.missing(missing)
          : t.repetitive;
  const ratio = Math.min(0.55, 0.1 + bits / 110);
  return { level: ratio > 0.4 ? 2 : 1, ratio, accepted, message };
}

/** Sans i, l, o, I, L, O, 0 ni 1, qui se confondent à la recopie. */
const alphabet = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';

/** Tirage uniforme : les octets au-delà du dernier multiple entier sont rejetés (pas de biais). */
function randomCharacter() {
  const limit = 256 - (256 % alphabet.length);
  const byte = new Uint8Array(1);
  do crypto.getRandomValues(byte);
  while (byte[0] >= limit);
  return alphabet[byte[0] % alphabet.length];
}

/** Mot de passe fort et recopiable : trois groupes de six caractères, environ 100 bits d'aléa. */
export function generatePassword(): string {
  const group = () => Array.from({ length: 6 }, randomCharacter).join('');
  const password = `${group()}-${group()}-${group()}`;
  const complete = /[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password);
  return complete ? password : generatePassword();
}
