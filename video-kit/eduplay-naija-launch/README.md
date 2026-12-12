# EduPlay Naija launch film: OpenMontage project kit

This folder is an OpenMontage project, already laid out the way OpenMontage expects (`projects/<project-id>/…`). It contains real app footage, the script, the narration text, the app's own sound effects, brand graphics and an edit plan. OpenMontage adds the voice, music and B-roll, then cuts and renders.

## Run it from the Claude Code terminal

```bash
# 1. Put the kit into your OpenMontage checkout as a project
cp -r eduplay-naija-launch /path/to/OpenMontage/projects/

# 2. Start Claude Code inside OpenMontage (it loads OpenMontage's CLAUDE.md / AGENT_GUIDE.md itself)
cd /path/to/OpenMontage
claude
```

Then paste the prompt below. Approve each gate on the Backlot board as it comes up (proposal → script → scene plan → assets → render). The script is already written, so mostly you're confirming that the agent kept it.

## Prompt to paste into Claude Code

```text
Use OpenMontage to produce two videos from the existing project folder projects/eduplay-naija-launch/.
Use that folder as the project workspace (project id: eduplay-naija-launch); it already holds my assets —
initialise it with init_project without deleting anything, and keep every output inside it.

Read these first, they are the source of truth:
- projects/eduplay-naija-launch/brief/SCRIPT.md        (beats, timing, narration, on-screen text, sound cues)
- projects/eduplay-naija-launch/brief/scene_plan.json  (same plan, machine-readable, with asset paths and in/out points)
- projects/eduplay-naija-launch/brief/ASSETS.md        (every file, its length, and the useful moments in each clip)
- projects/eduplay-naija-launch/brief/EDIT-NOTES.md    (brand colours, Nunito font, phone-frame layout, captions, music, loudness)
- projects/eduplay-naija-launch/brief/BROLL.md         (7 story shots: stock search terms + generation prompts)

Deliverables:
1. Main film — YouTube Landscape 1920x1080, ~1:56, following SCRIPT.md "Main cut" beat by beat.
2. Short — 1080x1920 for Reels/TikTok/Shorts, ~45 s, following SCRIPT.md "Short cut", captions burned in.

Pipeline: hybrid (my own screen footage + B-roll + motion graphics), screen-demo conventions for the app footage.
This is a launch/hero piece, so atelier mode is fine if you recommend it — tell me the cost at proposal.

Rules:
- Every app screen must come from assets/video/phone or assets/video/desktop. Never generate or mock app UI.
- Narration: brief/voiceover_main.txt and brief/voiceover_short.txt, one audio file per numbered line, using
  brief/PRONUNCIATION.md. A warm Nigerian-English female voice if a provider has one.
- Use the app's own sound effects in assets/audio/sfx as mapped in EDIT-NOTES.md.
- Music: upbeat Afrobeats-style instrumental per EDIT-NOTES.md, ducked under the voice.
- B-roll: Pexels/Pixabay with the search terms in BROLL.md, or generate with its prompts if a provider is set up.
  If neither is available, use the screen-demo fallback at the bottom of BROLL.md.
- The family is dramatised: no testimonials and no "real user" claims. Keep the UNICEF source line on the stat card.
- Show me the scene plan and the B-roll picks for approval before rendering.
```

## Folder contents

| Path | What it is |
|---|---|
| `brief/` | Script, scene plan, asset list, edit notes, B-roll list, narration text, pronunciation, captions. |
| `assets/video/phone/` | Phone screen recordings of the real app (1080×1920, 30 fps, H.264). |
| `assets/video/desktop/` | Desktop recordings (1920×1080). |
| `assets/images/brand/` | Logo, title cards, end cards, stat cards, phone frame, offline badge, UNICEF lower third. |
| `assets/images/stills/` | Full-resolution screenshots, for thumbnails and freeze frames. |
| `assets/audio/sfx/` | The app's own sound effects as WAV. |
| `assets/subtitles.srt` | Captions for the main film (timed to the script; re-time after the voice is recorded). |
| `assets/video/broll/`, `assets/music/` | Empty: B-roll and music go here. |

## What you still need

- **Voice.** OpenMontage can make it with text-to-speech (an ElevenLabs key gives the best accents; Piper is free and works offline). Or record yourself reading `brief/voiceover_main.txt`. Real voices usually win for a story like this.
- **Music.** From OpenMontage's music tools or a royalty-free library (see EDIT-NOTES.md).
- **B-roll** of the family (7 short shots). Free with a Pexels key, or generated if you have an image or video provider.
- Optional: your website or app link to add to the end card.
