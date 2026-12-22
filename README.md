# Avengers vs. Doom: Protocol 6:00

**LARPATHON Official Entry · Dec 22, 2026**  
A browser-playable top-down arena boss battle themed around **Avengers vs. Dr. Doom** that turns daily **focus overload, notification distractions, burnout, and tight deadlines** into fast, tactile squad mechanics.

## The Real Problem → Game Mechanics

| Game Element | Real-Life Problem | How You Solve It |
|---|---|---|
| **Deadline Clock (`02:00` Sprint)** | Racing to finish meaningful work before 6:00 PM | Defeat Dr. Doom before the clock runs out |
| **Focus Shield (HP)** | Every interruption breaks mental flow | Dodge, dash with i-frames, or use Latverian pylons for cover |
| **Burnout Heat Meter** | Pushing non-stop without breaks slows output | Pause briefly, switch habits (heroes), or hit **Thor's `Q` Reset** |
| **Doombots (`PING`, `REEL`, `CALL`, `BUG`)** | Constant notifications, scrolling, and scope creep | Clear drones with targeted tools instead of panicking |
| **Iron Man (`1`) — Deep Work** | Scattered energy across too many tasks | Twin repulsors + piercing **Unibeam (`Q`)** that vaporizes noise |
| **Captain America (`2`) — Boundaries** | Saying "yes" to every urgent ping | **Aegis Guard (`Q`)** reflects bolts back at Doom for 3.2x damage |
| **Thor (`3`) — Tactical Reset** | Overheating into burnout | **Storm EMP (`Q`)** stuns Doom and vents 60% Burnout Heat |
| **Doctor Strange (`4`) — Time-Block** | Chaos speeding out of control | **Eye of Agamotto (`Q`)** slows threats to 28% and pulls Priority Shards |
| **Avengers Assemble (`E`)** | Solo willpower eventually hits a wall | Combine all 4 habits at 100% Flow Charge for a massive team strike |

## Controls

- `WASD` / `Arrow Keys`: Move (touch joystick appears automatically on mobile)
- `Mouse`: Aim (auto-fire enabled by default; toggle with `F` or `AUTO` button)
- `1` `2` `3` `4`: Switch Avenger + trigger Tag-In Burst
- `Q` / `Right Click`: Signature Ability
- `Space` / `Shift`: Phase Dash (i-frames + Clean Dodge bonus)
- `E` / `Enter`: **AVENGERS ASSEMBLE** Ultimate (at 100% charge)
- `P` / `Esc`: Pause
- `M`: Mute / Unmute procedural Web Audio SFX

## Run Locally

Zero dependencies and zero build step required!

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in any modern browser.

## Deploy for Judges (Instant Browser Link)

Push this folder to a **public GitHub repository** (created after 11:45 AM IST on Dec 22, 2026), then enable **Settings → Pages → Deploy from branch (`main` / root)**. Your playable link is live immediately.

## Devpost Two-Sentence Pitch (Copy-Paste Ready)

> Trying to finish deep work before a hard deadline while endless notifications, reels, and urgent calls shatter my focus—and pushing through nonstop triggers burnout—is a daily battle. **Avengers vs. Doom: Protocol 6:00** turns that struggle into a playable boss fight where Dr. Doom attacks with `PING`/`REEL`/`CALL`/`BUG` swarms and you defeat him by swapping between four Avengers that represent real focus habits: Iron Man (Deep Work), Captain America (Boundaries), Thor (Reset Breaks), and Doctor Strange (Time-Blocking).

## 90-Second Demo Video Script

- **0:00–0:15:** Show title screen + click **PROBLEM MAPPING** briefly to explain the daily focus/deadline struggle.
- **0:15–0:35:** Click **DEPLOY SQUAD**, fight Phase 1 with Iron Man, fire **Unibeam (`Q`)** through a wave of `PING` bolts.
- **0:35–0:55:** Switch to **Captain America (`2`)**, reflect Doom's bolts with **Aegis Guard (`Q`)** ("setting boundaries!"). Then switch to **Thor (`3`)** as Burnout rises and drop **Storm EMP (`Q`)** to vent -60% heat.
- **0:55–1:15:** Switch to **Doctor Strange (`4`)**, pop **Time-Block (`Q`)** to slow Phase 2's Meeting Maze and sweep up golden Priority Shards.
- **1:15–1:30:** Hit **`E` — AVENGERS ASSEMBLE!** for the cinematic team strike and show the Victory / Focus Rank screen.
