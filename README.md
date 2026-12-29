# Mirror

Mirror is a browser-based reflection puzzle and horror game. Complete the awakening tutorial, then survive a seven-level campaign using reflected light to expose and banish enemies.

## Play

Open `index.html` in a modern browser. The game has no build step or external dependencies and supports direct `file://` launch.

## Controls

- **WASD** — move
- **Mouse** — aim
- **Space or left-click** — fire the mirror
- **M** — raise or lower the handheld mirror
- **E** — activate the exit lever when its puzzle is complete
- **Enter or click** — begin the tutorial; advance after clearing a level
- **R** — retry the current level
- **V** — mute or unmute procedural audio

Collect mirror shards to recharge. Each level requires banishing every enemy, activating all pressure switches within the sync window, pulling the lever, and reaching the exit before time runs out. Avoid decoys: they consume charge and time.

## Campaign

1. First Reflection — static reflections and a single pressure switch
2. Split Hall — a second switch, glass, and a patrolling Hunter
3. Glass Passage — multiple mirrors and a wall-mounted reflector
4. Turning Mirrors — rotating reflectors and the first decoy
5. False Reflections — three switches, decoys, and false reflections
6. The Long Dark — seven enemies and a more obstructed arena
7. Final Reflection — the complete challenge with nine enemies

## Project files

- `level.js` — campaign layouts, enemies, and level resources
- `raycasting.js` — obstacle tracing, mirror bounces, and target visibility
- `audio.js` — procedural ambience and sound effects
- `game.js` — input, simulation, and rendering
- `style.css` — responsive canvas presentation

## Tests

Run the campaign and gameplay checks with:

```sh
node --test tests/game.test.js
```
