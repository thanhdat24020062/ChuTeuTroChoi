/** Small folk-instrument sounds made in the browser (no audio files): trống, mõ, sỏi. */

export type SoundName = "tick" | "soi" | "mo" | "trong" | "dung" | "sai" | "thang";

const KEY = "chu-teu-sound";
const listeners = new Set<() => void>();
let context: AudioContext | null = null;

export const defaultVolumes = { music: 55, effects: 60, voice: 90 };
type Channel = keyof typeof defaultVolumes;
let volumes = defaultVolumes;
let muted = false;
let effects: GainNode | undefined;
const volumeKey = "teu-volumes-v1";

export function getVolumes() {
  return volumes;
}
export function isSoundOn() {
  return !muted;
}

function updateMix() {
  if (effects && context)
    effects.gain.setTargetAtTime(muted ? 0 : volumes.effects / 100, context.currentTime, 0.016);
  level();
  listeners.forEach((listener) => listener());
}
export function setVolume(channel: Channel, value: number) {
  if (!Number.isFinite(value)) return;
  volumes = { ...volumes, [channel]: Math.max(0, Math.min(100, Math.round(value))) };
  try {
    localStorage.setItem(volumeKey, JSON.stringify(volumes));
  } catch {
    /* session only */
  }
  updateMix();
}
function loadMix() {
  try {
    muted = localStorage.getItem(KEY) === "off";
    const saved = JSON.parse(localStorage.getItem(volumeKey) ?? "{}");
    volumes = { ...defaultVolumes };
    for (const key of Object.keys(defaultVolumes) as Channel[]) {
      const value = saved?.[key];
      if (Number.isFinite(value) && value >= 0 && value <= 100) volumes[key] = value;
    }
  } catch {
    /* keep defaults */
  }
  updateMix();
}

function effectBus(ac: AudioContext) {
  if (!effects) {
    effects = ac.createGain();
    effects.gain.value = volumes.effects / 100;
    effects.connect(ac.destination);
  }
  return effects;
}

