# Babylon Drive

Babylon Drive is a browser-based driving and flight game. It runs locally with
the bundled Babylon.js runtime and models. Start a static web server from the
repository root (for example, `python3 -m http.server`) and open
`http://localhost:8000`.

## Project layout

| Folder | Contents |
| --- | --- |
| `assets/models/glb/` | GLB aircraft |
| `assets/models/obj/` | OBJ aircraft, vehicles, and scene, plus their MTL materials |
| `assets/textures/` | Airline and aircraft image assets |
| `assets/audio/` | Engine, altitude-callout, and other audio |
| `licenses/` | Bundled model license notices |
| `vendor/` | Babylon.js runtime and loaders |

The vehicle picker includes the A380, 777-300ER, DC-10, CRJ700, ATR 42, SR22,
Saab 340B, UH-60, and SUV. The Saab's flight deck is available from its cockpit
camera. The bus, train, and urban OBJ assets are also available to the game.

## Model sources and licenses

| File | Model | Source and license |
| --- | --- | --- |
| `assets/models/obj/saab340.obj` | Saab 340B exterior | Converted from [FGMEMBERS-TERRAGIT/terraGIT](https://github.com/FGMEMBERS-TERRAGIT/terraGIT), GPL-2.0 (`licenses/SAAB340-GPL-2.txt`) |
| `assets/models/obj/cockpit-xplane.obj` | Cessna cockpit (X-Plane OBJ8 format, not Wavefront, and not loaded by the game at the moment) | [zeta976/Cessna-152](https://github.com/zeta976/Cessna-152), CC BY-NC 4.0 (`licenses/Cessna-152-LICENSE.txt`) |
| `assets/models/obj/uh60.obj` | Sikorsky UH-60 | [Vyrtuoz/Tacview](https://github.com/Vyrtuoz/Tacview), GPL-3.0 (`licenses/UH60-GPL-3.txt`) |
| `assets/models/obj/suv.obj` | SUV | [LonePineGames/newcity-public](https://github.com/LonePineGames/newcity-public), CC BY-NC-SA 4.0 (`licenses/SUV-CC-BY-NC-SA-4.txt`) |
| `assets/models/obj/bus.obj`, `train.obj`, `urban.obj` | Bus, train, and urban scene | [ladybug-tools/3d-models](https://github.com/ladybug-tools/3d-models), MIT (`licenses/Ladybug-3D-MODELS-MIT.txt`) |

The Saab OBJ is a converted derivative of the GPL-2.0 source model; the cockpit,
UH-60, and SUV files are bundled without modification.

## Regional flights and shared traffic

Generated cities cover 16 × 16 km. Press N to cycle between Central and four
regional airports. The amber runway is your destination. Radar is north-up,
with distant contacts pinned to its edge. Distances are nautical miles.

Hold ↑ and pull back with S at 60 kt in the SR22 or 90 kt in other airplanes.
Use W to lower the nose, A/D to bank, Q/E for rudder, F for flaps, G for gear,
B for spoilers, X for the cockpit, and Space for wheel brakes. The approach
start holds speed and follows a shallow descent until you take over. In a stall,
release S, add power, level the wings and let the nose drop before pulling up.
Flight tuning is for the game's short runways.

Auto multiplayer uses a public EMQX MQTT WebSocket relay and a local
BroadcastChannel. Players on the same map automatically see one another as
simplified vehicles or walkers with cyan radar contacts. Rail uses separate
rooms. Races and interiors stay local. Each client shows up to 24 peers.
Traffic is visual only. Collisions, AI, weather and scores are simulated locally.

The public topic carries a random session ID, sequence number, vehicle category
and game position and rotation. Anyone can observe or imitate traffic. Uncheck
Auto multiplayer before starting to disable networking. If the relay is blocked
or unavailable, play continues locally. Online indicates a confirmed broker
subscription. No server code or build step is needed on GitHub Pages.

Run the regression tests with Node.js 22+ using `node --test tests/*.cjs`.

## Lake archipelago

South of the city a large lake (`islands.js` holds its layout) surrounds five
islands. **Palm Bay Resort** (hotels, pool courtyard, spa, market, beach club,
volleyball court and a runway) and **Sunset Cay Resort** (lighthouse, beach
bar, yoga deck, campfire, fireworks pad and overwater bungalows) are fully
explorable; Pelican Rock, Turtle Shoal and Coral Spit are small islets.

Choose **Start at Resort** to arrive on foot. Walk up to a sign or marker and
press **E** to use it: swim laps, order food, light the lighthouse beacon,
launch fireworks, wait for sunset or night and more. Most actions award
Explorer Points. Pedestrians can't wade into deep water, so take the free
passenger ferry from any pier (Mainland Harbour, both resort docks and the
islets) or drive, boat or fly across. The **Resort Market** at Palm Bay offers a shell
hunt for eight glowing shells scattered over the islands.

## Resus Bay 2

Choose **Start at ER** to start on foot beside an ambulance outside Emergency.
On a regular city trip use **Find ER** to show a relative bearing and straight-line
distance to the nearest entrance. Press **E** on the pavement by the red sign
or after stopping a road vehicle in front of it. The shortcut uses Toronto
when a special map is selected.

Choose a difficulty and click **Start shift** with a keyboard and mouse.
The lobby and waiting room overlook your current street. Walk through the
sliding doors marked **EXIT / BABYLON DRIVE** to finish your shift and return
on foot. You can also press **Esc** and click **End shift & return to city**.
Local traffic continues outside. Multiplayer reconnects when you leave.

The interior is adapted from a bundled copy of the full hospital from
[ethannerd3/Resus at f1b0145](https://github.com/ethannerd3/Resus/tree/f1b014572ec027ae5a8e9b3b2b5a3339ec8c2349)
using Experiment's local Babylon.js runtime. It loads only when you enter.

## Advanced flight and camera

Select a fixed-wing plane and choose **Advanced** under Flight controls.
Standard remains the default. For a first test, choose Airborne, press **P**
and **T**, then use the panel to select 150 kt, 1,200 ft and a new heading.

- Up/Down or Shift/Ctrl change throttle. Release to keep the current setting.
- Left and right brackets adjust nose-down and nose-up trim.
- P controls autopilot in flight and still runs pushback at a gate.
  AP follows HDG and FT. Steering, pitch, rudder or trim overrides it.
- T toggles airspeed hold in Advanced. Manual throttle or braking overrides it.
  Both systems disengage in a stall. Targets are limited by aircraft performance.
- N selects the next airport. H copies its current bearing into HDG once.
  You handle terrain clearance, approach and landing.

Drag on the scene to orbit, or look around in the cockpit. Right-drag to pan,
scroll to zoom and press 0 to recenter. Press M for an independent camera.
Use I/K to move forward/back, J/L to strafe and U/O to rise/descend.
Press M again to follow. The simulation continues while you move the camera.


## Arcade

Across from the main ER in each generated city, look for the cyan Arcade sign.
Use **Start at Arcade** to spawn at the door, or **Find Arcade** for a bearing
and distance. Press E outside to enter the 40 x 30 m hall, which has 18 cabinets. Inside, W/S walks, A/D turns, Z/X sidesteps, dragging looks
around and the wheel zooms. Walk up to a machine and press E, click the cabinet
or press its number. Choose Start game or press Space.

Games include Night Shift, Sky Thread, Pulse Grid, Orbit Haul, Prism Break, FlipIt,
Endless Downhill, Neon Breakout, Purple Circles, Metric Tower Defense, New Sky,
Holdout, Blocky Snake, Neon Pong, Memory Match, Whack-a-Block, Block Stack and Paint Crew Swirl
(the standalone pages `snake.html`, `pong.html`, `memory.html`, `whack.html` and
`stack.html` can also be opened directly).

[Paint Crew Swirl](paint-crew.html) is cabinet 18 on the back wall, immediately
left of New Sky. Pick a pet, add paint and drag the paw brush through each spot.
Keep brushing until the colors blend, then press **Done** to check your match.
Use **Back to Arcade** to return to the hall.

High scores save in this browser when storage is available. Esc closes a game.
Walk out the marked exit, press Esc in the hall or use **Exit to city** to return.

### Don't Press 13 — Neon Rush

The arcade's 18th cabinet runs `dontpress13.html`, a Babylon.js browser adaptation of the uploaded Roblox `DontPress13_Rush.rbxlx`. It features a five-by-five tile arena, the Press 13 hard mode (double reward, 60 HP hits), movement and jumping, shields, healing, points/streaks, and survival rounds including Volt, Power Cut, Switch Sides, Laser Sweep, Riptide, Skyfall, The Watcher, Afterimage, Shockwave and Overdrive. This is a standalone single-player adaptation, not a direct execution of Roblox Lua or a Roblox multiplayer server.

## Places you can walk into

Every interior hides the city while you are inside. Drag to look around, use the
wheel to zoom, and press **E** at glowing markers. The first use of most spots
awards Explorer Points.

| Place | Where | What is inside |
| --- | --- | --- |
| Airport terminal | Mainland terminal (now with a 1 km runway, international wings, cargo sheds and fuel farm), island airport and runway-side gate | Live departures boards, windows onto the apron, a jet bridge and a walkable airliner cabin. Press E in the cabin to fly to the resort airport: you stay in the cabin for a 42-second flight (taxi, take-off roll, climb, cruise, descent, landing) while the cabin windows show the real world outside (the airport, the city, the lake and the islands, rendered live from the aircraft's position along its route), and E skips to arrival. After landing you stand in the arrivals hall: walk to the green EXIT and out to the taxi rank (yellow cabs; E opens a free ride to the city, Blocktown, the harbour, the airports or the resort spots). There are ranks at the mainland terminal, the arrivals gate and the resort airport |
| Subway | River Line station entrance | A tunnel platform with a train every 20 seconds. Board when the doors open, ride to the next station and hop off |
| Condos and hotel | Harbour Condo, Maple Towers, Sunset Heights, Grand Hotel | Lobby with pool, hot tub and gym, working stairs and elevator, swinging suite doors and a sky lounge |
| Supermarkets, mall, pet store | Mainland, island and Blocktown | Aisles, food court, aquariums and roaming pets, checkouts and sliding doors |
| Public library | Blocktown Park, north-east corner | Stacks of readable books (read a book for Explorer Points), a kids' story corner, a circulation desk and a computer lab. Each PC opens a built-in Windows 7 style desktop (`win7.html`: start menu, draggable windows, Notepad, Calculator, Paint, a library catalog and the milottc.github.io/haha page). Tabs also switch straight to haha or to the online win7simu.visnalize.com simulator, which refuses to be embedded and so opens in a new tab |
| Houses | Every house | Front doors swing open as you approach |

Every ferry stop has a terminal: a waiting shelter, ticket kiosk, a live timetable
and a moored ferry. Mainland Harbour also has a container yard, a crane and a
street of shops, cafes and flats leading down to the water.

The loading screen is animated and shows tips while the city builds. The Ferry
(any pier) fades to a sailing card, then drops you at the destination pier.

## Chat and rooms

Press **Enter** while playing to chat. Set your **name** and an optional **room code** on the home screen.
Everyone using the same code (and the same map) shares a private room: they see each other and each other's
chat. With **Safe co-op** ticked, chat only works inside a room code, so public rooms stay chat-free; untick it
to chat in the public room. Messages are plain text, at most 120 characters, rate limited, and can be muted
from the chat panel. There is no voice. Chat travels over the same public relay as player positions, so
don't share personal information.

## Downtown civic blocks

The main downtown has its own public buildings, each replacing one ordinary block and enterable with **E**:
a **Central Library** and a **Branch Library**, the **Downtown Arena** (live concerts), the **Downtown
Stadium** (soccer matches), a **Downtown Mall**, the **City Market** supermarket and a **Pet Store**. They reuse
the same interiors as Blocktown and the mainland.

## Blocktown

East of the highway ring, past the condo outskirts, a blocky downtown has paved
roads with crosswalks and street lamps. It includes:

- **City Stadium** - a soccer match is always on. Score and clock follow a 10
  minute cycle, goals trigger a celebration, and you can walk up the stands.
- **Block Arena** - a band plays all the time with beams, an LED wall, a dancing
  crowd and synthesized music. Dance in the pit or watch from the balcony.
- **Blocktown Mall** with a large parking lot, plus a corner supermarket and a
  four-deck parking garage.
- **Parks** with a pond and fountain, playground, gazebo and picnic tables, a
  neighbourhood soccer pitch with players, a basketball court and a skate park.
- **Townsfolk** stroll the sidewalks, and **Start in Blocktown** on the start menu spawns you in the plaza.
- **Classic downtown** - brick apartments, a columned bank, the Grand Hotel, a
  cinema, a diner and a clock tower whose hands follow real time.

## OBJ models and animation notes

- OBJ files now load from their own folder, so `Bus.mtl`, `Train.mtl` and `model.mtl` resolve (they used to 404 from the site root).
- Models with no normals or materials (the Saab 340 and parts of the UH-60) get smooth normals and a plain material, instead of rendering as a flat white silhouette. The bus and train are painted by material name, and the Saab is tinted by height.
- The on-foot character and the street pedestrians swing their arms and legs from the shoulders and hips. The player also bobs, leans into the walk, tilts into turns and breathes when standing still.
- The screen cross-fades whenever you go into or come out of an interior.
