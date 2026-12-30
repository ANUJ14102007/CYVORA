# CYVORA feature inventory

See the Unseen. Secure the Future.

AI-Powered Cybersecurity & Real-Time Intelligence

Powered by ANUJ GOYAL

See [product names and availability](MASTER_ROADMAP.md#official-product-catalogue) for nested workspaces.

Generated from homeDirectory.ts and the full workspace registry. Run `node check-directory.mjs --write` to update this file.

109 workspace entries and 105 shortcuts across 10 categories. Requirements hide unavailable entries. Counts exclude repeat links, saved data, individual slider values and object action variants.

Every object includes Explore, Customize, Studio and Favorite. Fullscreen appears where supported. All worlds reuse the Explore environment presets. Simulation links open the corresponding laboratory object. Commands call the existing palette handlers.

## Homepage filters

The homepage has up to 25 unique tools. Device capabilities, starred scenes and recent projects determine availability. AI Tools includes local rules and opt-in model workflows.

- All Features — 25
- AI Tools — 4
- 3D Universe — 3
- Creative Studio — 3
- Animation — 3
- Interaction — 4
- Projects — 4
- Settings — 4

## Homepage order

| # | Name | Filter | Registry ID | Finish or condition |
| --- | --- | --- | --- | --- |
| 1 | Cybersecurity | Interaction | security |  |
| 2 | CYVORA Intelligence | AI Tools | ai-hub |  |
| 3 | Mouse and touch | Interaction | controls |  |
| 4 | Command palette | Interaction | commands |  |
| 5 | Scene Creator | AI Tools | create |  |
| 6 | Quantum Energy Sphere | 3D Universe | obj-sphere |  |
| 7 | Black Hole | 3D Universe | obj-blackhole |  |
| 8 | Interactive Galaxy | 3D Universe | obj-galaxy |  |
| 9 | Scene Builder | Creative Studio | studio |  |
| 10 | Animation Studio | Animation | animation |  |
| 11 | Scene Suggestions | AI Tools | suggestions |  |
| 12 | Smart Scene Customization | AI Tools | variations |  |
| 13 | Material Editor | Creative Studio | material |  |
| 14 | Lighting and Camera Editor | Creative Studio | lighting |  |
| 15 | Keyframe Editor | Animation | keys |  |
| 16 | Cinematic Motion Presets | Animation | presets |  |
| 17 | Gesture-Based Object Control | Interaction | gesture | camera |
| 18 | Import Scene JSON | Projects | import | storage |
| 19 | Scene Configuration Export | Projects | export-config |  |
| 20 | High-Resolution Screenshot | Projects | snapshot | webgl |
| 21 | Saved Projects | Projects | gallery |  |
| 22 | Real-Time Performance Monitor | Settings | performance |  |
| 23 | Dynamic Theme Customization | Settings | themes |  |
| 24 | Liquid Glass Settings | Settings | liquid |  |
| 25 | Advanced Motion Controller | Settings | motion-options |  |

## Advanced workspace entries

These remain available outside the main card grid.

- **Explore the universe** — Explore, Immersive experience, Galaxy map, Guided tour, Compare objects, Object finder, Deep Space, Quantum Realm, Neon Grid, Crystal Dimension, Digital Ocean, Cosmic Nebula, Particle Storm, Abstract Cyber City, Particle Universe, Magnetic Field, Solar System, Deep Cosmic Space, Liquid Crystal Universe, Neon Metropolis, Quantum Laboratory, Cosmic Storm, Digital Aurora, Holographic Grid, Floating Crystal Islands, Magnetic Energy Field, Abstract Mirror Dimension, Bioluminescent Ocean, Interstellar Nebula
- **Scene creator** — AI Studio, Try a command
- **Interactive objects** — DNA Double Helix, Quantum Torus, Crystal Cube, Neural Network, Atomic Structure, Animated Wave Surface, Liquid Metal Sphere, Solar System, Holographic Planet, Tesseract Projection, Möbius Strip, Magnetic Field, Quantum Rings, Fractal Structure, Energy Reactor, Particle Tornado, Crystal Cluster, Ocean Planet, Binary Gravity
- **Creative studio** — CYVORA Labs, Transform and geometry, Color editor, Camera editor, Particle editor, Environment editor, Before and after, Scene tools, Share and transfer
- **Animation studio** — Animate an object, Camera animation, WebM recording
- **Motion and simulation** — Binary gravity, Particle tornado, Orbital motion, Wave interference, Magnetic field, Atomic orbits
- **Interaction tools** — Radial controller, Cinematic mode, Focus mode, Fullscreen, Voice commands, Audio visualization
- **Projects and gallery** — Save a scene, Manage projects, Creator profile
- **Make it yours** — Interface appearance, Dynamic colors, Layout and themes, Audio settings, Motion and contrast
- **Performance and system** — Benchmark, Graphics quality, Storage and privacy, Help and shortcuts

## Full registry

## Explore the universe

| Entry | Group | Destination | Requires |
| --- | --- | --- | --- |
| Explore | Card | #/explore |  |
| Environment selector | explore | #/explore / environment |  |
| Immersive experience | Card | #/experience |  |
| Previous and next | experience | #/experience / steps |  |
| Zoom | experience | #/experience / zoom |  |
| Galaxy map | Card | #/explore / map |  |
| Guided tour | Card | #/experience / tour |  |
| Camera paths | tour | #/experience / paths |  |
| Start tour | tour | action / tour |  |
| Compare objects | Card | #/explore / compare |  |
| Object finder | Card | #/explore / object-search |  |
| Recently viewed | find | #/explore / object-search / Recent |  |
| Favorites | find | #/explore / object-search / Favorites |  |
| Deep Space | Card | world / Deep Space |  |
| Quantum Realm | Card | world / Quantum Realm |  |
| Neon Grid | Card | world / Neon Grid |  |
| Crystal Dimension | Card | world / Crystal Dimension |  |
| Digital Ocean | Card | world / Digital Ocean |  |
| Cosmic Nebula | Card | world / Cosmic Nebula |  |
| Particle Storm | Card | world / Particle Storm |  |
| Abstract Cyber City | Card | world / Abstract Cyber City |  |
| Particle Universe | Card | world / Particle Universe |  |
| Magnetic Field | Card | world / Magnetic Field |  |
| Solar System | Card | world / Solar System |  |
| Deep Cosmic Space | Card | world / Deep Cosmic Space |  |
| Liquid Crystal Universe | Card | world / Liquid Crystal Universe |  |
| Neon Metropolis | Card | world / Neon Metropolis |  |
| Quantum Laboratory | Card | world / Quantum Laboratory |  |
| Cosmic Storm | Card | world / Cosmic Storm |  |
| Digital Aurora | Card | world / Digital Aurora |  |
| Holographic Grid | Card | world / Holographic Grid |  |
| Floating Crystal Islands | Card | world / Floating Crystal Islands |  |
| Magnetic Energy Field | Card | world / Magnetic Energy Field |  |
| Abstract Mirror Dimension | Card | world / Abstract Mirror Dimension |  |
| Bioluminescent Ocean | Card | world / Bioluminescent Ocean |  |
| Interstellar Nebula | Card | world / Interstellar Nebula |  |

## Scene creator

| Entry | Group | Destination | Requires |
| --- | --- | --- | --- |
| Text to scene | Card | #/create / prompt |  |
| CYVORA Intelligence | Card | #/ai-hub |  |
| AI Studio | Card | #/ai-studio |  |
| Speak a prompt | create | #/create / speak | voice |
| Try a command | Card | #/create / examples |  |
| Command history | examples | #/create / history | history |
| Scene suggestions | Card | #/create / suggestions |  |
| Environment | suggestions | #/create / suggest-world |  |
| Material | suggestions | #/create / suggest-material | surface |
| Lighting | suggestions | #/create / suggest-light |  |
| Scene variations | Card | #/create / variation |  |
| Palette | variations | #/create / suggest-color |  |
| Animation | variations | #/create / suggest-animation |  |

## Interactive objects

| Entry | Group | Destination | Requires |
| --- | --- | --- | --- |
| Quantum Energy Sphere | Card | object / sphere |  |
| DNA Double Helix | Card | object / dna |  |
| Quantum Torus | Card | object / torus |  |
| Particle Galaxy | Card | object / galaxy |  |
| Crystal Cube | Card | object / cube |  |
| Neural Network | Card | object / neural |  |
| Atomic Structure | Card | object / atom |  |
| Animated Wave Surface | Card | object / wave |  |
| Liquid Metal Sphere | Card | object / liquid |  |
| Black Hole Visualization | Card | object / blackhole |  |
| Solar System | Card | object / solar |  |
| Holographic Planet | Card | object / planet |  |
| Tesseract Projection | Card | object / tesseract |  |
| Möbius Strip | Card | object / mobius |  |
| Magnetic Field | Card | object / magnetic |  |
| Quantum Rings | Card | object / rings |  |
| Fractal Structure | Card | object / fractal |  |
| Energy Reactor | Card | object / reactor |  |
| Particle Tornado | Card | object / tornado |  |
| Crystal Cluster | Card | object / cluster |  |
| Ocean Planet | Card | object / world |  |
| Binary Gravity | Card | object / gravity |  |

## Creative studio

| Entry | Group | Destination | Requires |
| --- | --- | --- | --- |
| CYVORA Studio | Card | #/studio |  |
| CYVORA Labs | Card | #/laboratory / object-picker |  |
| Transform and geometry | Card | #/studio / transform |  |
| Size and speed | transform | #/studio / motion |  |
| Material editor | Card | #/studio / material |  |
| Lighting and effects | Card | #/studio / render |  |
| Balance lighting | lighting | #/create / suggest-light |  |
| Color editor | Card | #/studio / colors |  |
| Camera editor | Card | #/studio / camera |  |
| Camera movement | camera | #/studio / movement |  |
| Field of view | camera | #/studio / depth |  |
| Particle editor | Card | #/studio / render |  |
| Spread and movement | particles | #/studio / depth |  |
| Environment editor | Card | #/laboratory / environment-picker |  |
| Before and after | Card | #/laboratory / before |  |
| Scene tools | Card | #/studio / tools |  |
| Randomize scene | tools | command / randomize |  |
| Share and transfer | Card | #/laboratory / transfer |  |
| Copy link | transfer | #/laboratory / share |  |
| Export settings | transfer | #/laboratory / export-config |  |
| Import settings | transfer | #/laboratory / import-config |  |

## Animation studio

| Entry | Group | Destination | Requires |
| --- | --- | --- | --- |
| Animation timeline | Card | #/animation / timeline |  |
| Duration and speed | animation | #/animation / speed |  |
| Interpolation | animation | #/animation / interpolation |  |
| Keyframe editor | Card | #/animation / keys |  |
| Move key | keys | #/animation / move-key |  |
| Save animation | keys | #/animation / save-timeline |  |
| Load animation | keys | #/animation / load-timeline |  |
| Animate an object | Card | #/animation / key-properties |  |
| Camera animation | Card | #/animation / camera |  |
| WebM recording | Card | #/animation / record | webm |
| Motion presets | Card | #/animation / presets |  |
| Floating | presets | preset / Floating |  |
| Orbit | presets | preset / Orbit |  |
| Pulse | presets | preset / Pulse |  |
| Breathing | presets | preset / Breathing |  |
| Spiral | presets | preset / Spiral |  |
| Energy Wave | presets | preset / Energy Wave |  |
| Energy Burst | presets | preset / Energy Burst |  |
| Cinematic Reveal | presets | preset / Cinematic Reveal |  |
| Particle Explosion | presets | preset / Particle Explosion |  |

## Motion and simulation

| Entry | Group | Destination | Requires |
| --- | --- | --- | --- |
| Binary gravity | Card | simulation / gravity |  |
| Particle tornado | Card | simulation / tornado |  |
| Orbital motion | Card | simulation / solar |  |
| Wave interference | Card | simulation / wave |  |
| Magnetic field | Card | simulation / magnetic |  |
| Atomic orbits | Card | simulation / atom |  |

## Interaction tools

| Entry | Group | Destination | Requires |
| --- | --- | --- | --- |
| Mouse and touch | Card | #/experience |  |
| Reset camera | controls | command / camera |  |
| Next object | controls | command / object |  |
| Command palette | Card | action / commands |  |
| Radial controller | Card | action / radial |  |
| Pause or resume | radial | command / pause |  |
| Toggle particles | radial | command / particles |  |
| Cinematic mode | Card | command / cinema |  |
| Focus mode | Card | command / focus |  |
| Fullscreen | Card | command / fullscreen | fullscreen |
| Voice commands | Card | command / voice | voice |
| Motion camera | Card | #/experience / gestures | camera |
| Audio visualization | Card | #/settings / reactive | audio |

## Projects and gallery

| Entry | Group | Destination | Requires |
| --- | --- | --- | --- |
| Saved projects | Card | #/gallery |  |
| Search and sort | gallery | #/gallery / projects |  |
| Favorites | gallery | #/gallery / projects / Favorites |  |
| Recently opened | gallery | #/profile / opened |  |
| Save a scene | Card | action / library | storage |
| Import a project | Card | #/gallery / import | storage |
| Manage projects | Card | #/gallery / manage | projects |
| Rename | manage | #/gallery / rename-project | projects |
| Duplicate | manage | #/gallery / duplicate-project | projects |
| Export JSON | manage | #/gallery / export-project | projects |
| Scene screenshot | Card | #/laboratory / snapshot | webgl |
| Creator profile | Card | #/profile |  |
| Favorite objects | profile | #/profile / favorites |  |
| Export my data | profile | #/profile / personal-export |  |

## Make it yours

| Entry | Group | Destination | Requires |
| --- | --- | --- | --- |
| Interface appearance | Card | #/settings / appearance |  |
| Original | settings | command / look-Original |  |
| Liquid Glass | settings | command / look-Liquid Glass |  |
| Liquid Crystal | settings | command / look-Liquid Crystal |  |
| Holographic | settings | command / look-Holographic |  |
| Minimal | settings | command / look-Minimal |  |
| Cinematic | settings | command / look-Cinematic |  |
| Liquid Glass | Card | liquid / liquid |  |
| Tint and reflections | liquid | liquid / tint |  |
| Color presets | liquid | liquid / palette |  |
| Sync with scene | liquid | liquid / sync |  |
| Dynamic colors | Card | liquid / light |  |
| Theme library | Card | #/settings / themes |  |
| Cyber Blue | themes | Theme / Cyber Blue |  |
| Quantum Violet | themes | Theme / Quantum Violet |  |
| Matrix Green | themes | Theme / Matrix Green |  |
| Solar Flare | themes | Theme / Solar Flare |  |
| Blood Moon | themes | Theme / Blood Moon |  |
| Arctic Core | themes | Theme / Arctic Core |  |
| Titanium Silver | themes | Theme / Titanium Silver |  |
| Andromeda | themes | Theme / Andromeda |  |
| Black Diamond | themes | Theme / Black Diamond |  |
| Aurora | themes | Theme / Aurora |  |
| Neon Tokyo | themes | Theme / Neon Tokyo |  |
| Cosmic Gold | themes | Theme / Cosmic Gold |  |
| Deep Ocean | themes | Theme / Deep Ocean |  |
| Infrared | themes | Theme / Infrared |  |
| Ghost White | themes | Theme / Ghost White |  |
| Create a theme | themes | #/settings / theme-editor |  |
| Next theme | themes | command / theme |  |
| Layout and themes | Card | #/settings / layout |  |
| Audio settings | Card | #/settings / sound | audio |
| Toggle sound | sound | command / audio | audio |
| Motion and interaction | settings | #/settings / interaction |  |
| Motion and contrast | Card | #/settings / accessibility |  |

## Performance and system

| Entry | Group | Destination | Requires |
| --- | --- | --- | --- |
| Cybersecurity | Card | #/security |  |
| CYVORA Command | security | #/security/operations |  |
| CYVORA Intel | security | #/security/intel |  |
| CYVORA Guard | security | #/security/phishing |  |
| CYVORA Verify | security | #/security/verify |  |
| CYVORA Sentinel | security | #/security/sentinel |  |
| CYVORA Shield | security | #/security/shield |  |
| CYVORA Vault | security | #/security/vault |  |
| CYVORA Trace | security | #/security/forensics |  |
| CYVORA Atlas | security | #/security/globe |  |
| CYVORA Academy | security | #/security/academy |  |
| CYVORA Arena | security | #/security/arena |  |
| CYVORA Cortex | security | #/security/cortex |  |
| CYVORA Security Labs | security | #/security/labs |  |
| CYVORA Reports | security | #/security/reports |  |
| CYVORA Awareness | security | #/security/awareness |  |
| CYVORA Pulse | Card | #/performance |  |
| Live monitor | performance | action / monitor |  |
| Render resolution | performance | #/performance / resolution |  |
| Benchmark | Card | #/performance / benchmark | webgl |
| Export results | benchmark | #/performance / report | webgl |
| Graphics quality | Card | #/settings / graphics |  |
| Battery Saver | graphics | command / Battery Saver |  |
| Performance | graphics | command / Performance |  |
| Balanced | graphics | command / Balanced |  |
| High | graphics | command / High |  |
| Ultra | graphics | command / Ultra |  |
| Adaptive quality | graphics | #/settings / auto-quality |  |
| Cycle quality | graphics | command / quality |  |
| Reset controls | graphics | #/settings / reset-config |  |
| Storage and privacy | Card | #/settings / privacy |  |
| Help and shortcuts | Card | #/help |  |
| Replay guide | help | action / guide |  |
| Back to top | help | action / top |  |
