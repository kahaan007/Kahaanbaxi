/**
 * Subtle synthesized card-deck sounds via the Web Audio API.
 * Zero external audio assets; safe to call during SSR (no-ops outside the browser).
 */

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let lastTickAt = 0;
let lastChimeAt = 0;

const TICK_COOLDOWN_MS = 75;
const CHIME_COOLDOWN_MS = 350;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.04));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

/** Creates or resumes the AudioContext following a user gesture. */
export function unlockDeckAudio() {
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {
      // Autoplay policies may keep context suspended until the next gesture.
    });
  }
}

/**
 * Soft matte card detent: a brief band-passed paper tick layered with a gentle
 * low-mid body thump. Slightly raises in pitch as you progress through the deck.
 */
export function playCardTick(index: number, total: number) {
  const nowMs = performance.now();
  if (nowMs - lastTickAt < TICK_COOLDOWN_MS) return;

  const ctx = getContext();
  if (!ctx || ctx.state !== "running") return;

  lastTickAt = nowMs;
  const now = ctx.currentTime;
  const progress = total > 1 ? Math.min(1, Math.max(0, index / (total - 1))) : 0;

  // 1. Short band-passed noise burst (matte cardstock texture)
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(860 + progress * 280, now);
  filter.Q.setValueAtTime(2.4, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.045, now + 0.004);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.04);

  // 2. Subtle low-mid thump (tactile detent body)
  const osc = ctx.createOscillator();
  osc.type = "sine";
  const baseFreq = 195 + progress * 48;
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.56, now + 0.036);

  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(0.0001, now);
  oscGain.gain.exponentialRampToValueAtTime(0.038, now + 0.003);
  oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);

  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.042);
}

/**
 * Quiet warm harmonic chime played when the last card arrives and the donut completes.
 */
export function playDeckComplete() {
  const nowMs = performance.now();
  if (nowMs - lastChimeAt < CHIME_COOLDOWN_MS) return;

  const ctx = getContext();
  if (!ctx || ctx.state !== "running") return;

  lastChimeAt = nowMs;
  const now = ctx.currentTime;

  const tones = [
    { freq: 587.33, peak: 0.052, duration: 0.36 }, // D5 fundamental
    { freq: 880.0, peak: 0.015, duration: 0.24 }, // A5 gentle harmonic
  ];

  for (const tone of tones) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(tone.freq, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(tone.peak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + tone.duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + tone.duration + 0.02);
  }
}
