/**
 * Native Web Audio API 8-Bit Sound Synthesizer for LootWatch Queue Arcade.
 * Zero external .mp3/.wav assets & zero idle CPU overhead (lazily creates AudioContext on demand).
 */

const MUTE_STORAGE_KEY = 'lootwatch_arcade_muted_v1';

let sharedCtx: AudioContext | null = null;
let cachedMuted: boolean | null = null;

export function getArcadeMuted(): boolean {
  if (cachedMuted !== null) return cachedMuted;
  try {
    cachedMuted = localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    cachedMuted = false;
  }
  return cachedMuted;
}

export function setArcadeMuted(muted: boolean): void {
  cachedMuted = muted;
  try {
    localStorage.setItem(MUTE_STORAGE_KEY, muted ? 'true' : 'false');
  } catch {
    // ignore storage limits
  }
}

function getAudioContext(): AudioContext | null {
  if (getArcadeMuted() || typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;

  if (!sharedCtx) {
    sharedCtx = new Ctor();
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const frameCount = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, frameCount, sampleRate);
  const data = buffer.getChannelData(0);
  // 8-bit LFSR-like quantized noise feel
  let hold = 0;
  for (let i = 0; i < frameCount; i++) {
    if (i % 3 === 0) {
      hold = Math.random() * 2 - 1;
    }
    data[i] = hold;
  }
  return buffer;
}

function scheduleTone(
  ctx: AudioContext,
  opts: {
    type: OscillatorType;
    freqStart: number;
    freqEnd?: number;
    startTime: number;
    duration: number;
    gainPeak: number;
  }
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = opts.type;
  osc.frequency.setValueAtTime(opts.freqStart, opts.startTime);
  if (opts.freqEnd !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, opts.freqEnd),
      opts.startTime + opts.duration
    );
  }

  gain.gain.setValueAtTime(0.0001, opts.startTime);
  gain.gain.linearRampToValueAtTime(opts.gainPeak, opts.startTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, opts.startTime + opts.duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(opts.startTime);
  osc.stop(opts.startTime + opts.duration + 0.02);
}

/** Crisp 8-bit UI / ship select / rotate blip */
export function playSelectBlip(pitch = 620): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  scheduleTone(ctx, {
    type: 'square',
    freqStart: pitch,
    freqEnd: pitch * 1.35,
    startTime: now,
    duration: 0.065,
    gainPeak: 0.09,
  });
}

/** Crisp 8-bit Tic-Tac-Toe piece placement blip */
export function playPlacePiece(isX: boolean): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  if (isX) {
    scheduleTone(ctx, {
      type: 'square',
      freqStart: 440,
      startTime: now,
      duration: 0.055,
      gainPeak: 0.1,
    });
    scheduleTone(ctx, {
      type: 'square',
      freqStart: 660,
      startTime: now + 0.05,
      duration: 0.08,
      gainPeak: 0.1,
    });
  } else {
    scheduleTone(ctx, {
      type: 'triangle',
      freqStart: 587,
      startTime: now,
      duration: 0.06,
      gainPeak: 0.14,
    });
    scheduleTone(ctx, {
      type: 'square',
      freqStart: 784,
      startTime: now + 0.055,
      duration: 0.08,
      gainPeak: 0.08,
    });
  }
}

/**
 * Punchy 8-bit retro explosion sound for Battleship HIT:
 * Low-pass filtered noise burst + descending square-wave boom.
 */
export function playHitExplosion(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Low-frequency white noise burst
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = createNoiseBuffer(ctx, 0.4);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1150, now);
  filter.frequency.exponentialRampToValueAtTime(140, now + 0.36);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.24, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

  noiseSrc.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noiseSrc.start(now);
  noiseSrc.stop(now + 0.4);

  // Descending square-wave boom
  scheduleTone(ctx, {
    type: 'square',
    freqStart: 190,
    freqEnd: 36,
    startTime: now,
    duration: 0.32,
    gainPeak: 0.18,
  });
}

