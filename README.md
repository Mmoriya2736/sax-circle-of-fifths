# 🎷 Circle of Fifths & Live Key Retrieval Trainer — Saxophone Edition

A responsive, dark-mode web application in **Hebrew (RTL)** for practicing the **Circle of Fifths**, key signatures, and live song-and-key retrieval — tailored for saxophone players.

🔗 **Live App:** https://mmoriya2736.github.io/sax-circle-of-fifths/

---

## ✨ Features

### Circle of Fifths Trainer (`תרגול סולמות ודיאזים`)
- **Interactive Circle & Quiz Modes (0–6 Sharps/Flats):** Practice identifying Major and Relative Minor scales from key signatures, identifying sharp/flat counts from scale names, or locating highlighted slices on the interactive SVG Circle of Fifths (individually or all mixed).
- **Spaced-Repetition & Stats:** Tracks current streak, best streak, session accuracy, and average response time locally in `localStorage`, repeating missed keys until answered correctly twice in a row.
- **Reference Modal:** Instant access to both the full labeled Circle of Fifths diagram and a complete 13-Major / 13-Minor key signature table.

### Live Song & Key Retrieval Trainer (`אימון שליפות`)
- **Two Dedicated Repertoires:**
  - **`קצבי` (40 Upbeat Songs):** Minor (29), Major (2), Hijaz (5), and Phrygian (4) with optional customizable Hijaz focus (`0%–100%`).
  - **`שקט` (20 Slow / Ballad Songs):** Minor (14), Major (5), and Hijaz (1) with optional customizable Major focus (`0%–100%`).
- **Dual Practice Views:** Switch between **Live Cue Card Drill** (stage-readable cards with Spacebar shortcut) and **Full Shuffled Setlist** (with checkable rows).
- **Hebrew Spoken Announcements (`he-IL`):** Automatically announces both the song title and the target scale (with manual replay and an independent mute toggle).

### Saxophone Transposition & Audio
- **Saxophone Transposition:** Switch seamlessly between Concert pitch (`C`), Alto/Baritone Saxophone (`E♭`), and Tenor/Soprano Saxophone (`B♭`).
- **Background Practice Tracks:** Built-in ad-free local MP3 player (`public/audio/track1.mp3`–`track5.mp3`) with continuous playback and volume control, plus independent Web Audio quiz sound effects.

---

## 🛠️ Tech Stack & Local Setup

- **Tech Stack:** React, Vite, Tailwind CSS, Web Audio API, Web Speech API (`speechSynthesis`), GitHub Pages.

```bash
npm install
npm run dev
```

Build the static production bundle (`dist/`):

```bash
npm run build
```
