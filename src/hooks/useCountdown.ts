import { useCallback, useEffect, useRef, useState } from 'react';
import { useSound } from './useSound';

const COUNTDOWN_FROM = 3;

/** The 3-2-1 before a round. Stops by itself when the player leaves the challenge. */
export function useCountdown() {
  const [value, setValue] = useState(COUNTDOWN_FROM);
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const sound = useSound();

  const start = useCallback((onDone: () => void) => {
    clearInterval(intervalRef.current);
    let count = COUNTDOWN_FROM;
    setValue(count);
    sound.playCountdown();

    intervalRef.current = setInterval(() => {
      count--;
      if (count > 0) {
        setValue(count);
        sound.playCountdown();
      } else {
        clearInterval(intervalRef.current);
        onDone();
        sound.playStart();
      }
    }, 1000);
  }, [sound]);

  useEffect(() => () => clearInterval(intervalRef.current), []);

  return { value, start };
}
