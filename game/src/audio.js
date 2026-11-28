// Synthesised sound effects (WebAudio, no audio files): a gobble, a jump
// chirp, a knife whistle, a thud, a "spotted!" sting and an escape jingle.
// The context is created on the first user gesture; staged screenshots stay
// silent, and nothing here touches the network.
export function createSound() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    const c = ensure();
    if (!c || muted) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  return {
    unlock() {
      const c = ensure();
      if (c && c.state === 'suspended') c.resume();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    gobble() {
      tone(520, 0.09, 'square', 0.12, 300);
      setTimeout(() => tone(430, 0.09, 'square', 0.12, 260), 90);
      setTimeout(() => tone(620, 0.12, 'square', 0.12, 340), 180);
    },
    jump() {
      tone(300, 0.16, 'sine', 0.1, 640);
    },
    slide() {
      tone(220, 0.18, 'triangle', 0.08, 120);
    },
    knife() {
      tone(1400, 0.35, 'sine', 0.07, 320);
    },
    thud() {
      tone(120, 0.18, 'sine', 0.22, 50);
      tone(70, 0.22, 'triangle', 0.18, 40);
    },
    pickup() {
      tone(880, 0.08, 'sine', 0.1, 880);
      setTimeout(() => tone(1320, 0.12, 'sine', 0.1, 1320), 70);
    },
    spotted() {
      tone(196, 0.22, 'sawtooth', 0.14, 185);
      tone(233, 0.22, 'sawtooth', 0.14, 220);
    },
    hide() {
      tone(500, 0.1, 'sine', 0.08, 700);
    },
    escaped() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.14, f), i * 110));
    },
    caught() {
      [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.26, 'sawtooth', 0.1, f * 0.94), i * 130));
    },
  };
}
