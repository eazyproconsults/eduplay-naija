# Edit notes: look, sound and layout

## Brand

| Item | Value |
|---|---|
| Primary green | `#0b8a4a` (dark `#066b38`, light `#d8f5e5`) |
| Gold accent | `#f6b400` |
| Ink (text, dark cards) | `#1c2333` |
| Background | `#f3f7fb` |
| Game colours (use sparingly) | blue `#2f6fed`, red `#e5484d`, purple `#7c4dff`, amber `#f59e0b` |
| Font | **Nunito** (free, SIL Open Font License, Google Fonts). Titles 900, captions 800, small text 600. |
| Logo | `assets/images/brand/logo_1024.png` (transparent) |
| Motif | Three vertical flag stripes (green, lighter green, green), as on the title and end cards. |

Tone: warm, bright and playful, never childish. The story beats (B-roll) are cinematic and calm. The demo beats are fast, colourful and cut on the music.

## Putting phone footage in a 16:9 frame

`assets/images/brand/phone_frame.png` is 1240×2360. Its see-through screen is **x 80, y 220, 1080×1920**, the same size as the phone clips.

Layout for a 1920×1080 canvas:
- Scale the frame to 1000 px tall, which gives 525×1000.
- The screen area becomes **458×814 at offset (34, 93)** inside the scaled frame.
- Put the frame at x 300, y 40 (left third). Use the right two-thirds for the on-screen text in large Nunito 900, set on the brand green background.

Example with ffmpeg (the phone clip goes behind the frame):

```bash
ffmpeg -f lavfi -i color=c=0x0b8a4a:s=1920x1080:r=30 \
  -i assets/video/phone/m05_quiz_battle.mp4 -i assets/images/brand/phone_frame.png -filter_complex \
  "[1:v]scale=458:814[s];[0:v][s]overlay=334:133:shortest=1[a];[2:v]scale=525:1000[f];[a][f]overlay=300:40" \
  -c:v libx264 -crf 18 -pix_fmt yuv420p beat08.mp4
```

Variation: for game beats you can also crop the phone clip to 1080×1080 around the action and run it full-height on the right side.

## On-screen text

- Captions (burned in for the 9:16 cut, optional for 16:9): Nunito 800, white with a 6 px `#1c2333` outline at 60% opacity. Two lines max. Lower third in 16:9; for 9:16, centred about 62% down the frame, clear of the platform buttons.
- Feature labels ("Quiz Battle", "Works offline"): a white pill with Nunito 900 text in `#1c2333` and an emoji at the start. Pop in over 0.25 s, hold, slide out.
- Taps: the recordings already show a soft green ring where each tap lands, so there's no need to add cursors.

## Music

- **Brief:** an upbeat, family-friendly Afrobeats-style instrumental, about 100–110 BPM: log-drum or shaker groove, guitar or kalimba lead, no vocals. Quiet intro (keys only) for beats 1–3. The full groove drops on the title (beat 4). Strip back to bass and percussion for the offline beat (12). Warm swell for beats 14–15, with a clean button ending.
- **Where to get it:** OpenMontage's music tools, or royalty-free libraries (Pixabay Music: search "afrobeat instrumental", "afro pop happy"; YouTube Audio Library: genre "World", mood "Happy"). Check the licence for your platform before publishing.
- **Levels:** voice at −16 LUFS integrated (about −1 dBTP peak). Music at −30 to −26 LUFS under the voice, up to about −20 LUFS in gaps. Sound effects at roughly −24 LUFS: they should sparkle, not shout.

## Sound effects (`assets/audio/sfx/`)

These are the app's own sounds, rendered to 48 kHz stereo WAV, so they match the footage exactly.

| File | Where to use it |
|---|---|
| `sfx_click.wav` | taps on menus, the class picker, the PIN pad |
| `sfx_correct.wav` | right answers, a matched pair, a sorted card |
| `sfx_wrong.wav` | wrong answers |
| `sfx_hit.wav` | monster hit in Quiz Battle |
| `sfx_hurt.wav` | player loses a heart |
| `sfx_pop.wav` | balloon pops |
| `sfx_flip.wav` | memory cards flipping |
| `sfx_coin.wav` | coins, stars, shop purchase |
| `sfx_tick.wav` | exam clock, Lightning Round timer |
| `sfx_win.wav` | result screen, confetti, exam grade |
| `sfx_levelup.wav` | logo reveal on the title and end cards |
| `sfx_lose.wav` | spare (not used in the script) |

Ambience needed from a library: evening street, generator hum, a soft indoor night room tone, and a morning with birds.

## Export

- Main: 1920×1080, 30 fps, H.264 High, CRF 18 (or 12–16 Mbps), AAC 320 kbps, −16 LUFS (YouTube, LinkedIn, X).
- Short: 1080×1920, 30 fps, the same audio. Keep important text inside the centre 1080×1420 (safe from TikTok and Reels buttons).
- Thumbnail ideas: `assets/images/stills/mobile-battle.png` or `assets/images/stills/mobile-exam-result.png` in the phone frame on the brand green, with the title "Learning that doesn't wait for data".

## Overlays

- `assets/images/brand/badge_offline.png` (900×200): on `m12_offline`, centred horizontally and placed just above the phone frame's lower edge (16:9) or at y≈1500 (9:16). Pop in with a small overshoot on "It keeps working" and hold to the end of the beat.
- `assets/images/brand/lower_third_unicef.png` (1600×160): only if beat 3 uses B-roll instead of the stat card. Place it at x 160, y 860 and hold for at least 4 s so it can be read.
