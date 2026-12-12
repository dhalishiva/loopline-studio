# Loopline

A miniature Tokyo you can play. Four trains run through a procedural city to the rhythm of a sixteen-step sequencer. The browser synthesizes all audio and renders the scene locally.

![The Loopline studio at midnight](public/preview.jpg)

## Playing

- Press **Space** or tap Play. Click a step number to jump to it.
- Tap a pad to toggle it. Hold or right-click to pick the pitch or drum sound.
- Click the cover to load a demo or clear the pattern. Use the dice to generate a variation and Ctrl/Cmd+Z to undo it.
- Use Mixer to set each instrument, level and delay send. Each row also has a mute control.
- Drag to orbit, scroll to zoom or choose a train from City view. Press **C** for cinematic mode and **Esc** to return.
- Share copies a URL with the mix in its fragment. Anyone with the link can open a separate copy. The latest mix automatically saves in local storage on this browser.

## Development

Use Node.js 22.12+ or Node.js 24. Install with `npm ci` and run `npm run dev`. The production build is `npm run build` and writes a static site to `dist`. Use `npm run preview` to test it. No credentials, cloud data, or server functions are needed.

React and TypeScript drive the studio. The Web Audio clock schedules the instruments and drives the playhead, train movement and rail lights. React Three Fiber and Three.js render the meshes, a canvas texture atlas, a reflected river and GLSL weather effects. The live scene requires WebGL 2. Devices without it get a still from the scene and can use the sequencer.

Fonts are Manrope, Space Grotesk and Noto Sans JP via Fontsource. Icons are from Lucide.
