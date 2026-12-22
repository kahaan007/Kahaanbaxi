/**
 * Pre-rendered 550ms Web Audio asset for the one-time hero gradient burst:
 * a soft rounded electronic thump followed by a delicate high-frequency shimmer.
 * Safe to import during SSR; respects browser autoplay restrictions.
 */

const SAMPLE_RATE = 44_100;
const DURATION_SECONDS = 0.56;

let audioCtx: AudioContext | null = null;
let cachedBuffer: AudioBuffer | null = null;
let hasPlayedOnce = false;

function getAudioContext(): AudioContext | null {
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

/**
 * Pre-synthesizes the 560ms thump + crystalline shimmer into an AudioBuffer
 * so playback starts with zero latency on trigger.
 */
export function preloadHeroBurstAudio(): void {
  const ctx = getAudioContext();
  if (!ctx || cachedBuffer) return;

  const length = Math.floor(SAMPLE_RATE * DURATION_SECONDS);
  const buffer = ctx.createBuffer(1, length, SAMPLE_RATE);
  const data = buffer.getChannelData(0);

  let phaseThump = 0;
  let phaseHarmonic = 0;
  let phaseC7 = 0;
  let phaseE7 = 0;
  let phaseG7 = 0;
  let hpPrevIn = 0;
  let hpPrevOut = 0;

  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    let sample = 0;

    // 1. Subtle rounded electronic thump (0ms -> 140ms)
    if (t < 0.14) {
      const envAttack = Math.min(1, t / 0.006);
      const envDecay = Math.exp(-t * 28);
      const env = envAttack * envDecay;

      const freq = 48 + (132 - 48) * Math.exp(-t * 32);
      phaseThump += (2 * Math.PI * freq) / SAMPLE_RATE;
      phaseHarmonic += (2 * Math.PI * freq * 2) / SAMPLE_RATE;

      sample += (Math.sin(phaseThump) * 0.13 + Math.sin(phaseHarmonic) * 0.025) * env;
    }

    // 2. Delicate crystalline high-frequency shimmer (45ms -> 560ms)
    if (t >= 0.045) {
      const st = t - 0.045;
      const shimmerAttack = Math.min(1, st / 0.055);
      const shimmerDecay = Math.exp(-st * 6.8);
      const shimmerEnv = shimmerAttack * shimmerDecay;

      phaseC7 += (2 * Math.PI * 2093.0) / SAMPLE_RATE;
      phaseE7 += (2 * Math.PI * 2637.02) / SAMPLE_RATE;
      phaseG7 += (2 * Math.PI * 3135.96) / SAMPLE_RATE;

      const tones =
        Math.sin(phaseC7) * 0.016 +
        Math.sin(phaseE7) * 0.013 +
        Math.sin(phaseG7) * 0.011;

      // Airy high-passed breath texture
      const white = Math.random() * 2 - 1;
      const hp = 0.85 * (hpPrevOut + white - hpPrevIn);
      hpPrevIn = white;
      hpPrevOut = hp;

      sample += (tones + hp * 0.01) * shimmerEnv;
    }

    data[i] = Math.max(-0.9, Math.min(0.9, sample));
  }

  cachedBuffer = buffer;
}

/** Unlocks the shared AudioContext on a user gesture without playing anything. */
export function unlockHeroBurstAudio(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {
      // Autoplay policy may keep audio suspended until a direct click/tap.
    });
  }
}

/**
 * Plays the preloaded burst sound once per page load if the AudioContext is
 * running (respecting browser autoplay restrictions) and not muted.
 */
export function playHeroBurstOnce(muted: boolean): boolean {
  if (hasPlayedOnce || muted) return false;

  const ctx = getAudioContext();
  if (!ctx) return false;
  if (!cachedBuffer) preloadHeroBurstAudio();
  if (!cachedBuffer || ctx.state !== "running") return false;

  hasPlayedOnce = true;
  const source = ctx.createBufferSource();
  source.buffer = cachedBuffer;
  source.connect(ctx.destination);
  source.start(ctx.currentTime);
  return true;
}

/**
 * Attempts to resume a suspended AudioContext (e.g. inside a user gesture)
 * and plays the preloaded burst sound once if it hasn't played yet.
 */
export async function unlockAndPlayHeroBurst(muted: boolean): Promise<boolean> {
  if (hasPlayedOnce || muted) return false;

  const ctx = getAudioContext();
  if (!ctx) return false;
  if (!cachedBuffer) preloadHeroBurstAudio();

  if (ctx.state === "suspended") {
    try {
      await ctx.resume();
    } catch {
      return false;
    }
  }

  return playHeroBurstOnce(muted);
}