/**
 * Crisp 8-bit water splash sound for Battleship MISS:
 * Band-pass filtered noise sweep + rising/falling retro bloop.
 */
export function playWaterSplash(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Filtered noise splash sweep
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = createNoiseBuffer(ctx, 0.28);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(2.6, now);
  filter.frequency.setValueAtTime(900, now);
  filter.frequency.exponentialRampToValueAtTime(2400, now + 0.08);
  filter.frequency.exponentialRampToValueAtTime(480, now + 0.25);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.14, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

  noiseSrc.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noiseSrc.start(now);
  noiseSrc.stop(now + 0.28);

  // Retro water bloop tone
  scheduleTone(ctx, {
    type: 'triangle',
    freqStart: 320,
    freqEnd: 620,
    startTime: now,
    duration: 0.09,
    gainPeak: 0.14,
  });
  scheduleTone(ctx, {
    type: 'triangle',
    freqStart: 620,
    freqEnd: 240,
    startTime: now + 0.085,
    duration: 0.14,
    gainPeak: 0.12,
  });
}

/** Classic 8-bit descending alert tone when a Battleship sinks */
export function playShipSunk(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 440, 349.23, 220];
  notes.forEach((freq, idx) => {
    scheduleTone(ctx, {
      type: 'square',
      freqStart: freq,
      freqEnd: freq * 0.88,
      startTime: now + idx * 0.09,
      duration: 0.11,
      gainPeak: 0.13,
    });
  });

  // Sub-boom punch at end
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = createNoiseBuffer(ctx, 0.34);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(650, now + 0.18);
  filter.frequency.exponentialRampToValueAtTime(95, now + 0.5);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.setValueAtTime(0.2, now + 0.18);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
  noiseSrc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noiseSrc.start(now + 0.18);
  noiseSrc.stop(now + 0.52);
}

/** Retro 8-bit chiptune Victory fanfare */
export function playVictoryFanfare(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const melody: Array<[number, number, number]> = [
    [523.25, 0.0, 0.1],   // C5
    [659.25, 0.1, 0.1],   // E5
    [783.99, 0.2, 0.1],   // G5
    [1046.5, 0.3, 0.18],  // C6
    [783.99, 0.49, 0.1],  // G5
    [1046.5, 0.6, 0.34],  // C6
  ];
  for (const [freq, offset, dur] of melody) {
    scheduleTone(ctx, {
      type: 'square',
      freqStart: freq,
      startTime: now + offset,
      duration: dur,
      gainPeak: 0.11,
    });
    scheduleTone(ctx, {
      type: 'triangle',
      freqStart: freq * 0.5,
      startTime: now + offset,
      duration: dur,
      gainPeak: 0.1,
    });
  }
}

/** Retro 8-bit Defeat jingle */
export function playDefeatJingle(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes: Array<[number, number, number]> = [
    [392.0, 0.0, 0.14],   // G4
    [369.99, 0.15, 0.14], // F#4
    [349.23, 0.3, 0.14],  // F4
    [311.13, 0.45, 0.38], // Eb4
  ];
  for (const [freq, offset, dur] of notes) {
    scheduleTone(ctx, {
      type: 'square',
      freqStart: freq,
      freqEnd: freq * 0.94,
      startTime: now + offset,
      duration: dur,
      gainPeak: 0.11,
    });
  }
}

/** Neutral 8-bit Draw / Stalemate chime */
export function playDrawChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  [440, 392, 440].forEach((freq, i) => {
    scheduleTone(ctx, {
      type: 'square',
      freqStart: freq,
      startTime: now + i * 0.11,
      duration: 0.1,
      gainPeak: 0.09,
    });
  });
}