export function setSoundOn(on: boolean): void {
  muted = !on;
  try {
    window.localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Private mode: the choice just lasts for this page.
  }
  updateMix();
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
  osc.connect(amp).connect(effectBus(ac));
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
  source.connect(filter).connect(amp).connect(effectBus(ac));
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

// Trưa hè. Each eight-beat phrase leaves room for the flute to breathe.
// Entries are [beat, semitones above D4, beats held]. The bass sustains below it.
const melody = [
  [
    [0, 0, 2.4],
    [2.5, 2, 0.8],
    [3.5, 4, 2.9],
  ],
  [
    [0, 7, 1.5],
    [1.5, 4, 1.4],
    [3, 2, 3.5],
  ],
  [
    [0, -3, 1.6],
    [2, 0, 2.1],
    [4.5, 2, 1.6],
    [6, 0, 1.5],
  ],
  [
    [0, -5, 2],
    [2, -3, 1],
    [3, 0, 3.8],
  ],
  [
    [0, 4, 2.2],
    [2.5, 7, 1.6],
    [4.5, 9, 2.5],
  ],
  [
    [0, 7, 2.3],
    [2.5, 4, 1.4],
    [4, 2, 2.8],
  ],
  [
    [0, 2, 1],
    [1, 4, 1.6],
    [3, 2, 1.7],
    [5, -3, 2],
  ],
  [
    [0, -5, 1.5],
    [1.5, -3, 0.9],
    [2.5, 0, 3.4],
  ],
] as const;
// Hội trên mặt nước. Four bars per act, eight pulses per bar.
// A call on the flute, a quick answer for the carp, then the dragon's drum roll.
export const actDuration = 9500;
const theatreScore = [
  [
    [0, 0, 3],
    [3, 2, 1],
    [4, 4, 3],
    [8, 7, 2],
    [10, 9, 2],
    [12, 7, 3],
    [16, 4, 2],
    [18, 7, 2],
    [20, 4, 2],
    [22, 2, 2],
    [24, 0, 6],
  ],
  [
    [0, 4, 2],
    [2, 7, 1],
    [3, 9, 1],
    [4, 7, 2],
    [6, 4, 1],
    [8, 2, 2],
    [10, 4, 1],
    [11, 7, 1],
    [12, 4, 3],
    [16, 7, 2],
    [18, 9, 1],
    [19, 12, 1],
    [20, 9, 2],
    [22, 7, 2],
    [24, 4, 2],
    [26, 2, 2],
    [28, 0, 3],
  ],
  [
    [0, 0, 2],
    [2, 4, 2],
    [4, 7, 2],
    [6, 9, 2],
    [8, 12, 4],
    [12, 9, 2],
    [14, 7, 1],
    [16, 9, 2],
    [18, 7, 2],
    [20, 4, 2],
    [22, 2, 2],
    [24, 7, 2],
    [26, 4, 2],
    [28, 0, 4],
  ],
] as const;
const musicKey = "teu-flute";
const theatreKey = "teu-theatre-music";
let act: number | "paused" | null = null;
let theatreEnabled = true;
export function theatreMusicOn() {
  return theatreEnabled;
}
export function setTheatreMusic(on: boolean) {
  theatreEnabled = on;
  try {
    localStorage.setItem(theatreKey, on ? "on" : "off");
  } catch {
    /* session only */
  }
  syncMusic();
  musicListeners.forEach((fn) => fn());
}
// Even a muted or paused performance owns the music channel until the dialog closes.
export function setTheatreAct(next: typeof act) {
  if (act === next) return;
  stopMusic();
  act = next;
  syncMusic();
}
let bus: GainNode | undefined;
let timer: number | undefined;
// Includes notes queued for later in the phrase and their vibrato oscillators.
const playing = new Set<OscillatorNode>();
function startNote(node: OscillatorNode, start: number, end: number) {
  playing.add(node);
  node.onended = () => playing.delete(node);
  node.start(start);
  node.stop(end);
}
function stopMusic() {
  window.clearInterval(timer);
  timer = undefined;
  bus?.disconnect();
  bus = undefined;
  for (const node of playing) {
    node.onended = null;
    node.stop();
    node.disconnect();
  }
  playing.clear();
}
let enabled = false;
let speaking = false;
let quiet = false;
const musicListeners = new Set<() => void>();
export function subscribeMusic(fn: () => void) {
  musicListeners.add(fn);
  return () => {
    musicListeners.delete(fn);
  };
}
export function musicOn() {
  return enabled;
}
function level() {
  if (bus && context)
    bus.gain.setTargetAtTime(
      ((speaking ? 0.09 : quiet ? 0.4 : 0.86) * volumes.music) / 100,
      context.currentTime,
      0.12,
    );
}
export function duckMusic(on: boolean) {
  speaking = on;
  level();
}
export function softenMusic(on: boolean) {
  quiet = on;
  level();
}
function syncMusic() {
  const active = act === null ? enabled : act !== "paused" && theatreEnabled;
  if (!active || !isSoundOn() || !volumes.music || document.hidden) {
    stopMusic();
    return;
  }
  const ac = audio();
  if (!ac || bus) return;
  const out = ac.createGain();
  bus = out;
  out.gain.value = 0;
  out.connect(ac.destination);
  level();
  let next = ac.currentTime + 0.04,
    bar = 0;
  const step = 0.68;
  const wave = ac.createPeriodicWave(new Float32Array(4), new Float32Array([0, 1, 0.07, 0.021]));
  const silk = ac.createBiquadFilter();
  silk.type = "lowpass";
  silk.frequency.value = 830;
  silk.Q.value = -0.7;
  silk.connect(out);
  // A single quiet reflection, with no feedback loop.
  const echo = ac.createDelay();
  const distant = ac.createGain();
  echo.delayTime.value = 0.37;
  distant.gain.value = 0.17;
  silk.connect(echo).connect(distant).connect(out);
  function note(ctx: AudioContext, t: number, pitch: number, d: number, flute: boolean) {
    const osc = ctx.createOscillator(),
      g = ctx.createGain();
    const hz = 293.665 * 2 ** (pitch / 12);
    if (flute) {
      osc.setPeriodicWave(wave);
      osc.frequency.setValueAtTime(hz * 0.988, t);
      osc.frequency.exponentialRampToValueAtTime(hz, t + 0.15);
      const wobble = ctx.createOscillator(),
        depth = ctx.createGain();
      wobble.frequency.value = 4.3;
      depth.gain.setValueAtTime(0, t);
      depth.gain.linearRampToValueAtTime(5, t + d * 0.72);
      wobble.connect(depth).connect(osc.detune);
      startNote(wobble, t, t + d + 1.4);
    } else osc.frequency.value = hz;
    const peak = flute ? 0.073 : 0.044;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + (flute ? 0.19 : 0.55));
    g.gain.linearRampToValueAtTime(peak * 0.72, t + d * 0.77);
    g.gain.setTargetAtTime(0, t + d * 0.77, 0.29);
    osc.connect(g).connect(silk);
    startNote(osc, t, t + d + 1.4);
  }
  if (typeof act === "number") {
    const beat = actDuration / 32000;
    const start = next;
    const score = theatreScore[act] ?? theatreScore[0];
    for (const [pulse, pitch, length] of score) {
      note(ac, start + pulse * beat, pitch, length * beat, true);
    }
    // The plucked response and drums share the same bus as the melody. A pause
    // must cancel their queued notes too, independent of the game effects.
    const strike = (pulse: number, hz: number, drum: boolean, peak: number) => {
      const at = start + pulse * beat;
      const osc = ac.createOscillator(),
        amp = ac.createGain();
      osc.type = drum ? "sine" : "triangle";
      osc.frequency.setValueAtTime(hz, at);
      if (drum) osc.frequency.exponentialRampToValueAtTime(62, at + 0.18);
      amp.gain.setValueAtTime(0, at);
      amp.gain.linearRampToValueAtTime(peak, at + 0.012);
      amp.gain.exponentialRampToValueAtTime(0.0001, at + (drum ? 0.32 : 0.6));
      osc.connect(amp).connect(silk);
      startNote(osc, at, at + 0.63);
    };
    for (let i = 0; i < 32; i += 4) {
      strike(i, 142, true, i % 8 === 0 ? 0.18 : 0.115);
      strike(i + 2, 146.83 * 2 ** (([0, 7, 4, 7, 9, 7, 4, 0][i / 4] ?? 0) / 12), false, 0.095);
    }
    const accents =
      act === 0
        ? [7, 15, 23]
        : act === 1
          ? [3, 7, 11, 19, 23, 27]
          : [2, 6, 7, 10, 14, 15, 18, 21, 22, 23, 25, 26, 27];
    for (const i of accents) strike(i, 198, true, 0.085);
    return;
  }
  function schedule() {
    if (bus !== out || next > ac!.currentTime + 0.4) return;
    next = Math.max(next, ac!.currentTime + 0.02);
    const phrase = melody[bar % melody.length]!;
    for (const [beat, pitch, length] of phrase)
      note(ac!, next + beat * step, pitch, length * step, true);
    const root = [-12, -17, -15, -12, -12, -17, -15, -12][bar % 8]!;
    note(ac!, next, root, step * 8, false);
    note(ac!, next + step * 2, root + 7, step * 5, false);
    next += step * 8;
    bar++;
  }
  schedule();
  timer = window.setInterval(schedule, 180);
}
export function setMusic(on: boolean) {
  enabled = on;
  if (on && act === null && !isSoundOn()) setSoundOn(true);
  if (on && act === null && !volumes.music) setVolume("music", defaultVolumes.music);
  try {
    localStorage.setItem(musicKey, on ? "on" : "off");
  } catch {
    /* session only */
  }
  syncMusic();
  musicListeners.forEach((fn) => fn());
}
export function mountMusic() {
  loadMix();
  const resume = () => {
    if (enabled || act !== null) syncMusic();
  };
  // Share the switch across tabs. Only a local action should start playback.
  function onStorage(event: StorageEvent) {
    if (event.key === musicKey || event.key === null) {
      enabled = event.newValue === "on";
      if (!enabled && act === null) stopMusic();
      musicListeners.forEach((fn) => fn());
    }
    if (event.key === theatreKey || event.key === null) {
      theatreEnabled = event.newValue !== "off";
      if (act !== null) syncMusic();
      musicListeners.forEach((fn) => fn());
    }
    if (event.key === KEY || event.key === volumeKey || event.key === null) loadMix();
  }
  const release = subscribeSound(syncMusic);
  try {
    enabled = localStorage.getItem(musicKey) === "on";
    theatreEnabled = localStorage.getItem(theatreKey) !== "off";
  } catch {
    /* session only */
  }
  musicListeners.forEach((fn) => fn());
  window.addEventListener("storage", onStorage);
  window.addEventListener("pagehide", stopMusic);
  document.addEventListener("visibilitychange", syncMusic);
  document.addEventListener("pointerdown", resume);
  document.addEventListener("keydown", resume);
  return () => {
    release();
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("pagehide", stopMusic);
    document.removeEventListener("visibilitychange", syncMusic);
    document.removeEventListener("pointerdown", resume);
    document.removeEventListener("keydown", resume);
    enabled = false;
    stopMusic();
  };
}
