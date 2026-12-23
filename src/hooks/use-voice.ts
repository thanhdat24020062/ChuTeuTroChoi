import { useState, useEffect, useRef } from "react";
import { duckMusic, subscribeSound, getVolumes, isSoundOn } from "@/lib/sound";
let stopActive: (() => void) | undefined;
export function silenceVoice() {
  stopActive?.();
}
export function useVoice(src: string) {
  const player = useRef<HTMLAudioElement | null>(null);
  const release = useRef<(() => void) | undefined>(undefined);
  const [speaking, setSpeaking] = useState(false),
    [error, setError] = useState(false);
  function stop() {
    const a = player.current;
    if (!a) return;
    release.current?.();
    release.current = undefined;
    player.current = null;
    stopActive = undefined;
    a.onended = a.onerror = null;
    a.pause();
    a.removeAttribute("src");
    a.load();
    duckMusic(false);
    setSpeaking(false);
  }
  useEffect(() => {
    function hide() {
      if (document.hidden) stop();
    }
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      stop();
    };
  }, [src]);
  function play() {
    if (player.current) {
      stop();
      return;
    }
    silenceVoice();
    setError(false);
    const a = new Audio();
    player.current = a;
    stopActive = stop;
    function failed() {
      if (player.current === a) {
        stop();
        setError(true);
      }
    }
    a.onended = stop;
    a.onerror = failed;
    function adjustVoice() {
      a.volume = getVolumes().voice / 100;
      a.muted = !isSoundOn() || !getVolumes().voice;
    }
    release.current = subscribeSound(adjustVoice);
    adjustVoice();
    a.src = src;
    setSpeaking(true);
    duckMusic(true);
    void a.play().catch(failed);
  }
  return { play, speaking, error, stop };
}
