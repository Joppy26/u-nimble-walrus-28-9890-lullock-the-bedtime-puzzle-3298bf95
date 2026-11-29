# Lullock — a bedtime puzzle

[![make.fun · Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Joppy26/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Joppy26/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

An entry for the [Lullock bounty](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).

Lullock is a slow bedtime puzzle for one tired adult. A round night picture — a
crescent moon over quiet hills, a small house with one warm window, an owl asleep
on its branch — is cut into eight wedge pieces, and every piece starts turned away
from rest. Turn each piece, gently, until the picture comes back together. As the
pieces settle, the room grows darker and the soft hum grows quieter. When the last
piece rests, the session closes on a short breathing cue: three slow breaths in
and out, then good night.

There is no score, no timer, no fail state and no fast action. The whole point is
winding down.

## How to open it

Serve `game/` with any static server and open `index.html` in desktop Chrome. No
install, no network: every file the game loads lives under `game/`.

```sh
node serve.ts
# then open http://localhost:8080
```

## How to play

- **Click a piece** to turn it a gentle 45 degrees, or choose a piece with
  **← →** and turn it with **Space**.
- A piece that has come to rest wears a soft gold arc. When all eight rest, the
  breathing cue begins: follow the circle, slow in, slower out.
- **M** quiets the hum. **Space** begins again after good night.

The screenshots in `screenshots/` show the session as it goes: the bright
opening, the picture half settled with the room half dim, and the closing
breathing cue. They were taken from the game itself with
`?shot=start|play|end&seed=1`, so the same seed always gives the same frame.
