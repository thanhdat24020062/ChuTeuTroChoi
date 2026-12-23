import { expect, it, vi, afterEach } from "vitest";
import {
  mountMusic,
  setMusic,
  musicOn,
  setTheatreAct,
  setTheatreMusic,
  theatreMusicOn,
  getVolumes,
  setVolume,
  setSoundOn,
  isSoundOn,
  defaultVolumes,
} from "../lib/sound";

afterEach(() => vi.unstubAllGlobals());

it("remembers independent levels and keeps them on mute and reload", () => {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  });
  const release = mountMusic();
  expect(getVolumes()).toEqual(defaultVolumes);
  setVolume("music", 21);
  setVolume("effects", 0);
  setVolume("voice", 80);
  setSoundOn(false);
  release();
  const restore = mountMusic();
  expect(isSoundOn()).toBe(false);
  setSoundOn(true);
  expect(getVolumes()).toEqual({ music: 21, effects: 0, voice: 80 });
  setVolume("voice", NaN);
  setVolume("music", 125);
  expect(getVolumes()).toEqual({ music: 100, effects: 0, voice: 80 });
  restore();
});

it("keeps music off after changing volume, focus, master mute or reopening the app", () => {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  });
  const release = mountMusic();
  setMusic(true);
  expect(musicOn()).toBe(true);
  setMusic(false);
  setSoundOn(false);
  setSoundOn(true);
  setVolume("music", 75);
  document.dispatchEvent(new Event("visibilitychange"));
  document.dispatchEvent(new Event("pointerdown"));
  expect(musicOn()).toBe(false);
  release();
  const cleanup = mountMusic();
  expect(musicOn()).toBe(false);
  expect(getVolumes().music).toBe(75);
  cleanup();
});

it("honors music changes from other tabs and removes the listener on cleanup", () => {
  const release = mountMusic();
  const change = (value: string) =>
    window.dispatchEvent(new StorageEvent("storage", { key: "teu-flute", newValue: value }));
  change("on");
  expect(musicOn()).toBe(true);
  change("off");
  expect(musicOn()).toBe(false);
  release();
  change("on");
  expect(musicOn()).toBe(false);
});

it("keeps the water theatre exclusive, including pauses and a muted curtain call", () => {
  // Each music bus has one direct connection to the destination.
  const outputs = new Set<object>();
  const param = {
    value: 0,
    setValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
  };
  const destination = {};
  const node = () => ({
    gain: { ...param },
    frequency: { ...param },
    Q: { ...param },
    detune: { ...param },
    delayTime: { ...param },
    connect(other: object) {
      if (other === destination) outputs.add(this);
      return other;
    },
    disconnect() {
      outputs.delete(this);
    },
    setPeriodicWave: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
  });
  vi.stubGlobal(
    "AudioContext",
    class {
      currentTime = 0;
      destination = destination;
      createGain = node;
      createDelay = node;
      createBiquadFilter = node;
      createPeriodicWave = vi.fn();
      createOscillator = node;
    },
  );
  const release = mountMusic();
  try {
    setMusic(true);
    const original = [...outputs][0];
    expect(outputs.size).toBe(1);
    setTheatreAct(0);
    expect(outputs.has(original!)).toBe(false);
    expect(outputs.size).toBe(1);
    setTheatreAct("paused");
    document.dispatchEvent(new Event("pointerdown"));
    expect(outputs.size).toBe(0);
    setTheatreAct(1);
    setTheatreMusic(false);
    expect(musicOn()).toBe(true);
    setTheatreAct(2);
    expect(theatreMusicOn()).toBe(false);
    expect(outputs.size).toBe(0);
    setTheatreAct(null);
    expect(outputs.size).toBe(1);
    setTheatreAct(0);
    setTheatreMusic(true);
    setMusic(false);
    expect(outputs.size).toBe(1);
    setTheatreAct(null);
    expect(outputs.size).toBe(0);
  } finally {
    setTheatreAct(null);
    setMusic(false);
    release();
  }
});
