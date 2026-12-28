import '@/components/templates/onboarding.css';
import { useState, type ReactNode } from 'react';
import { ArrowRight, MoonStar } from 'lucide-react';
import { Button } from '@/components/ui';
import { ActionBar, StepProgress, SuccessMoment } from '@/components/flow';
import { PasswordField, assessPassword } from '@/components/password';

type Answers = Record<string, string>;
type Screen = {
  id: string;
  chapter: number;
  title: string | ((answers: Answers) => string);
  text?: (answers: Answers) => ReactNode;
  /** Question fermée : toucher une réponse suffit, l'écran suivant arrive. */
  choices?: string[];
  /** Question à taper, réservée à la fin du parcours. */
  field?: 'name' | 'account';
  action?: string;
};

const chapters = ['Vos nuits', 'Vos soirées', 'Votre programme', 'Votre compte'];
const plan = (answers: Answers) => (
  <ul className="onboarding-plan">
    <li>
      <strong>Semaine 1</strong>
      <span>
        {answers.screens === 'Non' ? 'Un coucher à heure fixe.' : 'Le téléphone reste hors de la chambre.'}
      </span>
    </li>
    <li>
      <strong>Semaine 2</strong>
      <span>{answers.time ?? '10 minutes'} de calme avant d’éteindre.</span>
    </li>
    <li>
      <strong>Semaine 4</strong>
      <span>Vous vous levez à {answers.wake ?? '7 h'} sans vous sentir épuisé.</span>
    </li>
  </ul>
);

/** Vingt écrans, une question chacun. Le résultat d'abord, le compte à la toute fin. */
const screens: Screen[] = [
  {
    id: 'promise',
    chapter: 0,
    title: 'Dans quatre semaines, vous vous réveillez reposé.',
    text: () =>
      'Répondez du bout du doigt. Vos réponses restent sur cet appareil tant que vous n’avez pas de compte.',
    action: 'C’est parti',
  },
  {
    id: 'sleep',
    chapter: 0,
    title: 'Dormez-vous bien en ce moment ?',
    choices: ['Oui, plutôt', 'Pas vraiment', 'Non'],
  },
  {
    id: 'trouble',
    chapter: 0,
    title: 'Qu’est-ce qui vous gêne le plus ?',
    choices: ['M’endormir', 'Me réveiller la nuit', 'Me lever fatigué'],
  },
  {
    id: 'since',
    chapter: 0,
    title: 'Depuis combien de temps ?',
    choices: ['Quelques jours', 'Quelques mois', 'Des années'],
  },
  {
    id: 'first-result',
    chapter: 0,
    title: ({ trouble }) => `« ${trouble ?? 'M’endormir'} » : c’est par là que l’on commence.`,
    text: () => 'Encore quelques réponses et vous verrez votre premier changement concret.',
    action: 'Continuer',
  },
  {
    id: 'bed',
    chapter: 1,
    title: 'À quelle heure vous couchez-vous ?',
    choices: ['Avant 22 h 30', 'Vers 23 h', 'Après minuit'],
  },
  { id: 'wake', chapter: 1, title: 'Et le réveil ?', choices: ['6 h', '7 h', '8 h ou plus tard'] },
  { id: 'screens', chapter: 1, title: 'Un écran au lit ?', choices: ['Tous les soirs', 'Parfois', 'Non'] },
  { id: 'coffee', chapter: 1, title: 'Du café après 16 h ?', choices: ['Souvent', 'Rarement', 'Jamais'] },
  {
    id: 'sport',
    chapter: 1,
    title: 'Bougez-vous dans la journée ?',
    choices: ['Presque tous les jours', 'Une ou deux fois par semaine', 'Très peu'],
  },
  {
    id: 'room',
    chapter: 1,
    title: 'Votre chambre est plutôt…',
    choices: ['Calme et sombre', 'Bruyante', 'Trop claire', 'Trop chaude'],
  },
  {
    id: 'second-result',
    chapter: 1,
    title: 'Votre premier changement est trouvé.',
    text: ({ screens: phone }) =>
      phone === 'Non'
        ? 'Un coucher à heure fixe, dès ce soir. C’est le plus simple, et le plus utile pour vous.'
        : 'Ce soir, le téléphone dort dans une autre pièce. C’est le geste le plus utile pour vous.',
    action: 'Voir la suite',
  },
  {
    id: 'time',
    chapter: 2,
    title: 'Combien de temps pour vous, le soir ?',
    choices: ['5 minutes', '10 minutes', '15 minutes'],
  },
  {
    id: 'style',
    chapter: 2,
    title: 'Qu’est-ce qui vous détend ?',
    choices: ['Respirer', 'Lire', 'Écouter', 'M’étirer'],
  },
  { id: 'alone', chapter: 2, title: 'Vous dormez…', choices: ['Seul', 'À deux', 'Avec un enfant pas loin'] },
  {
    id: 'reminder',
    chapter: 2,
    title: 'Un petit rappel le soir ?',
    choices: ['Oui, volontiers', 'Non merci'],
  },
  {
    id: 'goal',
    chapter: 2,
    title: 'Le matin, vous aimeriez être…',
    choices: ['En forme', 'De bonne humeur', 'Concentré'],
  },
  { id: 'plan', chapter: 2, title: 'Voici vos quatre semaines.', text: plan, action: 'Garder mon programme' },
  { id: 'name', chapter: 3, title: 'Comment vous appelle-t-on ?', field: 'name', action: 'Continuer' },
  {
    id: 'account',
    chapter: 3,
    title: ({ name }) => `Où garder votre programme, ${name} ?`,
    field: 'account',
    action: 'Enregistrer mon programme',
  },
];

