let audioContext: AudioContext | null = null;

type AudioContextWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

const getAudioContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null;

  const AudioContextClass =
    window.AudioContext ??
    (window as AudioContextWindow).webkitAudioContext;

  if (!AudioContextClass) return null;

  if (!audioContext) {
    audioContext = new AudioContextClass();
  }

  return audioContext;
};

const playTone = (
  context: AudioContext,
  frequency: number,
  startAt: number,
  duration: number,
): void => {
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(frequency, startAt);

  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(0.2, startAt + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

  oscillator.connect(gain);
  gain.connect(context.destination);

  oscillator.start(startAt);
  oscillator.stop(startAt + duration + 0.02);
};

const playChime = (context: AudioContext): void => {
  const now = context.currentTime;

  playTone(context, 880, now, 0.12);
  playTone(context, 1174.66, now + 0.14, 0.18);
};

/**
 * Browsers keep the AudioContext suspended until the page receives a user
 * gesture. Call this from a pointer/key handler to unlock the sound.
 */
export const unlockNotificationSound = (): void => {
  const context = getAudioContext();

  if (!context || context.state === 'closed') return;

  if (context.state === 'suspended') {
    void context.resume().catch(() => {});
  }
};

/**
 * Plays the two-tone chime used when a new order arrives.
 * Silently does nothing when Web Audio is unavailable or still blocked.
 */
export const playNewOrderSound = (): void => {
  const context = getAudioContext();

  if (!context || context.state === 'closed') return;

  if (context.state === 'suspended') {
    void context
      .resume()
      .then(() => playChime(context))
      .catch(() => {});
    return;
  }

  playChime(context);
};
