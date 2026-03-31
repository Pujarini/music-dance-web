# music-dance-web

An interactive one-screen web experiment inspired by the visual structure of `rick.dhr.wtf`, rebuilt as a static site with a WebGL ASCII silhouette, local video/audio assets, and an editorial text overlay.

Live site:
- [https://never-gonna-give-you-up-dance.netlify.app/](https://never-gonna-give-you-up-dance.netlify.app/)

Repository:
- [https://github.com/Pujarini/music-dance-web](https://github.com/Pujarini/music-dance-web)

## What It Does

- Renders a moving ASCII-style silhouette with WebGL on a fullscreen canvas
- Plays synced local video and audio after a user gesture
- Draws a text editorial layer on top using a second canvas
- Adapts the layout for desktop and mobile screens

## Project Structure

- [index.html](/Users/pujarinijena/Documents/New%20project/index.html): page shell, canvas layers, controls
- [app.js](/Users/pujarinijena/Documents/New%20project/app.js): WebGL rendering, media setup, overlay text layout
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

## Deployment

The latest version is deployed on Netlify. To redeploy from this folder:

```bash
cd "/Users/pujarinijena/Documents/New project"
netlify deploy --prod --dir .
```

## Tech

- HTML
- CSS
- Vanilla JavaScript
- WebGL
- Canvas 2D

## Notes

- The experience is designed around browser autoplay restrictions, so audio/video start after clicking `Tap to begin`.
- The resume download button should use a bundled project file if you want it to work publicly for all visitors.
