import { useEffect, useRef, useState } from 'react';

export default function useCountdown(totalSeconds, onExpire, paused = false) {
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const remainingMs = useRef(totalSeconds * 1000);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  });

  useEffect(() => {
    if (paused) return;

    const endTime = Date.now() + remainingMs.current;
    const timer = setInterval(() => {
      const left = endTime - Date.now();
      remainingMs.current = Math.max(0, left);
      setSecondsLeft(Math.ceil(remainingMs.current / 1000));
      if (left <= 0) {
        clearInterval(timer);
        onExpireRef.current?.();
      }
    }, 500);

    return () => clearInterval(timer);
  }, [paused]);

  return secondsLeft;
}