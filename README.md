# Rocket Arena (Rocket Ball)

A 3D car-soccer game built with JavaScript and bundled Three.js r149. No package installation, build step, accounts or downloaded runtime assets are needed.

## Run locally

From the repository root, run `python3 -m http.server 8000`, then open the served game in your browser. All runtime assets are bundled, including Octane and the supplied Fennec and Scorpion models.

## The rebuilt arena and lobby

The live 3D stadium is the backdrop to four lobby sections: **Play**, **Garage**, **Goal FX** and **Arena**. Play a casual 1v1, competitive 2v2, custom 1v1/2v2/3v3, or Free Play. Custom match options expand when needed. Garage offers exactly **Octane, Fennec and Scorpion**, with paint and player identities; player-two customisation appears when local two-player is enabled. Scorpion is selected on first use, and both players’ body choices persist after refresh. Its original mesh is bundled as a native Three.js model, so it appears even if the separate model or texture downloads fail; texture detail upgrades when available.

Championship Dusk is the default stadium theme, with Day, Night, Winter and Sunset alternatives. The Arena section includes an orbiting stadium tour. The continuous rounded pitch and collision solver use the same surface function. Texture UVs follow world coordinates, so blue/orange markings stay at the correct goal and do not stretch over the rounded corners. Renderer and generated-texture colour settings use the API supported by the bundled Three.js version. Static stadium geometry is batched to reduce draw calls while preserving named and animated objects. All 18 terrace rows contain 8,332 mini fans, spaced evenly along the stands. Performance mode keeps the full crowd with simpler bodies.

