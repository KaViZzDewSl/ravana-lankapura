# Ravana: Rise of Lankapura

A 3D story game about King Ravana, told the way Lankan villages tell it. It's free and runs in the browser on phones, PCs and TVs.

**[Play it](https://ravana-lankapura.pages.dev)** · [Trailer and more](https://ravana-lankapura.pages.dev/about/)

![Ravana: Rise of Lankapura](docs/poster.webp)

## What's in it

- The Ramayana from Ravana's side, following Lankan folk tales. He has one head and ten minds
- Flying that runs on sunlight, so he's weaker at night
- Climbing, swimming, a horse, fishing and crafting, six weapons
- A rock city and a village with people at work, and weather that changes by itself
- TV play with a phone as the gamepad
- Sinhala and English voices for every line

## Run it yourself

You need Node 22 or newer.

```
npm install
npm run build
npm start
```

Then open http://localhost:5230.

The build may print a note about "fixed shapes". The game still runs; `node tools/cook.mjs` rebuilds them with the server on.

## Where things are

| Folder | What it does |
|---|---|
| `src/hero.js`, `src/actor.js`, `src/flight.js` | Ravana: movement, walking, flying |
| `src/scene.js`, `src/land.js`, `src/arch.js` | The land, trees and buildings |
| `src/weather.js`, `src/sky.js` | Mist, rain, sandstorms, moving sun and clouds |
| `src/post.js`, `src/gen.js` | Picture effects, screen-space reflections, frame generation |
| `src/near.js`, `src/diet.js` | Keeping phones fast |
| `src/tv.js`, `src/pad.js`, `src/link.js` | TV and phone gamepad |
| `kit/` | Body and movement code shared with [Legend of Sri Lanka](https://legendofsrilanka.pages.dev) |
| `tools/music.py` | The music, written as notes and played by code |
| `online/` | Cloudflare Worker that lets a phone and a TV find each other |

## How it was made

I'm Yuwan Kavindu, from Sri Lanka, and I'm not a game developer. The idea, story and direction are mine. Claude wrote the code with me in Claude Code, and I tested on my own phone. It's a concept: some parts are imagined, and other tellings of the Ramayana differ.

Code is MIT. Art, voices and models have their own terms in [CREDITS.md](CREDITS.md).
