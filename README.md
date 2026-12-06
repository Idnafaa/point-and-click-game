# point-and-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Idnafaa/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Idnafaa/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Lighthouse Keeper's Last Night** — an original, complete point-and-click
adventure. You are Mira, the keeper's apprentice, alone on Gull Rock in a storm.
The great lamp has gone dark and the mail ship is due past the reef at midnight.
Explore five painted scenes (cottage, jetty, storeroom, lighthouse stairs, lamp
room), trade a dried fish with the jetty cat for its rope, unlock the storeroom,
fill the oil can, swing the rotted stair gap, and relight the lamp: wick, oil,
one match. Fully playable to its ending in about five minutes, entirely offline
from static files — canvas-painted art, procedural WebAudio sounds, no assets
and no network requests.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 — or just open game/index.html in desktop Chrome
```

How to play: click a glowing hotspot and Mira walks there and acts. Click an
inventory item to select it, then click a hotspot to use it there; click a
selected item again to examine it. H gives a hint for the current step,
Esc puts an item back, R restarts the night.

Hand-in check: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` writes the
dossier the judge reads.

---

<sub>Entered on [make.fun](https://make.fun/?ref=01tnmm85&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
