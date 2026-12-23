import { useCallback, useEffect, useRef, useState } from "react";
import { errorCue, exampleCue, type Cue } from "@/lib/teu-feedback";

const key = "teu-hints-muted";
type Message = { kind: Cue["kind"]; text: string };

export function useTeuFeedback() {
  const [muted, setMuted] = useState(false);
  const [visible, setVisible] = useState<Message | null>(null);
  const [last, setLast] = useState<Message | null>(null);
  const [error, setError] = useState("");
  const mutedRef = useRef(false);
  const final = useRef(false);
  const previous = useRef(new Map<Cue["kind"], string>());
  const repeat = useRef(new Map<string, number>());
  const pending = useRef<number | undefined>(undefined);
  const expiry = useRef<number | undefined>(undefined);

  useEffect(() => {
    try {
      mutedRef.current = localStorage.getItem(key) === "1";
      setMuted(mutedRef.current);
    } catch {
      /* Session only. */
    }
    return () => {
      window.clearTimeout(pending.current);
      window.clearTimeout(expiry.current);
    };
  }, []);

  const close = useCallback(() => {
    window.clearTimeout(expiry.current);
    window.clearTimeout(pending.current);
    setVisible(null);
  }, []);
  const display = useCallback(
    (message: Message) => {
      close();
      setVisible({ ...message });
      expiry.current = window.setTimeout(() => setVisible(null), 4500);
    },
    [close],
  );
  const say = useCallback(
    (cue: Cue | null) => {
      if (!cue || final.current) return;
      const { kind, lines } = cue;
      final.current = kind === "win" || kind === "loss" || kind === "draw";
      const lastLine = previous.current.get(kind) ?? "";
      const text = lines[(lines.indexOf(lastLine) + 1) % lines.length] ?? lines[0];
      previous.current.set(kind, text);
      const message = { kind, text };
      setLast(message);
      if (!mutedRef.current) display(message);
      else close();
    },
    [display, close],
  );

  const mistake = useCallback(
    (reason: string, target: string) => {
      if (final.current) return;
      const cue = errorCue(reason, target);
      const now = Date.now();
      const since = repeat.current.get(reason);
      setError(cue.lines[0]);
      window.clearTimeout(pending.current);
      if (since === undefined) {
        repeat.current.set(reason, now);
        say(cue);
        return;
      }
      const invite = () => {
        repeat.current.set(reason, Date.now());
        say(exampleCue);
      };
      const wait = 5000 - (now - since);
      if (wait <= 0) invite();
      else if (!mutedRef.current) pending.current = window.setTimeout(invite, wait);
    },
    [say],
  );

  const clearError = useCallback(() => {
    if (!repeat.current.size) return;
    repeat.current.clear();
    close();
    setError("");
    setLast(null);
  }, [close]);
  const reset = useCallback(() => {
    close();
    repeat.current.clear();
    final.current = false;
    setLast(null);
    setError("");
  }, [close]);
  function toggle() {
    close();
    mutedRef.current = !mutedRef.current;
    setMuted(mutedRef.current);
    try {
      localStorage.setItem(key, mutedRef.current ? "1" : "0");
    } catch {
      /* Session only. */
    }
  }

  return {
    visible,
    last,
    muted,
    error,
    say,
    mistake,
    clearError,
    reset,
    close,
    toggle,
    reopen: () => last && display(last),
  };
}
