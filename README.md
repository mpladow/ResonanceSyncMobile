# Resonance Sync Mobile

React Native and Expo app scaffold for a RedlineSync-inspired mobile board tool, with React Native Web support.

## Commands

```bash
npm install
npm run start
npm run web
npm run typecheck
```

## Current App Shape

- Main menu home screen.
- Game screen with a true hex-shaped, radius-4 battlefield.
- Multiple counters per hex.
- Eight-way counter facing, with blue front arcs and red rear arcs rendered on each token.
- Typed tile properties for terrain, elevation, cover, movement, heat, line of sight, tags, notes, and counters.
- Bottom-sheet panels for tile editing, counter placement, and the game menu.
- Board zoom with pinch gestures, mouse wheel / trackpad scrolling on web, and explicit zoom buttons.

React Native Web is supported through Expo's Metro web bundler. Some future native-only gestures can remain limited on web, but the current board and sheets are usable in the browser.
