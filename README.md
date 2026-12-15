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
