export type VoiceSource = () => Promise<{ level: () => number; stop: () => void }>;

/** The real microphone. Pass a function to get the recording. */
export const microphone =
  (onClip?: (clip: Blob) => void): VoiceSource =>
  async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const audio = new AudioContext(),
      ear = audio.createAnalyser(),
      wave = new Uint8Array(1024);
    ear.fftSize = 1024;
    audio.createMediaStreamSource(stream).connect(ear);
    const parts: Blob[] = [],
      tape = onClip && new MediaRecorder(stream);
    if (tape) {
      tape.ondataavailable = (e) => parts.push(e.data);
      tape.onstop = () => onClip?.(new Blob(parts, { type: tape.mimeType }));
      tape.start();
    }
    return {
      level() {
        ear.getByteTimeDomainData(wave);
        return Math.min(1, Math.sqrt(wave.reduce((sum, v) => sum + (v / 128 - 1) ** 2, 0) / wave.length) * 4);
      },
      stop() {
        if (tape?.state === "recording") tape.stop();
        stream.getTracks().forEach((t) => t.stop());
        void audio.close();
      },
    };
  };

export const BAR = 3,
  GAP = 3,
  EVERY = 55;

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export const cantHear = (e: unknown) =>
  e instanceof DOMException && e.name === "NotAllowedError" ? "Allow the microphone to record" : "No microphone found";
