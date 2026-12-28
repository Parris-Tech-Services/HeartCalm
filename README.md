# HeartCalm

A lightweight web app for **calming support, palpitation episode logging, breathing guidance and safer escalation prompts**.

Live app: <https://heart-calm-vert.vercel.app>

> **Not a diagnostic tool or medical device.** HeartCalm does not interpret ECGs or heart rhythms, diagnose arrhythmias, declare an episode benign/safe, or replace urgent medical assessment.

## What it is for

- a guided “palpitations now” flow;
- red-flag and same-day escalation prompts;
- episode timing and structured symptom/context logging;
- gentle breathing/relaxation support;
- trends and GP-ready summaries;
- anti-spiral/repeated-checking guardrails;
- privacy-conscious local data controls.

See [`docs/upgrade-ideas.md`](docs/upgrade-ideas.md) for the detailed implementation history and safety design.

## Related health apps

HeartCalm is one part of a broader health toolkit:

- **Health Reference / ColdFluApp** — evidence, first aid, family health, medicines, learning resources and quizzes: <https://github.com/joshualparris/ColdFluApp>
- **HealthLens** — private analysis of wearable exports, pathology reports and health data: <https://github.com/joshualparris/HealthLens> · <https://health-lens-rust.vercel.app>

The boundary is intentional: HeartCalm helps during/after an episode; Health Reference explains reviewed health evidence; HealthLens handles private personal data. Cross-linking does not imply automatic transfer of health information.

## Learning-media rule

Educational podcasts or videos may be offered only in calm/learning areas. They must **not** distract from an active palpitation, red-flag check, emergency guidance or help-now flow. See [`podcasttodo.md`](podcasttodo.md).

## Development

This is a small PWA built with HTML/CSS/JavaScript, a service worker and a Node test suite. The repository also contains browser/E2E testing and deployment configuration.

```bash
npm install
npm test
```

For current behavioural and safety details, read the implementation notes in [`docs/upgrade-ideas.md`](docs/upgrade-ideas.md).

## Breathing audio (December 2026)

Sound and voice have independent controls. Soft air, ocean swell, soft bell, warm tone, original tone and silence are available; no browser TTS fallback. Provider clips must be generated once, not on each session. Run `node scripts/generate-breath-voices.mjs` with ELEVENLABS_API_KEY or CARTESIA_API_KEY and CARTESIA_VOICE_ID in a trusted environment. The fixed three cues are saved to audio/breath/; commit approved recordings for offline reuse. Never commit keys. If a clip is absent, the app uses visual cues and reports the missing recording.

The three Naomy ElevenLabs cues were generated and bundled on 28 December 2026 (24 kHz mono MP3). Voice audio by ElevenLabs. Cartesia remains disabled until its recordings are supplied. No live synthesis or API key is needed for the bundled voice.

## Background breathing sessions

Audible sessions render one finite WAV track using the selected phase sounds and bundled ElevenLabs cues, then play through an HTML audio element with Media Session play/pause/stop. Countdown derives from the media playback clock, so throttled JS timers do not drift. Visual-only sessions use elapsed monotonic time. Other apps may take audio focus; resume if interrupted. Android/browser background policies still apply; closing or force-stopping the app is not supported.

## Voice choices and less repetitive guidance

Three Australian ElevenLabs voices: Naomy (calm), Kaia (bedtime), Mick (warm male). Each has two recorded variants for each inhale, hold and exhale cue. Varied alternates phrases by cycle; classic uses the original phrase; sparse and minimal guide every second or third cycle respectively, leaving sound cues independent. All 18 clips are bundled and cached offline; no per-session synthesis. Preview selects a phase and alternates its takes. Generated 15 new recordings using 184 ElevenLabs credits (plus original three previously generated).
