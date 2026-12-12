# ReadForge — Speed Reading Trainer

Paste any text and train yourself to read 2–4× faster. Words flash one by one in the same spot (RSVP), so your eyes never jump or re-read.

**Live demo:** https://readforge-dilawars-projects-825d5766.vercel.app/

## Features
- RSVP word flashing with the optimal recognition point (ORP) highlighted in orange
- Speed control from 100 to 1000 WPM, with quick presets
- 1–3 words per flash, adjustable text size
- Natural pauses at punctuation (commas, full stops) and long words
- Live progress, words remaining, and time-left estimate
- Time-saved calculation vs. average 200 WPM reading
- 3 built-in sample texts, or paste your own article/essay/notes
- Context line showing surrounding words with the current word highlighted
- Keyboard controls: Space play/pause, arrow keys skip
- Session history saved in localStorage; settings remembered
- Copyable result summary

## Tech stack
- Next.js 14 (App Router) + React 18
- TypeScript
- Tailwind CSS
- 100% client-side — no backend, no API keys, text never leaves the browser

## Run locally
```bash
npm install
npm run dev
```
Then open http://localhost:3000

## Build
```bash
npm run build
npm start
```

Built by [Dilawar Ayaz](https://github.com/dilawarayaz) as part of a daily public portfolio tools series.
