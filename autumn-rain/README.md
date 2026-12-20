# Autumn Leaves Rain

A Chrome Manifest V3 extension and wallpaper page that renders falling autumn maple leaves using the `sakura-rain` canvas engine.

## Files

- `manifest.json` — Chrome Manifest V3 extension configuration.
- `start-autumn.js` — Generates maple leaf sprites and initializes `SakuraRain`.
- `dist/sakura-rain.global.js` — Bundled `sakura-rain` runtime script.
- `wallpaper.html` — Fullscreen dark-background wallpaper page.
- `icon.png` — Extension icon (128×128).

## Load as a Chrome Extension

1. Open `chrome://extensions` in Chrome.
2. Enable **Developer mode** (top right).
3. Click **Load unpacked** and select this `autumn-rain` folder.

## Use as a Wallpaper

Open `wallpaper.html` directly in a browser, or import it into a wallpaper app such as Lively Wallpaper.
