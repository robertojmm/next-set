const BEEPS = [
  { startsAt: 0, frequency: 880 },
  { startsAt: 0.25, frequency: 880 },
  { startsAt: 0.5, frequency: 1320 },
];
const LENGTH = 0.18;
const VOLUME = 0.4;

let context: AudioContext | undefined;

export function allowBeep(): void {
  context ??= new AudioContext();
  context.resume().catch(() => {});
}

export async function beep(): Promise<void> {
  if (!context) {
    return;
  }

  await context.resume();

  for (const { startsAt, frequency } of BEEPS) {
    playTone(context, context.currentTime + startsAt, frequency);
  }
}

function playTone(audio: AudioContext, startsAt: number, frequency: number): void {
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0, startsAt);
  gain.gain.linearRampToValueAtTime(VOLUME, startsAt + 0.01);
  gain.gain.setValueAtTime(VOLUME, startsAt + LENGTH - 0.03);
  gain.gain.linearRampToValueAtTime(0, startsAt + LENGTH);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(startsAt);
  oscillator.stop(startsAt + LENGTH);
}
