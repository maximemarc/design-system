import { useEffect, useState } from 'react';
import { Check, Save, Send } from 'lucide-react';
import { Button } from '@/components/ui';
import { Skeleton } from '@/components/dashboard';
import { ActionBar, StepProgress, SuccessMoment } from '@/components/flow';
import { ProgressiveImage } from '@/components/media';
import {
  ExpandingSearch,
  IconSwap,
  LikeButton,
  ProgressButton,
  SkeletonReveal,
  SuccessPulse,
} from '@/components/micro';
import { PasswordField } from '@/components/password';

export function PasswordFieldDemo() {
  const [password, setPassword] = useState('');
  return (
    <PasswordField label="Mot de passe d’exemple" value={password} onChange={setPassword} companion sounds />
  );
}

export function PendingDemo() {
  const [pending, setPending] = useState(false);
  useEffect(() => {
    if (!pending) return;
    const timer = window.setTimeout(() => setPending(false), 1600);
    return () => window.clearTimeout(timer);
  }, [pending]);
  return (
    <Button pending={pending} pendingLabel="Envoi…" onClick={() => setPending(true)}>
      <Send size={15} />
      Envoyer
    </Button>
  );
}

export function StepProgressDemo() {
  const [step, setStep] = useState(0);
  const steps = ['Compte', 'Profil', 'Équipe', 'Invitations'];
  const finished = step === steps.length;
  return (
    <div className="flow-step">
      <StepProgress steps={steps} current={step} />
      <ActionBar
        primary={
          <Button onClick={() => setStep(finished ? 0 : step + 1)}>
            {finished ? 'Recommencer' : 'Continuer'}
          </Button>
        }
        secondary={
          step > 0 &&
          !finished && (
            <Button variant="ghost" onClick={() => setStep(step - 1)}>
              Retour
            </Button>
          )
        }
      />
    </div>
  );
}

export function SuccessDemo() {
  const [run, setRun] = useState(0);
  return (
    <SuccessMoment
      key={run}
      headingLevel={4}
      autoFocus={run > 0}
      title="Tout est prêt, Camille !"
      description="Votre premier projet vous attend."
      action={<Button onClick={() => setRun(run + 1)}>Revoir l’animation</Button>}
    />
  );
}

export function LikeDemo() {
  const [liked, setLiked] = useState(false);
  return <LikeButton liked={liked} onChange={setLiked} count={128 + (liked ? 1 : 0)} />;
}

export function ExpandingSearchDemo() {
  const [query, setQuery] = useState('');
  return <ExpandingSearch value={query} onChange={setQuery} />;
}

export function ProgressButtonDemo() {
  const [progress, setProgress] = useState<number | null>(null);
  useEffect(() => {
    if (progress === null || progress >= 1) return;
    const timer = window.setTimeout(() => setProgress(Math.min(1, progress + 0.14)), 220);
    return () => window.clearTimeout(timer);
  }, [progress]);
  return (
    <ProgressButton
      progress={progress}
      onStart={() => setProgress(0.04)}
      onFinished={() => setProgress(null)}
    >
      Télécharger
    </ProgressButton>
  );
}

export function SkeletonRevealDemo() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="flow-step">
      <SkeletonReveal
        loading={loading}
        skeleton={
          <div className="lab-stack">
            <Skeleton width="55%" height={20} />
            <Skeleton height={20} />
            <Skeleton width="80%" height={20} />
          </div>
        }
      >
        <div className="lab-stack">
          <strong>Marie Leroy</strong>
          <span>Responsable produit, équipe Paris.</span>
          <span>Disponible cet après-midi.</span>
        </div>
      </SkeletonReveal>
      <Button variant="ghost" onClick={() => setLoading(!loading)}>
        {loading ? 'Charger le contenu' : 'Revenir au chargement'}
      </Button>
    </div>
  );
}

/** Paysage dessiné en SVG : la démonstration ne dépend d'aucun fichier. */
const landscape = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 270"><rect width="480" height="270" fill="#dfe9e2"/><circle cx="360" cy="80" r="34" fill="#f2c36b"/><path d="M0 210 120 110l90 80 80-60 190 110v30H0z" fill="#6f9a83"/><path d="M0 240 160 170l140 60 180-40v80H0z" fill="#477b60"/></svg>',
)}`;

export function ProgressiveImageDemo() {
  const [run, setRun] = useState(0);
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    const timer = window.setTimeout(() => setSrc(landscape), 900);
    return () => window.clearTimeout(timer);
  }, [run]);
  return (
    <div className="flow-step">
      <ProgressiveImage
        key={run}
        src={src ?? ''}
        alt="Collines vertes sous un soleil rasant"
        width={480}
        height={270}
        placeholder={landscape}
      />
      <Button
        variant="ghost"
        onClick={() => {
          setSrc(undefined);
          setRun(run + 1);
        }}
      >
        Recharger l’image
      </Button>
    </div>
  );
}

export function SuccessPulseDemo() {
  const [saves, setSaves] = useState(0);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 1800);
    return () => window.clearTimeout(timer);
  }, [saved, saves]);
  return (
    <SuccessPulse trigger={saves}>
      <Button
        onClick={() => {
          setSaves(saves + 1);
          setSaved(true);
        }}
      >
        <IconSwap active={saved} from={<Save size={15} />} to={<Check size={15} />} />
        {saved ? 'Enregistré' : 'Enregistrer'}
      </Button>
    </SuccessPulse>
  );
}
