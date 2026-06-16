// Web Audio API Synthesizer for Telegram-like UI Sound Feedback
// This gives immediate responsive feedback with zero sound assets required (zero dependencies).

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
}

export function playSentSound(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    // Telegram-like high pitch quick pop-shimmer
    osc.type = "sine";
    const now = ctx.currentTime;
    
    // Start at a lower frequency and sweep rapidly higher
    osc.frequency.setValueAtTime(550, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.08);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.start(now);
    osc.stop(now + 0.15);
  } catch (e) {
    console.warn("Audio Context playback failed (user might have not interacted yet):", e);
  }
}

export function playRecvSound(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = "sine";
    const now = ctx.currentTime;
    
    // Low-high sharp chime
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.setValueAtTime(540, now + 0.04);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.start(now);
    osc.stop(now + 0.20);
  } catch (e) {
    console.warn("Audio Context playback failed:", e);
  }
}

export function playPopSound(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = "sine";
    const now = ctx.currentTime;
    
    // High soft popping sound for emojis/stickers
    osc.frequency.setValueAtTime(900, now);
    osc.frequency.exponentialRampToValueAtTime(1400, now + 0.05);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.start(now);
    osc.stop(now + 0.08);
  } catch (e) {
    console.warn("Audio Context playback failed:", e);
  }
}

export function playReactionSound(enabled = true) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    
    // Triple twinkle chime
    [600, 750, 950].forEach((freq, i) => {
      const osc = ctx!.createOscillator();
      const gain = ctx!.createGain();

      osc.connect(gain);
      gain.connect(ctx!.destination);

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.05);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.08, now + i * 0.05 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.12);

      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.15);
    });
  } catch (e) {
    console.warn("Audio Context playback failed:", e);
  }
}