Ball physics options have been removed. All modes use the same ball response, including Free Play; old saved ball-feel preferences are ignored. Keyboard aerial assistance remains available under Settings → Keyboard aerial handling. The standard solver uses 650 UU/s² gravity, 0.6 floor/wall restitution, Bullet-style 0.03 damping, a 30:180 ball/car mass ratio, and friction that transfers surface slip into spin. Car touches use the relative-speed extra-hit curve and direction adjustment documented in [RocketSim](https://github.com/ZealanL/RocketSim/blob/main/src/Sim/Ball/Ball.cpp), without scripted boost/flip bonuses or upward pop. These are reference-based approximations in this custom solver, rather than an exact reproduction of Rocket League's engine.

Car collision dimensions use half extents, a rounded collision margin and a local offset from the visible model to the reference rigid-body origin. Octane/Fennec share the Octane box; Scorpion uses the Dominus box from the [reference presets](https://github.com/ZealanL/RocketSim/blob/main/src/Sim/Car/CarConfig/CarConfig.cpp). Contact impulses account for car rotational inertia, including angular recoil in air. The ball keeps its 93.15 UU resting height. An uncontested straight boosted centre kickoff now clears the crossbar with all three cars; slower approaches produce lower chips, while face and underside touches retain their own directions.

## Moving 3D goal explosions

Select a celebration in **Goal FX** to watch it at the actual goal with a dedicated preview camera. The same model plays when you score, including in Free Play. The eight effects include soft world-space glow, layered shockwaves, luminous sparks and additional lighting above performance quality. The dragon breathes curling instanced fire, lightning has bright cores, Singularity has twin plasma jets, and Aurora has drifting crystal stars. Effect-owned glow textures, materials and geometry are released after the animation. Each effect has its own geometry and animation:

| Effect | Animation |
| --- | --- |
| Shockwave | Expanding dome and flying shard crown |
| Inferno Dragon | Sculpted dragon, moving jaw, flapping wings and fire breath |
| Galaxy Rift | Rotating wormhole, spiral arms and orbiting worlds |
| Thunderstrike | Storm cloud and flickering, branching 3D lightning |
| Singularity | Black event horizon, accretion disc and inward-spiralling debris |
| Supernova | Collapsing star, solar spikes and expanding blast shell |
| Voxel Victory | GOAL letters assemble from cubes, then scatter |
| Aurora Wings | Flowing ribbon wings and a rising, rotating crystal |

Effects last roughly 3–5 seconds, remain distinct at every graphics quality, and dispose their geometries and materials after finishing. Rapid previews replace previous previews instead of accumulating GPU resources. Match goal celebrations finish before the replay begins.

## Ball camera and movement

Ball cam preserves the original 105° FOV, existing speed/boost FOV response, and saved custom FOV values. There is no aspect-ratio FOV conversion. The competitive camera retains the updated 280 UU distance and 110 UU height. The orbit turns smoothly, retains its heading when the ball passes over the roof or bumper, and frames both the car and high balls. The camera follows the car's translation without boost lag, keeps a level horizon, and supports right-stick look with a smooth return to ball tracking. Camera height follows ramps, and wall orbits stay clear of the stands. Free Play tools collapse to a compact panel and the centre name badge is hidden during play to keep the ball-camera sightline clear. Saved camera settings are retained without automatic preset migration.

Normal tyre grip is firmer while powerslide keeps its lower grip. Sideways body contacts settle back onto the tyres; press Space to self-right a car resting on its roof, even if its aerial jumps were already used. Recovery requires body contact and cannot grant a mid-air jump. Visible-body bounds keep a tilted roof or flank above the pitch. Reverse acceleration stops at 1200 UU/s, braking stops at zero before reversing, analogue brake pressure changes deceleration, and existing boost momentum is preserved. Fixed-step physics can catch up through 250 ms render frames so movement no longer slows down at five FPS while the match clock keeps running.

Tilted aerial landings establish contact at the actual body clearance, then settle onto the tyres over a short suspension transition. This prevents nose-up or rolled cars from hovering above the upright contact height. Tyre-first impacts absorb downward speed without a roof bounce, preserve forward momentum, and allow another jump as soon as contact is established.

## Audio, replays and goal speed

The engine uses filtered combustion harmonics, a low engine layer, intake noise and a separate boost whoosh. Pitch, volume and boost changes fade smoothly; mute, volume and pause apply to all layers. Audio resumes from a user gesture when a browser suspends the audio context.

Replays record distinct states on the physics clock at 30 samples per simulation second, retaining up to ten seconds. Timestamp-based playback interpolates positions and full car/ball orientations, including wall driving, ceiling driving and aerial flips. During a replay, choose **Car** to follow the scorer or **Ball** to centre the ball and ease through bounces. The choice is saved locally, independent of the live ball-cam toggle and the other online player's preference. Both modes preserve the saved FOV and work in split-screen. Press Space or click Skip Replay to return to kickoff. The match clock stays frozen during playback.

Directional dodges use a 500 UU/s horizontal impulse and a smooth 0.65-second physical rotation. Holding the direction used to select the flip does not add another aerial rotation during it; opposite pitch cancels its pitch component. Landing ends the dodge immediately, and the visible car no longer runs a second cosmetic somersault. Assisted keyboard flight defers to manual rotation, body contact, recovery and inverted poses, stops pitching when boost is empty, and waits briefly after a dodge. Cars resting on their nose or tail can settle back onto their tyres while sliding. Camera and FOV behaviour are unchanged.

The bottom-left car speedometer has been removed. Goal speed is the ball's three-dimensional speed at the scoring-line crossing, converted using 50 Unreal units = 0.5 metres and the exact metres-per-mile conversion. It displays one decimal place and remains fixed through the celebration and replay. Free Play goal callouts also show the captured goal speed.

## Goal anthems

Goal FX includes four user-uploaded tracks: **Custom Jump-up** (DNB, about 16 seconds), **Iron Underpass** (grime, 19.2 seconds), **High Rise Solitude** (rap, about 18.5 seconds), and **Dubstep Riddim** (dubstep, the full 12.8-second upload). The grime edit uses source time 12.830–32.030 seconds to skip the quieter introduction; the rap edit uses 0.064–18.526 seconds. Their volume is matched to the DNB at approximately -16 LUFS, with short edge fades and no tempo or pitch changes. Select a clip, preview it, or choose Off. All four genres can be chosen independently by each online player. Settings has a separate goal-anthem volume slider; selection and volume survive refreshes. Game volume and M mute also apply to music.

The selected clip starts once when a match replay begins or a Free Play goal is scored, ducks engine/effect volume, and resumes from its position after a pause. Ending or skipping a replay starts a gradual fade through the remaining clip: the whole song plays instead of being cut off. Pause/resume retains the fading level. A new goal can replace the previous song; returning to the garage or pressing Stop cancels playback and pending downloads. Song-choice labels are white. **Enable Sound**, available in Settings, the anthem panel, and the match toolbar when sound is blocked or muted, resumes browser audio and restores zeroed game/song volumes. Status text explains mute, volume, and browser audio blocks. Interrupted audio resumes on the next click or key press. There is no Spotify integration. See [audio credits](assets/anthems/CREDITS.md). The original synthesized demos can be rendered with `tools/compose-goal-anthems.py` (numpy, scipy and ffmpeg); this writes separate demo files and preserves the uploaded songs.

## Parties and car name tags

On Play, choose **Create Party**, share the room code or **Copy Invite** link, and have your friend enter the code and choose **Join Party**. Both names appear in the party roster. The leader chooses **Start Party Match** to launch a private 1v1; joining alone does not start gameplay. Parties currently hold two players and use the existing peer-to-peer connection. Use Cancel Room to leave the lobby or Leave Match during play. Existing private-room buttons still start a match immediately.

Team-colored name tags follow cars during matches and replays, including online players and bots. Names come from Garage and are rendered as text rather than HTML.

## Private online 1v1

On **Play**, choose **Create Room**, then send the six-character code or **Copy Invite** link to a friend. Your friend opens the game and enters the code under **Join Room** (invite links fill it in). The match starts when both players connect: creator is Blue, friend is Orange, each uses their own keyboard/controller and selected car, with no bots or split screen. Either player can skip a goal replay. **Leave Match** in the pause menu closes the connection. Choose **Rematch** on both screens to play again in the same room. The creator can choose a single game, best of three or best of five before creating the room.

Before creating or joining, each player chooses their own car and colour in **Garage**, and their own explosion and song in **Goal FX**. Both clients use those individual car paints, including when detailed models finish loading. A goal plays the scoring player's explosion and anthem on both screens; an own goal uses the choices of the team awarded the goal. Seeing a friend's celebration does not replace your saved garage choices. Each player can choose their own replay camera.

After typing a complete code, press **Join Room** or Enter. You can join a friend's room even if you already created one; joining closes your previous waiting room. Connection progress and errors appear above the room controls. Audio initialization failures do not block joining.

Room codes appear only once the creator registers with the signaling service. Both players generate their own temporary player IDs; joining does not depend on the public service's separate HTTP ID endpoint. Connection failures distinguish unsupported browsers, signaling failures, and player-to-player failures.

The creator's browser runs the shared physics, five-minute clock, score, boost pads, and replays. The friend's controls travel over a WebRTC data connection; timestamped host snapshots update the friend's view through a 90 ms interpolation buffer, with no extrapolation through walls. Input and directional dodge intent travel independently of rendering. Full rotated body bounds constrain walls, rounded corners, the ceiling and the back of each goal. Stale inputs clear automatically. A transport interruption holds the match for up to 30 seconds while reconnecting; deliberate leaving still closes the room. Room codes expire when the creator leaves. Keep both game tabs open, particularly the host's. These are casual private matches; latency depends on both connections and the host's performance.

GitHub Pages serves the game unchanged. PeerJS 1.5.5 (bundled under MIT in `vendor/`, with its license) uses the public PeerJS signaling service and its default STUN/TURN servers, including TCP TURN fallbacks. No account or dedicated game server is required. Those public services must be reachable; restrictive networks or service outages can prevent joining, which the room status reports. Local/offline modes do not contact these services.

Room and party protocol checks: `node tests/online-rooms.test.js`. Party UI/name-tag checks with in-memory peer transport: `node tests/party-browser-smoke.js`. For a real two-browser WebRTC match test, run `npm ci --prefix tests/online` then `node tests/online-browser-smoke.js`. It runs a local signaling server. Environments that restrict direct UDP can supply a **local** TCP relay using `ROCKET_TEST_TURN_URL`, `ROCKET_TEST_TURN_USER`, and `ROCKET_TEST_TURN_PASSWORD`; browser network policies remain in force.

## Match controls, spectators and saved replays

During live play, the HUD shows Ball Cam and Boost. Hold **Tab** for the score and clock. **Esc**, **P**, or controller **Options/Start** opens the pause menu for settings, camera controls, replay saving, room invitations and leaving. Offline play pauses; online matches continue with your driving input neutral while the menu is open.

Use **1–3**, then **1–4**, to send one of twelve quick-chat messages. The host limits each player to three messages per four seconds. Up to four spectators can choose **Spectate Room** using an active room's code or open the spectator invitation copied from Pause. Spectators can follow the ball or either car and cannot drive, skip or ready a participant.

Choose **Save Goal** during a goal replay, or **Save Match Replay** from Pause or the result screen. Saved Replays in the lobby keeps up to five recordings in IndexedDB, with localStorage fallback. Recordings sample match movement at 15 Hz, preserve kickoff cuts and cosmetics, and offer play/pause, quarter/half/double speed, a timeline, and Car/Ball cameras. Export a `.rocketreplay` JSON file to share or import it on another browser. Imports validate motion and strip arbitrary properties. A recording contains up to twenty minutes of simulation; long overtime retains the most recent portion.

## Advanced mechanics and cosmetics

Four-tyre ball contact grants a flip reset without adding a jump impulse or changing the car's pose. A directional dodge on the tyre-contact landing frame performs a wave dash, adding momentum along the surface. Cancelling a pitch flip permits manual roll/yaw for half-flip recovery. Normal flight still uses the existing selectable Assisted/Manual controls.

Garage now includes Stock/Chrome/Blackout wheel finishes, roof-following Racing Stripes/Lightning decals, and Cool Blue/Amber/Ion Purple/Smoke boost trails. These choices save locally and travel with each online player, alongside their existing car, paint, explosion and anthem. Boost flames and particles are dimmer.

## Ranked 1v1 server

The deployable Node/WebSocket service in [server/](server/README.md) provides a public queue, persistent SQLite Elo ratings, five placement games, rank labels and a leaderboard. Both clients must confirm a result before MMR changes; forfeits and extended ranked disconnects are handled by the server. In-room rematches after ranked games are explicitly casual.

**Hosting is required:** GitHub Pages cannot run the service. Deploy it with the supplied Dockerfile/Compose setup and configure its WSS URL in `config.js` or Settings → Online matchmaking. Unconfigured clients show that the service is unavailable. This community ladder uses host-run gameplay; it does not provide authoritative anti-cheat or recoverable cross-device accounts. See the server guide for deployment, storage and trust limits.

## Nexto opponents

Choose **NEXTO** on the Play menu for a 1v1, or select **Nexto** under Custom Match Options → Bots for 1v1, 2v2 or 3v3. The official trained Nexto policy runs locally in a Web Worker through a bundled WebAssembly runtime. The first match waits for the AI to load. Easy, Medium and Hard remain available. No server or external runtime download is required. `.nojekyll` keeps GitHub Pages in static-file mode so the bundled model and WebAssembly binaries are published directly.

This is an experimental adaptation to the game's custom physics, so it does not promise Nexto's Rocket League rank or playing strength. State coordinates, relative observations, the 90-action table, jump edges and 15 Hz decision rate match the upstream policy interface; car boost is consumed normally. A kickoff approach routine supports the learned policy, as upstream Nexto also uses a kickoff routine. Worker requests are bounded to one at a time, and stale predictions are discarded at kickoffs.

The Nexto model and adapted observation/action component are **CC BY-NC-SA 4.0**, separate from the project's MIT code. See [Nexto attribution and terms](assets/nexto/CREDITS.md). ONNX Runtime Web is MIT licensed with its notices in `lib/nexto/vendor/`. `tools/export-nexto.py` reproduces the conversion and verifies logits against the official TorchScript model. `tools/nexto-observation-fixture.py` checks the adapter against the official observation builder.

## Controls and rules

- **Drive:** W/S or arrows; **steer:** A/D; **jump/dodge:** Space; **boost:** Left Shift; **drift:** E; **air roll:** Q/E; **ball camera:** C; **pause:** Esc/P; **score:** hold Tab; **quick chat:** 1–3, then 1–4; **mute:** M.
- Assisted aerial mode: hold Space to jump, then hold Shift to pitch upward and climb (W is optional). K/I override nose up/down; Q/E air-roll. Manual aerial mode uses W/S for pitch. Controls can be rebound in Settings.
- Controllers use the left stick to steer/pitch, triggers to drive/reverse, A/✕ to jump, X/□ to boost, LB/L1 for drift/air roll and Y/△ for ball camera. A second controller enables local split screen.
- Matches last five minutes. A tie goes to sudden-death overtime. Large boost pads refill to 100; small pads add 12. Free Play provides unlimited boost and aerial, wall-dribble, save and kickoff drills.

## Validation

Run these commands from the repository root:

```sh
node --check game.js
node tests/physics-smoke.js
node tests/kickoff-physics.test.js
node tests/wall-physics.test.js
node tests/wall-entry-browser.js
node tests/ai-regression.test.js
node tests/nexto.test.js
node tests/match-clock.test.js
node tests/aerial-controls.test.js
node tests/flip-physics.test.js
node tests/replay.test.js
node tests/car-audio.test.js
node tests/goal-anthems.test.js
node tests/ball-camera.test.js
node tests/car-recovery.test.js
node tests/landing.test.js
node tests/mini-crowd.test.js
node tests/scorpion-body.test.js
node tests/goal-effects.test.js
node tests/scene-utils.test.js
node tests/match-features.test.js
node tests/browser-smoke.js
node tests/match-features-browser.js
npm ci --prefix server
npm test --prefix server
npm ci --prefix tests/online
node tests/online-browser-smoke.js
node tests/ranked-browser-smoke.js
```

The browser suite requires system Chrome/Chromium and Node.js 22 or newer. `CHROME_BIN` can select a different installed Chrome executable. It starts its own local HTTP server and checks WebGL startup, the lobby, explosion selection and cleanup, the real arena geometry, Free Play, scoring, camera settings, kickoff and driving. The effects suite checks all eight animations at three quality levels and verifies resource disposal. The clock suite covers slow-frame timing and pause. The aerial suite starts a car on its wheels and verifies assisted and manual takeoffs. Text fields accept bound keys normally; starting play or leaving the tab clears held keyboard input. CI runs these checks.

## Files and credits

- `game.js`: gameplay, arena, physics, AI and cameras.
- `index.html`, `style.css`, `lobby.css`: lobby, settings and match HUD.
- `lib/goal-effects.js`: original procedural 3D celebrations.
- `lib/scene-utils.js`: static stadium batching.
- `lib/replay.js`, `lib/car-audio.js`: replay sampling, speed conversion and layered engine audio.
- `lib/ball-camera.js`: stable ball/chase camera rig with the original FOV behaviour.
- `assets/octane/`: credited Octane model and textures; see [asset credits](assets/octane/CREDITS.txt).
- All three real car bodies and their four wheel pivots are bundled as native Three.js geometry in each model folder's `body.js`. Garage choices work immediately even if GLTF/GLB, binary, or texture downloads fail. Successful downloads upgrade the texture detail. Rebuild bodies with `python tools/bundle-car-bodies.py`.
- `assets/fennec/`, `assets/scorpion/`: models supplied by the project owner, converted to web assets with four wheel pivots. Scorpion uses external glTF geometry and resized texture maps for reliable loading. Fennec retains its materials; its three external normal maps were absent from the FBX.
- `tools/convert-car-assets.py`: Blender conversion script for the supplied FBX files.
- Three.js is distributed under its included [MIT licence](lib/THREE-LICENSE.txt).

This project uses original procedural arena and effect geometry. It is an independent car-soccer game.
