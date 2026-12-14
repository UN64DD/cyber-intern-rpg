# CYBER INTERN

A top-down cybersecurity internship RPG in the style of a GBA game. You're the new intern at Northgate Security. Complete assignments from the team, investigate suspicious emails, audit passwords, review network logs, and handle a simulated incident to earn your way from New Intern to Cybersecurity Professional.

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
| `E` / `Space` | Talk / interact / advance dialogue |
| `Esc` | Close terminal/challenge or open menu |

Mobile/touch: on-screen joystick (move) + action/menu buttons. The UI is responsive for smaller screens; desktop controls still work.

## How the loop works

1. Press **Start internship** on the menu (or **Resume internship** if you have a save).
2. Talk to **Sarah** to accept your first assignment.
3. Follow the objective tracker/markers: use the IT terminal for email investigations and talk to the right NPC for each mission.
4. Complete missions to earn XP, credits, skill XP, and badges/items. Level up to unlock the next chapter missions.
5. Open **Menu** to view Profile, Missions, Skills, Inventory, and Settings. You can save manually, save & exit, or reset progress (with confirmation).

## Gameplay systems

- **Missions/quests:** data-driven mission definitions with main/tutorial/side/daily categories, objectives, prerequisites, rewards, and one-time reward claiming.
- **Campaign:** 5 internship chapters (first day through final evaluation), plus side/daily security tasks.
- **Progression:** XP, levels 1-10, rank titles, and credits.
- **Skills:** Technical Knowledge, Threat Detection, Problem Solving, Network Analysis (earned from mission rewards; some missions require minimum level/skills).
- **Challenges:** email phishing triage in the terminal, plus choice-based password audit, network log investigation, incident response, and final assessment.
- **NPC guidance:** NPC names, active/available mission markers, objective tracker, and HUD/menu mission views.
- **Save:** autosaves on key progress events and supports manual save. Progress is stored in `localStorage` (`cyber-intern-save.v2`) and migrates old v1 saves when possible.

## What's in the box

```
index.html              menu, HUD, dialogue, terminal/challenge/menu markup
style.css               UI styling (GBA-flavoured pixel aesthetic) + mobile controls
src/
  main.js               Phaser config, menu wiring, mobile controls
  data/
    emails.js           phishing email cases, verdicts, explanations, clues
    missions.js         mission/chapter definitions
    challenges.js       password/log/incident/final challenge data
  scenes/
    BootScene.js        loads/crops office assets and animations
    OfficeScene.js      main loop, interactions, mission flow, overlays
  entities/
    Player.js           movement/animation (keyboard + mobile joystick)
    NPC.js              worker sprites + desk solid zones
  world/OfficeMap.js    office layout and collision bodies
  systems/
    DialogueSystem.js   dialogue box driver
    InteractionSystem.js proximity / nearest target
    QuestSystem.js      legacy email-quest compatibility logic
    SaveSystem.js       localStorage wrapper (v2 + v1 migration)
    saveManager.js      save schema/normalize/migrate
    playerProgression.js XP/levels/ranks/skills/reward rules
    questManager.js     mission availability/objectives/claim rules
    gameState.js        runtime progression + mission state facade
  ui/
    GameUI.js           HUD, menus, dialogue, prompts, toasts
    ComputerUI.js       terminal email investigation UI
    ChallengeUI.js      choice-based mission challenge UI
    MobileControls.js   touch joystick/action buttons
test/                   node --test suites for quest/save/progression/mission rules
assets/sprites/office/  free-office-pixel-art pack (Julia, staff, furniture)
```

UI is DOM overlaid on the canvas. Gameplay rules are kept in plain JS systems separate from Phaser scene/UI wiring.

## Tests

```bash
npm test
```

Covers email/quest data and state behavior, save normalization/migration safety, progression/level rewards, and mission availability/claim-once rules.

## Notes and limitations

- One office map, short campaign (designed for a ~30-60 minute first playthrough).
- No audio.
- Daily side task reset uses a simple saved day counter (not real-time clock scheduling).
- Mobile controls are implemented with pointer events but should be smoke-tested on real devices/browsers.
- Julia is animated from the office pack sheets; `Julia_PC.png` is swapped in at the workstation while the terminal is open.
- All email addresses and links use the reserved `.example` TLD. Nothing in the game points at a real host.
- The bundle is large because Phaser is bundled whole; Vite may warn about chunk size.
- `window.game` is exposed as a debug handle for inspecting scenes from devtools.

## Credits

Office art: **free-office-pixel-art** by **arlantr**

- https://arlantr.itch.io/
- https://opengameart.org/users/arlantr

Released by the author as "Free to use any way you want". The pack's original readme is kept at `assets/sprites/office/Readme.txt`.
