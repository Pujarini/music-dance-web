# music-dance-web

An interactive one-screen web experiment inspired by the visual structure of `rick.dhr.wtf`, rebuilt as a static site with a WebGL ASCII silhouette, local video/audio assets, and a canvas-rendered editorial text overlay.

The current `develop` branch integrates [`@chenglou/pretext`](https://github.com/chenglou/pretext) to power the text layout engine instead of relying entirely on handwritten line-breaking logic.

Live site:
- [https://never-gonna-give-you-up-dance.netlify.app/](https://never-gonna-give-you-up-dance.netlify.app/)

Repository:
- [https://github.com/Pujarini/music-dance-web](https://github.com/Pujarini/music-dance-web)

## What It Does

- Renders a moving ASCII-style silhouette with WebGL on a fullscreen canvas
- Plays synced local video and audio after a user gesture
- Draws a text layer on a second canvas to create the editorial overlay effect
- Uses `pretext` to measure and flow text line-by-line across changing widths
- Adapts the composition for both desktop and mobile screens

## Project Structure

- [index.html](/Users/pujarinijena/Documents/New%20project/index.html): page shell, canvas layers, controls
- [app.js](/Users/pujarinijena/Documents/New%20project/app.js): WebGL rendering, media setup, overlay text layout, `pretext` integration
- [vendor/pretext/layout.js](/Users/pujarinijena/Documents/New%20project/vendor/pretext/layout.js): vendored `pretext` layout runtime
- [vendor/pretext/analysis.js](/Users/pujarinijena/Documents/New%20project/vendor/pretext/analysis.js): text segmentation and analysis
- [vendor/pretext/measurement.js](/Users/pujarinijena/Documents/New%20project/vendor/pretext/measurement.js): canvas-based text measurement helpers
- [vendor/pretext/line-break.js](/Users/pujarinijena/Documents/New%20project/vendor/pretext/line-break.js): line-breaking logic used by `layoutNextLine()`
- [vendor/pretext/bidi.js](/Users/pujarinijena/Documents/New%20project/vendor/pretext/bidi.js): bidi support used by the runtime
- [rick_tiny.mp4](/Users/pujarinijena/Documents/New%20project/rick_tiny.mp4): local video source
- [rick_audio_sm.m4a](/Users/pujarinijena/Documents/New%20project/rick_audio_sm.m4a): local audio source

## Run Locally

Because the site uses local media files, run it through a local HTTP server instead of opening `index.html` directly.

```bash
cd "/Users/pujarinijena/Documents/New project"
python3 -m http.server 8000
```

Then open:

```text
http://127.0.0.1:8000
```

## Deploy

To deploy the current folder to Netlify:

```bash
cd "/Users/pujarinijena/Documents/New project"
netlify deploy --prod --dir .
```

## Git Branches

- `master`: earlier committed stable version
- `develop`: current branch with `pretext`-powered text layout

## Tech

- HTML
- CSS
- Vanilla JavaScript
- WebGL
- Canvas 2D
- `@chenglou/pretext` (vendored runtime files)

## Notes

- The experience is designed around browser autoplay restrictions, so audio/video start after clicking `Tap to begin`.
- The text overlay is rendered on canvas and reflowed manually around the moving silhouette.
- The `pretext` integration currently lives on the `develop` branch and is deployed from this local branch state.