/** Subtle crisp 8-bit incoming challenge notification chime */
export function playChallengeChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes: Array<[number, number, number]> = [
    [659.25, 0.0, 0.09],  // E5
    [880.0, 0.095, 0.09], // A5
    [1318.5, 0.19, 0.18], // E6
  ];
  for (const [freq, offset, dur] of notes) {
    scheduleTone(ctx, {
      type: 'square',
      freqStart: freq,
      startTime: now + offset,
      duration: dur,
      gainPeak: 0.08,
    });
  }
}

/** 8-Bit Pool: Crisp wooden cue stick strike scaled by shot power (0..1) */
export function playPoolCueStrike(power = 0.7): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const clamped = Math.max(0.2, Math.min(1, power));

  // Crisp chalked tip click
  scheduleTone(ctx, {
    type: 'triangle',
    freqStart: 520 + clamped * 260,
    freqEnd: 140,
    startTime: now,
    duration: 0.055,
    gainPeak: 0.12 + clamped * 0.08,
  });

  // Short filtered noise burst for cue wood snap
  const noiseSrc = ctx.createBufferSource();
  noiseSrc.buffer = createNoiseBuffer(ctx, 0.045);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1400 + clamped * 900, now);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.08 + clamped * 0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
  noiseSrc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noiseSrc.start(now);
  noiseSrc.stop(now + 0.045);
}

let lastPoolClackAt = 0;

/** 8-Bit Pool: Sharp billiard ball-to-ball clack (throttled to prevent clipping on break) */
export function playPoolBallClack(intensity = 0.7): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  if (now - lastPoolClackAt < 0.022) return;
  lastPoolClackAt = now;

  const clamped = Math.max(0.15, Math.min(1, intensity));
  scheduleTone(ctx, {
    type: 'square',
    freqStart: 1550 + clamped * 680,
    freqEnd: 780,
    startTime: now,
    duration: 0.032,
    gainPeak: 0.045 + clamped * 0.065,
  });
  scheduleTone(ctx, {
    type: 'triangle',
    freqStart: 2250 + clamped * 400,
    freqEnd: 1120,
    startTime: now,
    duration: 0.024,
    gainPeak: 0.04 + clamped * 0.05,
  });
}

let lastPoolRailAt = 0;

/** 8-Bit Pool: Cushioned rubber rail bounce thud */
export function playPoolRailBounce(intensity = 0.5): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  if (now - lastPoolRailAt < 0.04) return;
  lastPoolRailAt = now;

  const clamped = Math.max(0.15, Math.min(1, intensity));
  scheduleTone(ctx, {
    type: 'triangle',
    freqStart: 210 + clamped * 90,
    freqEnd: 78,
    startTime: now,
    duration: 0.065,
    gainPeak: 0.06 + clamped * 0.06,
  });
}

/** 8-Bit Pool: Hollow pocket rattle + retro chime on potted object ball */
export function playPoolPocketDrop(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  scheduleTone(ctx, {
    type: 'triangle',
    freqStart: 240,
    freqEnd: 110,
    startTime: now,
    duration: 0.08,
    gainPeak: 0.13,
  });
  scheduleTone(ctx, {
    type: 'square',
    freqStart: 587.33, // D5
    startTime: now + 0.06,
    duration: 0.08,
    gainPeak: 0.08,
  });
  scheduleTone(ctx, {
    type: 'square',
    freqStart: 880.0, // A5
    startTime: now + 0.14,
    duration: 0.14,
    gainPeak: 0.09,
  });
}

/** 8-Bit Pool: Descending foul buzz when cue ball scratches */
export function playPoolScratch(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  scheduleTone(ctx, {
    type: 'sawtooth',
    freqStart: 310,
    freqEnd: 160,
    startTime: now,
    duration: 0.16,
    gainPeak: 0.09,
  });
  scheduleTone(ctx, {
    type: 'sawtooth',
    freqStart: 210,
    freqEnd: 110,
    startTime: now + 0.17,
    duration: 0.22,
    gainPeak: 0.09,
  });
}

// =========================================================================
// 8-BIT TETRIS VS & CONNECT 4 SOUND EFFECTS
// =========================================================================

