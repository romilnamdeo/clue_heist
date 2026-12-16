import { useEffect, useRef, useState } from 'react';

/**
 * Wall-clock anchored countdown timer that remains accurate even when the browser tab
 * becomes inactive or throttled.
 */
export function useVisibilityTimer(options: {
  active: boolean;
  totalSeconds: number;
  startedAt: number;
  onTimeout: () => void;
}): number {
  const { active, totalSeconds, startedAt, onTimeout } = options;
  const firedRef = useRef(false);

  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    if (!active) return totalSeconds;
    const elapsedSec = (Date.now() - startedAt) / 1000;
    return Math.max(0, Math.ceil(totalSeconds - elapsedSec));
  });

  useEffect(() => {
    firedRef.current = false;
    if (!active) {
      setSecondsLeft(totalSeconds);
      return;
    }

    const tick = () => {
      const elapsedSec = (Date.now() - startedAt) / 1000;
      const remaining = Math.max(0, Math.ceil(totalSeconds - elapsedSec));
      setSecondsLeft(remaining);
      if (remaining <= 0 && !firedRef.current) {
        firedRef.current = true;
        onTimeout();
      }
    };

    tick();
    const interval = window.setInterval(tick, 250);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        tick();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [active, startedAt, totalSeconds, onTimeout]);

  return secondsLeft;
}
