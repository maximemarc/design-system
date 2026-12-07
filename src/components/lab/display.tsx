import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches || !!document.querySelector('.app.no-motion');

export function ProgressRing({ value, label, size = 112 }: { value: number; label: string; size?: number }) {
  const clamped = Math.min(100, Math.max(0, value));
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  return (
    <div
      className="lab-ring"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={radius} className="lab-ring-track" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          className="lab-ring-value"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped / 100)}
        />
      </svg>
      <span>
        <strong>{Math.round(clamped)}%</strong>
        <small>{label}</small>
      </span>
    </div>
  );
}

export function Skeleton({ lines = 3, avatar = true }: { lines?: number; avatar?: boolean }) {
  return (
    <div className="lab-skeleton" aria-hidden="true">
      {avatar && <span className="lab-skeleton-avatar" />}
      <div>
        {Array.from({ length: lines }, (_, index) => (
          <span key={index} style={{ width: `${92 - index * 18}%` }} />
        ))}
      </div>
    </div>
  );
}

export function NumberTicker({
  value,
  duration = 900,
  format = (number: number) => Math.round(number).toLocaleString('fr'),
}: {
  value: number;
  duration?: number;
  format?: (value: number) => string;
}) {
  const [shown, setShown] = useState(value);
  const shownRef = useRef(value);
  useEffect(() => {
    const from = shownRef.current;
    if (from === value) return;
    // Mouvement réduit : la valeur finale est posée dès la première image, sans animation.
    const reduced = prefersReducedMotion();
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = reduced ? 1 : Math.min(1, (now - start) / duration);
      const next = from + (value - from) * (1 - Math.pow(1 - progress, 3));
      shownRef.current = next;
      setShown(next);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);
  return (
    <span className="lab-ticker" aria-live="polite">
      {format(shown)}
    </span>
  );
}

export function SpotlightCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    setPosition({
      x: ((event.clientX - box.left) / box.width) * 100,
      y: ((event.clientY - box.top) / box.height) * 100,
    });
  };
  return (
    <div
      className={`lab-spotlight ${className}`}
      onPointerMove={onPointerMove}
      style={{ '--spot-x': `${position.x}%`, '--spot-y': `${position.y}%` } as CSSProperties}
    >
      {children}
    </div>
  );
}

export type Slide = { id: string; title: string; description: string; tone: string };

/** Distance que parcourrait un élément lancé à `velocity` px/s, avec la décélération du défilement d'Apple. */
function project(velocity: number, rate = 0.998) {
  return ((velocity / 1000) * rate) / (1 - rate);
}

