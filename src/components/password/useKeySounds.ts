import { useCallback, useEffect, useRef } from 'react';

export type KeySound = 'type' | 'erase' | 'reveal' | 'accepted';

/** Notes (fréquence en Hz, départ en s). La frappe sonne pareil pour tous les caractères : le son
    ne dit rien de ce qui est tapé. */
const notes: Record<KeySound, [number, number][]> = {
  type: [[1500, 0]],
  erase: [[900, 0]],
  reveal: [
    [700, 0],
    [1050, 0.05],
  ],
  accepted: [
    [660, 0],
    [880, 0.08],
    [1320, 0.16],
  ],
};

/** Petits sons synthétisés, sans fichier à charger. Muets tant que `enabled` est faux. */
export function useKeySounds(enabled: boolean) {
  const context = useRef<AudioContext | null>(null);
  useEffect(
    () => () => {
      void context.current?.close();
      context.current = null;
    },
    [],
  );
  return useCallback(
    (sound: KeySound) => {
      if (!enabled || typeof AudioContext === 'undefined') return;
      const audio = (context.current ??= new AudioContext());
      for (const [frequency, delay] of notes[sound]) {
        const start = audio.currentTime + delay;
        const length = sound === 'accepted' ? 0.18 : 0.04;
        const oscillator = audio.createOscillator();
        const volume = audio.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        volume.gain.setValueAtTime(0.05, start);
        volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
        oscillator.connect(volume).connect(audio.destination);
        oscillator.start(start);
        oscillator.stop(start + length);
      }
    },
    [enabled],
  );
}
