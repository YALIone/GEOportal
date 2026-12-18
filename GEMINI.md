# GEMINI.md — Project Rules & Architecture Guidelines

## Project Overview
- **Project**: Basketball Courts in Poland (Polish UI title: *"Boiska do koszykówki w Polsce"*)
- **Stack**: Static Vite + React (JavaScript) web geoportal with native `leaflet` and `leaflet.markercluster`.
- **Deployment Targets**: Dual compatibility with **Vercel** (previews/hosting) and **GitHub Pages** (`base: './'` in `vite.config.js`).

## Strict Rules (Follow in Every Session)
1. **One Step at a Time**: Work strictly one step at a time according to `PLAN.md`; never jump ahead or implement future steps early.
2. **Native Leaflet Only**: Use native `leaflet` + `leaflet.markercluster` inside React via `useRef` and `useEffect`. **NEVER** install or use `react-leaflet`.
3. **StrictMode Cleanup**: Always clean up Leaflet instances in `useEffect` return functions (e.g., `map.remove()`) so mounting/unmounting works cleanly under React `StrictMode`.
4. **Real OSM Data Only**: **NEVER** generate fake, mock, synthetic, or hardcoded court coordinates — use only real OpenStreetMap data.
5. **Bilingual UI (Polish Default + English Toggle)**: Polish (`pl`) is the default UI language on first visit, with a persistent `PL / EN` toggle (`src/utils/i18n.js`). All user-facing UI text (titles, labels, buttons, popups, tooltips, legends, errors, stats) must be localized in both Polish and English. Code identifiers, comments, and developer docs can be in English.
6. **Base-Aware Asset Paths**: Always reference static assets using relative/base-aware paths (`${import.meta.env.BASE_URL}data/...`) to preserve dual Vercel and GitHub Pages compatibility.
7. **Maintain `PLAN.md`**: Always check `PLAN.md` before starting work and update it immediately after completing a step.

## Directory Structure
- `src/components/` — React UI and Leaflet map wrapper components
- `src/utils/` — Helper modules (map layers, filtering, formatting, data loading)
- `src/styles/` — Global and component stylesheets
- `public/data/` — Static GeoJSON dataset (`courts.geojson` added in Step 2)
- `scripts/` — Node data-fetching/processing scripts (OSM Overpass script in Step 2)