/** Résistance progressive au-delà d'un bord : plus on tire, moins l'élément suit. */
function rubberband(overshoot: number, dimension: number, constant = 0.55) {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

type CarouselGesture = { pointerId: number; startX: number; samples: { x: number; t: number }[] };

export function Carousel({ slides, label }: { slides: Slide[]; label: string }) {
  const [index, setIndex] = useState(0);
  // Décalage en px pendant le geste (null hors geste) et durée du retour, calée sur la vitesse du doigt.
  const [drag, setDrag] = useState<number | null>(null);
  const [settle, setSettle] = useState<number | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<CarouselGesture | null>(null);
  const last = slides.length - 1;
  const current = slides[index];
  if (!current) return null;
  const width = () => viewportRef.current?.clientWidth || 1;
  const go = (next: number) => {
    setSettle(null);
    setIndex(Math.max(0, Math.min(last, next)));
  };
  // Aux deux bouts, la piste résiste au lieu de boucler vers l'autre extrémité.
  const resist = (dx: number) => {
    if (index === 0 && dx > 0) return rubberband(dx, width());
    if (index === last && dx < 0) return -rubberband(-dx, width());
    return dx;
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    // Un second doigt posé pendant le geste est ignoré : sinon la piste saute sous lui.
    if (event.button !== 0 || gesture.current) return;
    const track = trackRef.current;
    if (!track) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    // Saisie en plein mouvement : on repart de la position affichée, sans saut.
    const shown = new DOMMatrixReadOnly(getComputedStyle(track).transform).m41;
    const caught = shown + index * width();
    gesture.current = {
      pointerId: event.pointerId,
      startX: event.clientX - caught,
      samples: [{ x: event.clientX, t: event.timeStamp }],
    };
    setSettle(null);
    setDrag(caught);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId) return;
    active.samples = [...active.samples, { x: event.clientX, t: event.timeStamp }].filter(
      sample => event.timeStamp - sample.t <= 100,
    );
    setDrag(resist(event.clientX - active.startX));
  };
  const release = (event: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const active = gesture.current;
    if (!active || active.pointerId !== event.pointerId) return;
    gesture.current = null;
    const dx = event.clientX - active.startX;
    const first = active.samples[0];
    const elapsed = first ? event.timeStamp - first.t : 0;
    const velocity = !cancelled && first && elapsed > 0 ? ((event.clientX - first.x) / elapsed) * 1000 : 0;
    // Cible choisie d'après le point où le geste mènerait, pas d'après le point de relâche.
    const step = cancelled ? 0 : Math.max(-1, Math.min(1, Math.round(-(dx + project(velocity)) / width())));
    const target = Math.max(0, Math.min(last, index + step));
    // Passage de relais : la courbe --ease-out démarre à environ 4,5 fois sa vitesse moyenne ;
    // on choisit la durée pour qu'elle reparte à la vitesse du doigt.
    const remaining = Math.abs((index - target) * width() - resist(dx));
    const handoff = Math.abs(velocity) > 50 && !prefersReducedMotion();
    setSettle(handoff ? Math.max(180, Math.min(500, ((4.5 * remaining) / Math.abs(velocity)) * 1000)) : null);
    setIndex(target);
    setDrag(null);
  };
  return (
    <section className="lab-carousel" aria-roledescription="carrousel" aria-label={label}>
      <div
        ref={viewportRef}
        className={`lab-carousel-viewport ${drag !== null ? 'is-dragging' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={event => release(event, false)}
        onPointerCancel={event => release(event, true)}
      >
        <div
          ref={trackRef}
          className="lab-carousel-track"
          style={{
            transform: `translateX(calc(${-index * 100}% + ${drag ?? 0}px))`,
            transition: drag !== null ? 'none' : settle ? `transform ${settle}ms var(--ease-out)` : undefined,
          }}
        >
          {slides.map((slide, slideIndex) => (
            <div
              key={slide.id}
              className="lab-slide"
              role="group"
              aria-roledescription="diapositive"
              aria-label={`${slideIndex + 1} sur ${slides.length}`}
              aria-hidden={slideIndex !== index}
              style={{ '--slide-tone': slide.tone } as CSSProperties}
            >
              <strong>{slide.title}</strong>
              <p>{slide.description}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="lab-carousel-controls">
        <button
          type="button"
          className="icon-button"
          aria-label="Diapositive précédente"
          disabled={index === 0}
          onClick={() => go(index - 1)}
        >
          <ChevronLeft size={18} />
        </button>
        <div className="lab-dots">
          {slides.map((slide, dotIndex) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`Aller à la diapositive ${dotIndex + 1}`}
              aria-current={dotIndex === index}
              className={dotIndex === index ? 'active' : ''}
              onClick={() => go(dotIndex)}
            />
          ))}
        </div>
        <button
          type="button"
          className="icon-button"
          aria-label="Diapositive suivante"
          disabled={index === last}
          onClick={() => go(index + 1)}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </section>
  );
}

export function CompareSlider({
  before,
  after,
  label,
}: {
  before: ReactNode;
  after: ReactNode;
  label: string;
}) {
  const [split, setSplit] = useState(50);
  return (
    <div className="lab-compare" style={{ '--split': `${split}%` } as CSSProperties}>
      <div className="lab-compare-layer lab-compare-after">{after}</div>
      <div className="lab-compare-layer lab-compare-before" aria-hidden="true">
        {before}
      </div>
      <span className="lab-compare-handle" aria-hidden="true" />
      <input
        type="range"
        min="0"
        max="100"
        value={split}
        aria-label={label}
        aria-valuetext={`${split} % avant`}
        onChange={event => setSplit(Number(event.target.value))}
      />
    </div>
  );
}
