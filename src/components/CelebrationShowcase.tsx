import { useId, useState } from 'react';
import { CalendarPlus, Check, Eye, Heart, LayoutDashboard, Send, Users, X } from 'lucide-react';
import { Button } from '@/components/ui';
import { Accordion, Timeline } from '@/components/lab/disclosure';
import {
  ActionCard,
  ActivityFeed,
  ChipToggleGroup,
  ChoiceTile,
  ChoiceTileGroup,
  ColumnChart,
  DonutChart,
  FloatingHearts,
  GuestPass,
  PermissionMatrix,
  PersonCard,
  Sidebar,
  SidebarAction,
  SidebarExpanded,
  SidebarNav,
  SidebarToggle,
  TextField,
} from '@/components/celebration';
import { designSystemClassName, designSystemStyle } from '@/lib/theme';
import { type Notify } from '@/components/useToasts';
import '@/components/celebration-showcase.css';

const diets = [
  { value: 'classique', label: 'Menu classique' },
  { value: 'vegetarien', label: 'Végétarien' },
  { value: 'sans-gluten', label: 'Sans gluten' },
  { value: 'enfant', label: 'Menu enfant' },
] as const;
type Diet = (typeof diets)[number]['value'];

/**
 * Page « Célébration » de la vitrine : le kit du site de mariage, rendu sous le
 * préréglage « amour » et l'échelle grand public. Données de démonstration.
 */
