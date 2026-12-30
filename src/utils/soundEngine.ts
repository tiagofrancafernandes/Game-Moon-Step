/**
 * Lightweight Web Audio API sound synthesizer for Moon Step.
 * Produces toy-like offline audio feedback with zero external files.
 */

let audioCtx: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(value: boolean) {
    enabled = value;
}

function getContext(): AudioContext | null {
    if (!enabled || typeof window === 'undefined') return null;
    if (!audioCtx) {
        const AudioContextClass =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioContextClass) return null;
        audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
    }
    return audioCtx;
}

function playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0
) {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
}

export const soundEngine = {
    click() {
        playTone(520, 680, 0.07, 'triangle', 0.12);
    },
    remove() {
        playTone(420, 260, 0.09, 'triangle', 0.1);
    },
    step() {
        playTone(300, 420, 0.1, 'sine', 0.1);
    },
    jump() {
        playTone(260, 620, 0.18, 'sine', 0.13);
        playTone(620, 460, 0.12, 'triangle', 0.08, 0.14);
    },
    success() {
        playTone(587.33, 587.33, 0.08, 'sine', 0.1);
        playTone(880, 880, 0.14, 'sine', 0.1, 0.06);
    },
    star() {
        playTone(880, 1174.66, 0.12, 'triangle', 0.13);
        playTone(1318.51, 1567.98, 0.16, 'sine', 0.1, 0.08);
    },
    rover() {
        playTone(200, 740, 0.25, 'sawtooth', 0.07);
        playTone(400, 920, 0.25, 'triangle', 0.08, 0.06);
    },
    teleport() {
        playTone(660, 240, 0.16, 'sine', 0.1);
        playTone(260, 880, 0.18, 'sine', 0.1, 0.12);
    },
    error() {
        playTone(280, 160, 0.14, 'square', 0.07);
        playTone(200, 120, 0.18, 'sawtooth', 0.06, 0.1);
    },
    victory() {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((n, i) => {
            playTone(n, n, 0.22, 'triangle', 0.13, i * 0.1);
        });
    },
};
