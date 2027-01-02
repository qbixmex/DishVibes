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
 * Unlocks the browser `AudioContext` so notification sounds can play later.
 *
 * Browsers keep the `AudioContext` suspended until the page receives a user
 * gesture, so call this from a pointer or key handler. The context is created
 * once and cached for the lifetime of the module. Silent no-op when there is no
 * window (server rendering), when Web Audio is unavailable, or when resuming
 * fails or is rejected.
 *
 * @returns This helper only touches the browser audio context.
 *
 * @example
 * <button type="button" onClick={() => unlockNotificationSound()}>
 *   Enable order sounds
 * </button>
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
 *
 * Client-only and browser-only. When the shared `AudioContext` is suspended it
 * tries to resume it first and plays the chime on success, swallowing the
 * rejection; if Web Audio is unavailable or the context is closed it silently
 * does nothing. Call `unlockNotificationSound` from a user gesture to avoid the
 * blocked state.
 *
 * @returns This helper only schedules audio playback.
 *
 * @example
 * socket.on('order:new', () => {
 *   playNewOrderSound();
 * });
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
