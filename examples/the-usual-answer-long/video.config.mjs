// Narration settings for the TTS and audio QA scripts. Per-video content lives in src/.
// "Version B" clean-up chain for Javier's cloned voice (approved by Javier).
export const JAVIER_POST =
  'highpass=f=85,afftdn=nr=10:nf=-45,equalizer=f=220:t=q:w=1.2:g=-3.5,equalizer=f=3200:t=q:w=0.9:g=5,' +
  'highshelf=f=8500:g=4,acompressor=threshold=-24dB:ratio=3.5:attack=6:release=100:makeup=3';

export default {
  tts: {
    // 'kokoro' until the author approves the video: drafts and every revision use the local, free
    // voice. Then switch to 'cartesia' (his cloned voice, paid per character) and voice once; from
    // then on only edited lines are re-voiced (see the narration skill, "Kokoro until approved").
    // 'auto': Cartesia when a key is available and the service answers, else Kokoro for the whole
    // language. 'cartesia' fails instead of switching; 'kokoro' stays offline.
    engine: 'kokoro',
    model: 'sonic-3.6-2026-08-27',
    speed: 1,
    // Default Cartesia emotion for every English line (unset = inferred from the text). 'excited'
    // was chosen by ear over neutral, 'enthusiastic' and 'confident' for the cloned voice. A line
    // can override it with say(..., { emotion, speed }): see explainer-script.
    emotion: 'excited',
    // Voice a colon inside a line as a full stop (captions keep the colon): with the cloned voice
    // the word before a colon rises like a question. Part of the voiced text, so of the line cache.
    colonsAsStops: true,
    // Each voice may carry `post`: an ffmpeg -af chain applied to every line right after synthesis
    // (part of the line cache, so changing it re-processes). It must not change a line's length
    // (no atempo, silenceremove, atrim, apad...): word timestamps come from the raw audio.
    voices: {
      // Javier's own cloned voice. His mic is weak, so the clone goes through "version B":
      // rumble cut, light denoise, less boom, more presence and air, gentle compression.
      // Loudness is left to audio-qa (-16 LUFS). Alternative stock voice: Quentin (en-GB),
      // { id: '5568a7df-e5ab-4442-9fae-2e9ba1b15ad8', language: 'en' } without `post`.
      en: { id: 'b7abe199-5f62-45fd-b77a-d12a1fe80a36', language: 'en', post: JAVIER_POST },
      es: null, // pick a Spanish voice before the first ES version
    },
    kokoro: {
      // 0.9: af_bella at 1.0 read 3.2 words/s on this script, faster than the cloned voice's
      // ~2.9 (house pace), which pushed 13 captions over 17 chars/s. 0.9 matches the house pace.
      speed: 0.9,
      voices: {
        en: { voice: 'af_bella', lang: 'en-us' },
        es: { voice: 'ef_dora', lang: 'es' },
      },
    },
  },
};
