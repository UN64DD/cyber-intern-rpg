# CYBER INTERN

A top-down cybersecurity internship RPG in the style of a GBA game. You're the new intern at Northgate Security. Sarah hands you your first assignment: three employees reported suspicious emails. Sit down at the IT workstation, read each one, and decide — phishing or legitimate?

Built with Phaser 3 + JavaScript ES modules + Vite. No framework, no backend. Art is the free office pixel pack by arlantr (see [Credits](#credits)).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

Production build:

```bash
npm run build      # outputs to dist/
npm run preview    # serves dist/ locally
```

Requires Node 20.19+ (Vite 8's minimum; developed on Node 26).

## Controls

| Key | Action |
|---|---|
| `W A S D` / arrow keys | Walk |
| `E` | Talk / interact / advance dialogue |
| `Space` | Advance dialogue |
| `Esc` | Close the terminal or open the pause menu |

## How the loop works

1. Press **Start internship** on the menu.
2. Walk to **Sarah** (top right, behind her supervisor desk) and take the assignment.
3. Walk to the **IT workstation** (centre of the map, the desk with the monitor). Press `E`.
4. Read each email. Choose **Phishing** or **Legitimate**. Every answer explains the signals it hinged on — sender domain, urgency, unexpected attachments, link hosts, impersonation.
5. Close the terminal and report back to **Sarah**. Your score is saved and the assignment closes.

Progress is saved to `localStorage` under `cyber-intern-save.v1` after the assignment starts. **Save & exit** in the pause menu returns you to the main menu; the start button becomes **Resume internship**.

Daniel (IT) and Emily (HR) are also happy to talk — they set up the world and hint at what to look for, but only Sarah moves the quest.

## What's in the box

```
index.html            menu, HUD, dialogue, terminal markup
style.css             all UI styling (GBA-flavoured pixel aesthetic)
src/
  main.js             Phaser config, menu wiring
  data/emails.js      the three emails, verdicts, explanations, clues
  scenes/
    BootScene.js      loads the office pack via a Vite ?url glob, crops frames
    OfficeScene.js    main loop, interactions, quest flow, pause
  entities/
    Player.js         Julia's animations, feet hitbox, depth sorting
    NPC.js            worker sprites + desk solid zones
  world/OfficeMap.js  floor, walls, furniture, collision bodies
  systems/
    DialogueSystem.js  reusable dialogue box driver
    InteractionSystem.js  proximity - nearest target in range
    QuestSystem.js    quest states, score, save normalisation
    SaveSystem.js     localStorage read/write
  ui/
    GameUI.js         DOM singleton: HUD, dialogue, prompt, pause
    ComputerUI.js     terminal, verdict buttons, feedback, summary
test/quest.test.js    node --test suite for data + quest + save logic
assets/sprites/office/ free-office-pixel-art pack (Julia, staff, furniture)
assets/sprites/player/ adventurer.png + .json (older atlas, no longer loaded)
```

All UI is DOM overlaid on the canvas rather than drawn in Phaser — which is why there's no `MenuScene`. Quests, dialogue, and the terminal are plain HTML driven by the scene.

## Tests

```bash
npm test
```

Covers the things that can silently break: email content staying fictional and solvable, quest state transitions, duplicate/unknown submissions not farming score, corrupted saves being normalised instead of trusted, and save round-tripping.

## Notes and limitations

- One office, one assignment, three emails. That's the whole MVP.
- Keyboard only — no touch or gamepad input.
- No audio.
- Julia is animated from the pack's `Julia.png`, `Julia-Idle.png`, the four walk sheets and `Julia_Drinking_Coffee.png`; `Julia_PC.png` is swapped in at the workstation while the terminal is open. All sheets are cropped to the 32x32 figure at load time, at native pixel size with nearest-neighbour scaling.
- Staff and furniture are the pack's own PNGs, placed by their visible bottom edge so depth sorting still reads feet-vs-furniture. `assets/sprites/player/` is kept but no longer loaded.
- All email addresses and links use the reserved `.example` TLD. Nothing in the game points at a real host.
- The bundle is ~1.2 MB because Phaser is bundled whole; Vite warns about chunk size, which is expected.
- `window.game` is exposed as a debug handle for inspecting scenes from devtools.

## Credits

Office art: **free-office-pixel-art** by **arlantr**

- https://arlantr.itch.io/
- https://opengameart.org/users/arlantr

Released by the author as "Free to use any way you want". The pack's original readme is kept at `assets/sprites/office/Readme.txt`.