/** 8-Bit Tetris: Crisp subtle lateral tick when shifting a tetromino */
export function playTetrisMove(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  scheduleTone(ctx, {
    type: 'square',
    freqStart: 320,
    freqEnd: 360,
    startTime: now,
    duration: 0.025,
    gainPeak: 0.045,
  });
}

/** 8-Bit Tetris: Quick pitch blip when rotating or holding a tetromino */
export function playTetrisRotate(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  scheduleTone(ctx, {
    type: 'triangle',
    freqStart: 540,
    freqEnd: 740,
    startTime: now,
    duration: 0.042,
    gainPeak: 0.07,
  });
}

/** 8-Bit Tetris: Punchy arcade thud on hard drop */
export function playTetrisHardDrop(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  scheduleTone(ctx, {
    type: 'triangle',
    freqStart: 280,
    freqEnd: 82,
    startTime: now,
    duration: 0.075,
    gainPeak: 0.13,
  });
  scheduleTone(ctx, {
    type: 'square',
    freqStart: 165,
    freqEnd: 95,
    startTime: now,
    duration: 0.04,
    gainPeak: 0.06,
  });
}

/** 8-Bit Tetris: Ascending line-clear chime (special 4-note arpeggio for a 4-line Tetris) */
export function playTetrisLineClear(lines: number): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  if (lines >= 4) {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      scheduleTone(ctx, {
        type: 'square',
        freqStart: freq,
        startTime: now + idx * 0.055,
        duration: idx === notes.length - 1 ? 0.22 : 0.07,
        gainPeak: 0.1,
      });
    });
    return;
  }

  const count = Math.max(1, Math.min(3, lines));
  const baseFreqs = [493.88, 659.25, 783.99];
  for (let i = 0; i < count; i += 1) {
    scheduleTone(ctx, {
      type: 'square',
      freqStart: baseFreqs[i],
      startTime: now + i * 0.05,
      duration: 0.09,
      gainPeak: 0.09,
    });
  }
}

/** 8-Bit Tetris: Urgent two-tone pulse when sending or receiving garbage lines */
export function playTetrisGarbageAttack(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  scheduleTone(ctx, {
    type: 'sawtooth',
    freqStart: 220,
    freqEnd: 150,
    startTime: now,
    duration: 0.08,
    gainPeak: 0.09,
  });
  scheduleTone(ctx, {
    type: 'sawtooth',
    freqStart: 310,
    freqEnd: 195,
    startTime: now + 0.085,
    duration: 0.1,
    gainPeak: 0.095,
  });
}

/** 8-Bit Tetris: Descending glitch when topped out / eliminated */
export function playTetrisEliminated(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  [392, 330, 262, 165].forEach((freq, idx) => {
    scheduleTone(ctx, {
      type: 'sawtooth',
      freqStart: freq,
      freqEnd: freq * 0.85,
      startTime: now + idx * 0.08,
      duration: 0.11,
      gainPeak: 0.09,
    });
  });
}

/** 8-Bit Connect 4: Subtle hover tick when moving over columns */
export function playConnect4ColumnTick(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  scheduleTone(ctx, {
    type: 'square',
    freqStart: 620,
    startTime: now,
    duration: 0.018,
    gainPeak: 0.035,
  });
}

/** 8-Bit Connect 4: Falling whistle sweep + solid plastic slot clink */
export function playConnect4DiscDrop(isPrimaryPlayer = true): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  scheduleTone(ctx, {
    type: 'triangle',
    freqStart: isPrimaryPlayer ? 660 : 560,
    freqEnd: isPrimaryPlayer ? 240 : 210,
    startTime: now,
    duration: 0.08,
    gainPeak: 0.08,
  });
  scheduleTone(ctx, {
    type: 'square',
    freqStart: isPrimaryPlayer ? 440 : 392,
    freqEnd: 190,
    startTime: now + 0.075,
    duration: 0.055,
    gainPeak: 0.11,
  });
}


