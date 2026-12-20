/**
 * Playful Web Audio API sound effects & Cantonese/Mandarin speech pronunciation helper.
 * Synthesized directly in the browser so zero external audio files are needed.
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(
  ctx: AudioContext,
  freqStart: number,
  freqEnd: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.14
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + Math.min(0.02, duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playCardFlip(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 420, 620, 0, 0.08, 'triangle', 0.09);
}

export function playButtonClick(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 520, 580, 0, 0.06, 'sine', 0.06);
}

export function playCorrect(enabled: boolean, combo = 1) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const shift = Math.min(combo - 1, 5) * 35;
  playTone(ctx, 523.25 + shift, 523.25 + shift, 0, 0.11, 'triangle', 0.14);
  playTone(ctx, 659.25 + shift, 659.25 + shift, 0.08, 0.12, 'triangle', 0.14);
  playTone(ctx, 783.99 + shift, 783.99 + shift, 0.16, 0.22, 'sine', 0.16);
}

export function playWrong(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 310, 240, 0, 0.14, 'triangle', 0.11);
  playTone(ctx, 250, 200, 0.12, 0.18, 'triangle', 0.1);
}

export function playCoin(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 987.77, 987.77, 0, 0.09, 'sine', 0.12);
  playTone(ctx, 1318.51, 1318.51, 0.07, 0.22, 'sine', 0.13);
}

export function playMeow(enabled: boolean, pitch = 1.0) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const base = 560 * pitch;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(base * 0.92, now);
  osc.frequency.exponentialRampToValueAtTime(base * 1.48, now + 0.1);
  osc.frequency.exponentialRampToValueAtTime(base * 1.25, now + 0.22);
  osc.frequency.exponentialRampToValueAtTime(base * 0.85, now + 0.36);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(base * 2.2, now);
  filter.frequency.exponentialRampToValueAtTime(base * 3.1, now + 0.12);
  filter.frequency.exponentialRampToValueAtTime(base * 1.7, now + 0.36);
  filter.Q.setValueAtTime(2.6, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.11, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.07, now + 0.24);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.42);
}

export function playPurr(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  for (let i = 0; i < 3; i++) {
    playTone(ctx, 90, 110, i * 0.16, 0.14, 'triangle', 0.07);
  }
}

export function playFanfare(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(ctx, n, n, idx * 0.09, idx === 3 ? 0.38 : 0.15, 'triangle', 0.14);
  });
  setTimeout(() => playMeow(enabled, 1.18), 320);
}

export function playUnlockCat(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const notes = [587.33, 739.99, 880, 1174.66];
  notes.forEach((n, idx) => {
    playTone(ctx, n, n, idx * 0.08, 0.26, 'sine', 0.13);
  });
  setTimeout(() => playMeow(enabled, 1.26), 280);
}

export function playBadgeChime(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 698.46, 698.46, 0, 0.14, 'sine', 0.12);
  playTone(ctx, 880, 880, 0.08, 0.14, 'sine', 0.12);
  playTone(ctx, 1396.91, 1396.91, 0.17, 0.32, 'sine', 0.13);
}

export function speakChinese(text: string, lang: 'zh-HK' | 'zh-CN' = 'zh-HK') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = 0.86;
    utterance.pitch = 1.1;
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find((v) => v.lang.toLowerCase().includes(lang.toLowerCase()))
      || voices.find((v) => v.lang.toLowerCase().startsWith('zh'));
    if (match) utterance.voice = match;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully ignore if browser blocks speech
  }
}
