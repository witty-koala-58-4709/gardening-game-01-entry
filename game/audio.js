// audio.js — all sounds are synthesised with WebAudio: short beeps and
// chirps, no audio files. One job: tiny sounds for garden actions.

let audioCtx = null;

function ensureAudio() {
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function playTone(freq, duration, type, volume, slideTo) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + duration);
  gain.gain.setValueAtTime(volume || 0.08, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

function soundPlant() { playTone(320, 0.12, 'triangle', 0.08, 480); }
function soundWater() { playTone(900, 0.25, 'sine', 0.05, 420); }
function soundHarvest() { playTone(520, 0.1, 'triangle', 0.09, 780); setTimeout(() => playTone(780, 0.12, 'triangle', 0.09, 1040), 70); }
function soundCoin() { playTone(880, 0.09, 'square', 0.05, 1320); }
function soundError() { playTone(160, 0.15, 'sawtooth', 0.05, 110); }
function soundDayEnd() { playTone(392, 0.18, 'sine', 0.07, 523); setTimeout(() => playTone(523, 0.22, 'sine', 0.07, 659), 140); }
function soundWither() { playTone(220, 0.3, 'sawtooth', 0.05, 90); }
