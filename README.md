# Sweet trip: Indonesia

A mobile-first clay toy diorama of Indonesia. Swipe or tap an island to visit it and find 2 or 3 of its sweet treats, with recipe links.

## Run it

```
npm install
npm run dev
```

## How it's built

- Vite, React and React Three Fiber. No backend; all content is in `src/data/treats.json`.
- `src/data/islands.json` holds simplified island outlines from Natural Earth 1:50m land (public domain), made with `node tools/prep-islands.mjs ne_50m_land.geojson src/data/islands.json`.
- Art rules (palette, clay material) live in `src/theme.js` and `src/styles.css`. The shared clay material is `src/scene/clay.js`.
- Routes are in the URL hash: `#java` opens an island stop, `#klepon` opens a treat. Add `?snap` to skip camera animation for screenshots.
- `docs/style-frames/` has the Day 1 test renders.
