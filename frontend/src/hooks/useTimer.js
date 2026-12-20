import { useEffect, useState } from "react";

export function useTimer(startTime, gameStatus) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (gameStatus !== "playing" || !startTime) return;

    const interval = setInterval(() => {
      // DABAR - START TIME = milisec / 1000 -> seconds. Floor kad be kablelio skaičius.
      setElapsedSeconds((Date.now() - startTime) / 1000);
    }, 250); // atnaujiname 4x/sek, kad atrodytų sklandu;

    return () => clearInterval(interval);
  }, [startTime, gameStatus]);

  useEffect(() => {
    if (gameStatus === "ready") {
      setElapsedSeconds(0);
    }
  }, [gameStatus]);

  return elapsedSeconds;
}
