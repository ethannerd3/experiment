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
| `assets/models/obj/cockpit-xplane.obj` | Cessna cockpit | [zeta976/Cessna-152](https://github.com/zeta976/Cessna-152), CC BY-NC 4.0 (`licenses/Cessna-152-LICENSE.txt`) |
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

Run the regression tests with Node.js 22+ using `node --test tests/simulation.cjs`.

## Resus Bay 2

Choose **Start at ER** to start on foot beside an ambulance outside Emergency.
On a regular city trip use **Find ER** to show a relative bearing and straight-line
distance to the nearest entrance. Press **E** on the pavement by the red sign
or after stopping a road vehicle in front of it. The shortcut uses Toronto
when a special map is selected.

Choose a difficulty and click **Start shift** with a keyboard and mouse.
Press **Esc** to release the mouse, then **End shift & return to city** to
close the single-player shift. The city stays paused and reconnects to traffic
when you return. Leaving ends the current shift.

The interior is a bundled copy of the full hospital from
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