export default function CelebrationShowcase({ notify, dark }: { notify: Notify; dark: boolean }) {
  const [coming, setComing] = useState<Record<string, boolean>>({ Camille: true, Hugo: true });
  const [picked, setPicked] = useState<Diet[]>(['vegetarien']);
  const [current, setCurrent] = useState('cockpit');
  const questionId = useId();
  const [answer, setAnswer] = useState<'oui' | 'non' | null>(null);
  const [answerError, setAnswerError] = useState('');
  return (
    <div
      className={designSystemClassName({ dark, scale: 'public', className: 'celebration-showcase' })}
      style={designSystemStyle({ preset: 'amour', dark })}
    >
      <section className="celebration-hero">
        <FloatingHearts count={18} clearColumn="min(34rem, 100% - 3.5rem)" />
        <p className="celebration-kicker">Préréglage « amour » · échelle grand public</p>
        <h3 className="display-heading">
          Mathilde <em>&amp;</em> Maxime
        </h3>
        <p>
          <code>designSystemStyle(&#123; preset: &apos;amour&apos; &#125;)</code>,{' '}
          <code>designSystemClassName(&#123; scale: &apos;public&apos; &#125;)</code> et{' '}
          <code>className=&quot;display-heading&quot;</code>
        </p>
      </section>

      <div className="celebration-grid">
        <div className="celebration-card">
          <h4 id={questionId}>Serez-vous des nôtres ?</h4>
          <ChoiceTileGroup
            labelledBy={questionId}
            required
            options={[
              { value: 'oui', label: 'Je viens', icon: Heart },
              { value: 'non', label: 'Je ne viens pas', icon: X },
            ]}
            value={answer}
            onChange={value => {
              setAnswer(value);
              setAnswerError('');
            }}
            error={answerError}
          />
          <Button
            onClick={() =>
              answer
                ? notify(
                    answer === 'oui'
                      ? 'Réponse envoyée : vous venez.'
                      : 'Réponse envoyée : vous ne venez pas.',
                  )
                : setAnswerError('Choisissez une réponse avant d’envoyer.')
            }
          >
            <Send size={16} /> Envoyer ma réponse
          </Button>
        </div>

        <div className="celebration-card">
          <h4>Qui sera là ?</h4>
          {Object.keys(coming).map(name => (
            <PersonCard key={name} name={name} role={name === 'Camille' ? 'Vous' : 'Accompagnant'}>
              <ChoiceTile
                pressed={coming[name]}
                onPress={() => setComing(previous => ({ ...previous, [name]: true }))}
                icon={Check}
              >
                Sera là
              </ChoiceTile>
              <ChoiceTile
                pressed={!coming[name]}
                onPress={() => setComing(previous => ({ ...previous, [name]: false }))}
              >
                Ne pourra pas
              </ChoiceTile>
            </PersonCard>
          ))}
        </div>

        <div className="celebration-card">
          <h4>Repas</h4>
          <ChipToggleGroup
            label="Repas de Camille"
            options={[...diets]}
            value={picked}
            onChange={setPicked}
          />
          <TextField label="Une précision pour le traiteur ?" placeholder="Ex. allergie aux fruits à coque" />
          <TextField
            label="E-mail"
            defaultValue="camille@exemple"
            error="Il manque l’extension, par exemple .fr"
          />
        </div>

        <div className="celebration-card">
          <GuestPass
            title="Mathilde & Maxime"
            subtitle="Samedi 26 juin 2027 · Reims"
            details={[
              { label: 'Invités', value: 'Camille et Hugo' },
              { label: 'Première étape', value: '14:30 · Saint-Remi' },
            ]}
            code={<span className="celebration-qr" role="img" aria-label="QR code personnel" />}
          />
          <Button onClick={() => notify('Les deux étapes ont été ajoutées à l’agenda.')}>
            <CalendarPlus size={16} /> Ajouter à l’agenda
          </Button>
        </div>

        <div className="celebration-card">
          <h4>Le jour J</h4>
          <Timeline
            items={[
              { id: 'c', title: 'Cérémonie · Saint-Remi', time: '14:30', status: 'past' },
              { id: 'r', title: 'Réception · Le Shed', time: '16:30', status: 'live' },
            ]}
          />
        </div>

        <div className="celebration-card">
          <h4>Une hésitation ?</h4>
          <Accordion
            headingLevel={5}
            defaultOpen={['modifier']}
            items={[
              {
                id: 'modifier',
                title: 'Puis-je modifier ma réponse ?',
                content: 'Oui : rouvrez le lien de votre invitation et changez votre réponse.',
              },
              {
                id: 'regime',
                title: 'Où signaler une allergie ?',
                content: 'Dans le champ « Une précision pour le traiteur ? » du formulaire.',
              },
            ]}
          />
        </div>

        <div className="celebration-card celebration-wide">
          <h4>Les réponses</h4>
          <DonutChart
            title="Réponses des 96 foyers"
            centerLabel="foyers invités"
            data={[
              { label: 'Oui, ils viennent', value: 52 },
              { label: 'Non, ils ne viendront pas', value: 12 },
              { label: 'Pas encore de réponse', value: 32, color: 'var(--chart-rest)' },
            ]}
          />
        </div>

        <div className="celebration-card celebration-wide">
          <h4>Réponses par semaine</h4>
          <ColumnChart
            title="Réponses reçues par semaine"
            data={[14, 9, 6, 4, 7, 3, 2, 8, 6, 5].map((value, index) => ({
              label: `S${index + 1}`,
              value,
              highlight: index === 4 || index === 7,
              note: index === 4 || index === 7 ? 'Relance' : undefined,
            }))}
          />
        </div>

        <ActionCard
          tone="priority"
          kicker="Priorité"
          title="15 invitations jamais ouvertes"
          detail="Envoyées il y a plus de 3 semaines."
          action={
            <Button variant="secondary" onClick={() => notify('Relance programmée.')}>
              Relancer
            </Button>
          }
        />

        <div className="celebration-card">
          <ActivityFeed
            title="Fil des réponses"
            live
            items={[
              { id: '1', tone: 'positive', text: 'Camille Durand vient, avec Hugo.', time: 'Il y a 2 min' },
              { id: '2', text: 'Julien Morel a ouvert son invitation.', time: 'Il y a 18 min' },
              { id: '3', tone: 'negative', text: 'Anne Petit ne pourra pas venir.', time: 'Il y a 1 h' },
            ]}
          />
        </div>

        <div className="celebration-card celebration-wide celebration-sidebar-demo">
          <Sidebar label="Barre latérale de démonstration" defaultWidth={250}>
            <div className="celebration-sidebar-head">
              <SidebarExpanded>
                <strong>Back-office</strong>
              </SidebarExpanded>
              <SidebarToggle />
            </div>
            <SidebarAction
              icon={Send}
              label="Envoyer 12 invitations"
              onClick={() => notify('Envoi lancé.')}
            />
            <SidebarAction icon={Eye} label="Voir le site" variant="soft" href="#gallery" />
            <SidebarNav
              label="Back-office"
              current={current}
              onSelect={setCurrent}
              items={[
                { id: 'cockpit', label: 'Cockpit', icon: LayoutDashboard },
                { id: 'invites', label: 'Invités', icon: Users, badge: '108' },
                { id: 'site', label: 'Site', icon: Heart },
              ]}
            />
          </Sidebar>
          <p className="celebration-sidebar-hint">
            Tirez la poignée du bord droit, ou utilisez les flèches et Entrée après l’avoir sélectionnée.
          </p>
        </div>

        <div className="celebration-card celebration-wide">
          <PermissionMatrix
            caption="Ce que permet chaque rôle"
            roles={['Propriétaire', 'Organisation', 'Lecture seule']}
            rows={[
              { label: 'Voir les réponses', allowed: [true, true, true] },
              { label: 'Modifier les invités', allowed: [true, true, false] },
              { label: 'Gérer les accès', allowed: [true, false, false] },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
