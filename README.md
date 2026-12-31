# Remotion video templates

**Local setup:** `curl -fsSL https://raw.githubusercontent.com/THEROHAN01/remotion-/main/scripts/setup-local.sh | bash` (clones, installs, checks ffmpeg). Rendered examples are in `out/`.

**Video editing tools:** `bash scripts/setup-video-tools.sh` installs Remotion's deps, faster-whisper and yt-dlp (FFmpeg required). `scripts/transcribe.py <video>` writes word-level captions in Remotion's `Caption` format plus an `.srt`.

**Raw footage:** put source clips in `raw-footages/` and run `node scripts/tag-footage.mjs` to name them `YYYY-MM-DD_name.ext` (recording date) and list them in `raw-footages/footage.json`. The clips aren't committed; see `raw-footages/README.md`.

Props-driven, batch-renderable motion templates. Each one has a Zod schema (editable in the Studio sidebar) and example variants in `data/`.

| Template | Compositions | Storyboard | Example data |
| --- | --- | --- | --- |
| **LaunchPromo** | `LaunchPromo` (9:16) | – | `data/variants.json` |
| **FlashSale** | `FlashSale` (9:16), `FlashSale-Feed` (4:5) | `storyboard/06-flash-sale-countdown.md` | `data/flash-sale.json` |
| **KineticType** | `KineticType` (9:16), `KineticType-Square` (1:1) | `storyboard/01-kinetic-typography-ad.md` | `data/kinetic-type.json` |
| **StatStory** | `StatStory` (16:9), `StatStory-Vertical` (9:16) | `storyboard/07-data-stat-story.md` | `data/stat-story.json` |
| **GrainOpener** | `GrainOpener` (16:9), `GrainOpener-Vertical` (9:16), 24fps | `storyboard/08-grain-texture-opener.md` | `data/grain-opener.json` |

Shared code lives in `src/shared/` (`motion.ts` for springs/eases/helpers, `fonts.ts` for the bundled fonts). Storyboards for the remaining templates are in `storyboard/`.

- **FlashSale**: ticker bands, product drop with a discount stamp, old→new price countdown, deal carousel, flip-clock timer, CTA and code. Prices are formatted for any currency/locale. Product images are paths in `public/` or URLs (`public/products/*.svg` are placeholder illustrations).
- **KineticType**: the `beats` array is the script. Each beat picks a style (`slam`, `stack`, `invert`, `wipe`, `shatter`, `highlight`) and a length; use `/` in the text for line breaks or fragments. Duration = the sum of the beats + the outro.
- **StatStory**: headline with a highlighted phrase, then any mix of `bigNumber`, `bar`, `line` and `iconGrid` slides, then a takeaway. One highlight color against grey context, direct value labels and a source line on every slide. Duration comes from the slide list.
- **GrainOpener**: a 10s textured opener with a 3-2-1 film leader and light leak. Torn paper strips slap on in stop-motion (`stopMotionFps`), 1–3 photos become halftone cutouts taped to the board (`tint` prints one in the accent color), the title is rubber-stamped letter by letter, the subtitle typewrites, and a film burn fades to black. Animated grain and scratches run on top. `seed` changes every torn edge and jitter deterministically. `public/photos/*.svg` are placeholder images; use your own photos via a path or URL.

## Sound effects

Templates can play frame-accurate sound effects from `public/sfx/` (see `public/sfx/CREDITS.md`; CC0 Kenney sounds plus synthesized ones, rebuilt with `scripts/build-sfx.sh`). Turn them on per variant:

```json
"sound": { "sfx": true, "sfxVolume": 0.9 }
```

Leave `sound` out for a silent render. Cues are placed by the template itself (`<Sfx name="…" at={frame} />` from `src/shared/sfx.tsx`), so they stay in sync whatever the text or timing.

| Template | Sound support |
|---|---|
| KineticType | ✅ slam: impact + sub · stack: click per line · invert: thud + sub · wipe: panned whoosh per fragment · shatter: hit + glass break · highlight: ticks + marker swipe · outro: chime, pop, tick |
| LaunchPromo, FlashSale, StatStory, GrainOpener | not yet |

## Voiceover (Cartesia)

