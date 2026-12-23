import { useEffect, useState } from "react";

const RESEND_DELAY_MS = 30_000;

/* F10-AC2: a new link can be asked for 30 seconds after the last one; `restart` starts the wait again. */
export function useResendDelay() {
  const [round, setRound] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setReady(true);
    }, RESEND_DELAY_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [round]);

  function restart() {
    setReady(false);
    setRound((value) => value + 1);
  }

  return { ready, restart };
}
