/** Small folk-instrument sounds made in the browser (no audio files): trống, mõ, sỏi. */

export type SoundName = "tick" | "soi" | "mo" | "trong" | "dung" | "sai" | "thang";

const KEY = "chu-teu-sound";
const listeners = new Set<() => void>();
let context: AudioContext | null = null;

export function isSoundOn(): boolean {
  try {
    return window.localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundOn(on: boolean): void {
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Private mode: the choice just lasts for this page.
  }
  listeners.forEach((listener) => listener());
}

export function subscribeSound(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function audio(): AudioContext | null {
  if (typeof window === "undefined" || typeof window.AudioContext === "undefined") return null;
  context ??= new window.AudioContext();
  if (context.state === "suspended") void context.resume().catch(() => undefined);
  return context;
}

function tone(
  ac: AudioContext,
  o: { type: OscillatorType; from: number; to?: number; at?: number; dur: number; gain: number },
) {
  const start = ac.currentTime + (o.at ?? 0);
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = o.type;
  osc.frequency.setValueAtTime(o.from, start);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, start + o.dur);
  amp.gain.setValueAtTime(o.gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + o.dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(start);
  osc.stop(start + o.dur + 0.02);
}

function noise(
  ac: AudioContext,
  o: { freq: number; q: number; at?: number; dur: number; gain: number },
) {
  const start = ac.currentTime + (o.at ?? 0);
  const length = Math.max(1, Math.floor(ac.sampleRate * o.dur));
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = o.freq;
  filter.Q.value = o.q;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(o.gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + o.dur);
  source.connect(filter).connect(amp).connect(ac.destination);
  source.start(start);
}

const drum = (ac: AudioContext, at = 0, gain = 0.5) => {
  tone(ac, { type: "sine", from: 150, to: 58, at, dur: 0.32, gain });
  noise(ac, { freq: 240, q: 0.8, at, dur: 0.08, gain: gain * 0.5 });
};
const woodblock = (ac: AudioContext, at = 0, pitch = 820, gain = 0.28) => {
  tone(ac, { type: "triangle", from: pitch, to: pitch * 0.92, at, dur: 0.09, gain });
  noise(ac, { freq: pitch * 2, q: 6, at, dur: 0.03, gain: gain * 0.6 });
};
const pluck = (ac: AudioContext, at: number, pitch: number) =>
  tone(ac, { type: "triangle", from: pitch, at, dur: 0.45, gain: 0.22 });

export function playSound(name: SoundName): void {
  if (typeof window === "undefined" || !isSoundOn()) return;
  const ac = audio();
  if (!ac) return;
  try {
    switch (name) {
      case "tick":
        woodblock(ac, 0, 1150, 0.08);
        break;
      case "soi":
        noise(ac, { freq: 2600, q: 5, dur: 0.05, gain: 0.35 });
        tone(ac, { type: "sine", from: 1900, to: 1300, dur: 0.04, gain: 0.08 });
        break;
      case "mo":
        woodblock(ac);
        break;
      case "trong":
        drum(ac);
        break;
      case "dung":
        pluck(ac, 0, 587);
        pluck(ac, 0.12, 784);
        break;
      case "sai":
        woodblock(ac, 0, 300, 0.24);
        woodblock(ac, 0.14, 250, 0.2);
        break;
      case "thang":
        drum(ac, 0);
        drum(ac, 0.18);
        drum(ac, 0.36, 0.6);
        [523, 587, 698, 784, 1047].forEach((pitch, i) => pluck(ac, 0.5 + i * 0.11, pitch));
        break;
    }
  } catch {
    // Sound is a nicety; never let it break a game.
  }
}