Any variant can carry a spoken script, generated with [Cartesia](https://cartesia.ai) text-to-speech.

1. Copy `.env.example` to `.env` and put your key in it: `CARTESIA_API_KEY=...` (`.env` is git-ignored).
2. Add a `voiceover` section to the variant's props:

```json
"voiceover": {
  "voiceId": "e07c00bc-4134-4eae-9ea4-1a55fb45746b",
  "model": "sonic-3",
  "language": "en",
  "speed": 1.05,
  "emotion": "confident",
  "volume": 1,
  "duckSfx": 0.45,
  "lines": [
    { "text": "Hiring engineers takes weeks.", "at": 0.2 },
    { "text": "Not with Emplyify.", "at": 4.0 }
  ]
}
```

- `at` is when the line starts, in seconds. Pick voice IDs from Cartesia's voice library; `speed` (0.6–1.5) and `emotion` apply to sonic-3 models.
- `duckSfx` lowers the sound effects while a voiceover is present (0.45 = 45 % volume).
3. Run `npm run voiceover` (or just `npm run render:all`, which generates missing audio first). Audio is saved to `public/voiceover/<slug>/` and each line gets an `audio` entry written back into the data file. Unchanged lines are never re-generated, so you only pay for edits. A warning is printed if a line runs into the next one.

If the key is missing, that variant is skipped with a message and all other videos still render. Currently wired into **KineticType**; example: `emplyify-square-vo` in `data/kinetic-type.json`.

## LaunchPromo

A 1080×1920 (Reels/Shorts) 30fps promo video. Every bit of text, the colors, the feature list, the task list and the duration come from props validated by a Zod schema (`src/LaunchPromo/schema.ts`).

| Scene | Share of duration (30s cut) | What happens |
| --- | --- | --- |
| Hook | 10% (0–3s) | Headline types on word by word, accent underline sweeps in |
| Features | 30% (3–12s) | 1–4 feature cards slide up staggered, then each is spotlighted |
| Phone | 33% (12–22s) | Phone scales in; 1–6 tasks get checked off with a pop, progress ring fills |
| Outro | 27% (22–30s) | Logo springs in, brand name + tagline + CTA fade up |

Changing `durationInSeconds` scales all scenes proportionally.

## Commands

```console
npm i
npm run dev            # Remotion Studio preview: edit props live in the sidebar
npm run render:all     # render every variant in every data/*.json to out/[slug].mp4
npx remotion render LaunchPromo out/promo.mp4 --props=my-props.json   # one-off render
```

`render-all.mjs` options:

```console
node render-all.mjs --only=ledgerly-beta,fitloop-launch   # subset by slug
node render-all.mjs --data=data/flash-sale.json           # one variants file
REMOTION_BROWSER_EXECUTABLE=/path/to/chrome node render-all.mjs
```

## Adding a variant

Add an entry to any file in `data/`. Set `"composition"` to the composition id (it defaults to `LaunchPromo`). For a LaunchPromo variant:

```json
{
  "slug": "my-product",
  "props": {
    "brandName": "…", "headline": "…",
    "features": [{ "title": "…", "icon": "focus" }],
    "phoneTitle": "…", "tasks": ["…"],
    "tagline": "…", "cta": "…",
    "colors": { "background": "#0B0B0F", "accent": "#7C5CFF", "text": "#FFFFFF" },
    "durationInSeconds": 30
  }
}
```

Icons: `focus`, `streak`, `tasks`, `bolt`, `calendar`, `chart`, `sparkle`, `shield`.
Props are validated against the schema before rendering, so a bad entry fails with a clear message and the other variants still render. Since the input is just a JSON array, you can just as easily generate it from a CSV, a database or an API.

## Notes

- Inter, Anton, Space Grotesk, Fraunces and Special Elite are bundled in `public/fonts` (licenses included) so renders don't need network access.
- Remotion Agent Skills are installed in `.claude/skills` (`npx skills add remotion-dev/skills`).

## From a Match to a Notification (`FromAMatchToANotification`)

A 45 s, 1080×1920 vintage-cinema short (no voice-over) in `src/StrangerFilm/`: Hinge → the match → Instagram → conversations → her photographs → "we haven't even met…" → to be continued. Solid ink-and-cream palette with burgundy accents, restored-print film texture (grain, dust, hairline scratches, gate weave, light leaks).

- **Photos:** replace the placeholders in `public/stranger/photos/` (`hero.jpg` is the profile card and match photo, `portrait.jpg` the large photograph, `candid.jpg` and `additional.jpg` the polaroids and strip frames). Use the same file names, or change paths and `position` (the crop focus) in `src/StrangerFilm/config.ts`.
- **Timing, palette, fonts, audio volumes:** `src/StrangerFilm/config.ts`. Sound-effect cues are in `src/StrangerFilm/MovieStory.tsx`.
- **Audio:** score and sound effects are synthesized by `python3 scripts/stranger-audio.py` (numpy only, deterministic). Placeholders and grain come from `python3 scripts/stranger-placeholders.py`.
- **Render:** `npx remotion render FromAMatchToANotification out/film.mp4`, then optionally normalize loudness for Instagram:
  `ffmpeg -i out/film.mp4 -c:v copy -af loudnorm=I=-15:TP=-1.5 -c:a aac -b:a 256k out/film-ig.mp4`