export function OnboardingTemplate() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [password, setPassword] = useState('');
  const [moved, setMoved] = useState(false);
  const screen: Screen | undefined = screens[index];
  const goTo = (next: number) => {
    setMoved(true);
    setIndex(next);
  };
  const answer = (key: string, value: string) => setAnswers(previous => ({ ...previous, [key]: value }));
  const restart = () => {
    setAnswers({});
    setPassword('');
    setMoved(false);
    setIndex(0);
  };
  const chapterScreens = screens.filter(item => item.chapter === screen?.chapter);
  const missing =
    screen?.field === 'name'
      ? !answers.name?.trim() && 'Un prénom ou un surnom suffit.'
      : screen?.field === 'account'
        ? !/^\S+@\S+\.\S{2,}$/.test(answers.email ?? '')
          ? 'Il manque votre e-mail.'
          : !assessPassword(password, [answers.name ?? '', answers.email ?? '']).accepted &&
            'Il manque un mot de passe assez solide.'
        : false;

  return (
    <article className="specimen lab-example">
      <div className="specimen-label">
        A <span>Parcours d’accueil</span>
        <MoonStar size={17} />
      </div>
      <div className="onboarding">
        {screen ? (
          <>
            <StepProgress
              steps={chapters}
              current={screen.chapter}
              within={chapterScreens.indexOf(screen) / chapterScreens.length}
            />
            <form
              key={screen.id}
              ref={moved ? element => element?.focus({ preventScroll: true }) : undefined}
              className="onboarding-screen"
              aria-labelledby="onboarding-title"
              tabIndex={-1}
              onSubmit={event => {
                event.preventDefault();
                if (!missing) goTo(index + 1);
              }}
            >
              <h3 id="onboarding-title">
                {typeof screen.title === 'string' ? screen.title : screen.title(answers)}
              </h3>
              {screen.text && <div>{screen.text(answers)}</div>}
              {screen.choices && (
                <ul className="onboarding-choices">
                  {screen.choices.map(choice => (
                    <li key={choice}>
                      <button
                        type="button"
                        aria-pressed={answers[screen.id] === choice}
                        onClick={() => {
                          answer(screen.id, choice);
                          goTo(index + 1);
                        }}
                      >
                        {choice}
                        <ArrowRight size={16} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {screen.field === 'name' && (
                <div>
                  <label className="field-label" htmlFor="onboarding-name">
                    Prénom
                  </label>
                  <div className="input-wrap">
                    <input
                      id="onboarding-name"
                      autoComplete="off"
                      maxLength={40}
                      value={answers.name ?? ''}
                      onChange={event => answer('name', event.target.value)}
                    />
                  </div>
                </div>
              )}
              {screen.field === 'account' && (
                <>
                  <div>
                    <label className="field-label" htmlFor="onboarding-email">
                      E-mail
                    </label>
                    <div className="input-wrap">
                      <input
                        id="onboarding-email"
                        type="email"
                        autoComplete="off"
                        value={answers.email ?? ''}
                        onChange={event => answer('email', event.target.value)}
                      />
                    </div>
                  </div>
                  <PasswordField
                    value={password}
                    onChange={setPassword}
                    personal={[answers.name ?? '', answers.email ?? '']}
                    companion
                    sounds
                  />
                </>
              )}
              {(screen.action || index > 0) && (
                <ActionBar
                  sticky={Boolean(screen.action)}
                  hint={missing || undefined}
                  primary={
                    screen.action && (
                      <Button type="submit" disabled={Boolean(missing)}>
                        {screen.action}
                      </Button>
                    )
                  }
                  secondary={
                    index > 0 && (
                      <Button variant="ghost" onClick={() => goTo(index - 1)}>
                        Retour
                      </Button>
                    )
                  }
                />
              )}
            </form>
          </>
        ) : (
          <SuccessMoment
            headingLevel={3}
            title={`Bonne nuit, ${answers.name?.trim()} !`}
            description="Votre programme commence ce soir. (Démonstration : aucun compte créé, rien n’est envoyé.)"
            action={<Button onClick={restart}>Revoir le parcours</Button>}
          />
        )}
      </div>
    </article>
  );
}
