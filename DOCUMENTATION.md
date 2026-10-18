# SonicWave — Project Documentation

> Complete 5-page engineering documentation. Part of the Alivelyyy coding-history dossier (generated 2026-10-18).

## SonicWave

> *A black-and-white global radio explorer: an interactive Leaflet world map geolocates internet radio stations from the free Radio Browser API, lets you click a pulsing marker to start streaming instantly, and adds a Web Audio visualizer inside a slick bottom-dock player. Built with Vite + React 19 + Tailwind v4, deployed to Vercel as a pure client-side SPA.*

| Fact | Value |
|---|---|
| GitHub URL | https://github.com/Alivelyyy/SonicWave |
| Visibility | Private |
| Created | 2026-09-01 |
| Last pushed | 2026-09-01 |
| Primary language | TypeScript |
| All languages | HTML, TypeScript, CSS (16 `.tsx`, 6 `.ts`, 1 `.html`, 1 `.css`) |
| Total files | 28 |
| Total commits | 7 |
| Live site | https://sonic-wave-gamma.vercel.app |
| Category | Web SPA — interactive map + live radio streaming explorer |

### 📄 Page 1 — Overview & Purpose

`<meta name="description">` in `client/index.html` says it plainly: **"SonicWave - Discover and stream radio stations from around the world on an interactive map"**, with the title **"SonicWave - Global Radio Explorer"**. The premise: every Radio Browser station that has geographic coordinates (`geo_lat`/`geo_long`) becomes a node on a world map; you pan the globe, click a pulsing white marker, and hear that country's radio immediately in the browser.

The product the code delivers is a **map-first radio discovery dashboard** with three coordinated regions:

1. **`StationList`** — a fixed 320px black sidebar with the SonicWave logo (white square + `Radio` icon), a search field ("Search..."), and a scrollable list where each row shows the station favicon, name, country flag (via `flagcdn.com`), first tag, and, for the currently playing station, three animated equalizer bars (`music-bar` keyframes at 1s/1.2s/0.8s).
2. **`RadioMap`** — a full-bleed Leaflet map (OpenStreetMap raster tiles, no auth, per the commit *fix: replace map tiles with free OpenStreetMap (no auth required)*) with clustered pulsing markers and click-to-play popups.
3. **`Player`** — a framer-motion animated dock (`initial={{ y: 100, opacity: 0 }}`) showing artwork, name/country, a spinning loader / play-pause / close cluster, volume slider, and an "Offline" indicator, **overlaid with its own `<canvas>` frequency-bar visualizer** rendered at 20% opacity.

Notable: although the repo carries no README marketing copy, the git history shows this was a **complete redesign** ("feat: initial SonicWave radio explorer - complete redesign"), implying an earlier iteration existed before this repo snapshot — i.e., the author rebuilt it from scratch on the same idea. The seven commits in one day (`2026-09-01`) show a full build-and-fix lightning sprint:

- `feat: initial SonicWave radio explorer - complete redesign`
- `fix: replace map tiles with free OpenStreetMap (no auth required)`
- `chore: add vercel config and build script`
- `fix: add missing App.tsx` ← an actual deploy breakage recovered in-git
- `fix: remove postcss config (using @tailwindcss/vite instead)`
- `fix: clean black & white theme, no filters, no saved, fixed layout`
- `chore: remove unused Header component`

The target user is anyone who wants ambient/global music radio: not a media library, not a chat AI — it is exactly what the code shows: a geographic radio dial. The `fix: clean black & white theme, no filters, no saved, fixed layout` commit is a deliberate scope cut: no genre filter, no favorites — one strong feature done cleanly.

### 📄 Page 2 — Technology Stack & Architecture

**Dependencies (from `package.json`, name `sonicwave` v1.0.0, `type: module`, MIT license):**

| Concern | Package | Version |
|---|---|---|
| Framework | React / React-DOM | `^19.2.0` |
| Router | `wouter` | `^3.3.5` |
| Data/FX | `@tanstack/react-query` | `^5.60.5` |
| Map | `leaflet`, `@types/leaflet` | `^1.9.4` / `^1.9.21` |
| Map clusters | `leaflet.markercluster` + `react-leaflet-cluster` | `^1.5.3` / `^4.0.0` |
| React map bindings | `react-leaflet` | `^5.0.0` |
| Animation | `framer-motion` | `^12.23.24` |
| UI primitives | Radix (`react-*`: dialog/select/slider/scroll-area/toast/…) | ~20 packages `^1.x–2.x` |
| Utility/UI | `class-variance-authority` `^0.7.1`, `clsx`, `tailwind-merge`, `lucide-react` `^0.545.0`, `sonner`, `vaul` | various |
| Forms | `react-hook-form` `^7.66.0`, `@hookform/resolvers` `^3.10.0`, `zod` `^3.25.76`, `zod-validation-error` | various |

**Dev/build:** `vite` `^7.1.9`, `@vitejs/plugin-react` `^5.0.4`, `@tailwindcss/vite` + `tailwindcss` `^4.1.14`, `tw-animate-css`, `typescript` `5.6.3`, `tsx` `^4.20.5`, `esbuild`, `drizzle-kit` (present but unused — see below).

**Scripts:** `dev:client` (vite on port 5000), `dev` (`NODE_ENV=development tsx server/index.ts`), `build` (`tsx script/build.ts`), `start` (`NODE_ENV=production node dist/index.cjs`), `check` (`tsc`), `db:push` (`drizzle-kit push`).

**Build pipeline** (`script/build.ts`): a tiny 11-line `execSync("npx vite build")` wrapper with `stdio: "inherit"` and a non-zero exit on failure. `vercel.json` runs it:

```json
{ "buildCommand": "npm install && npm run build", "outputDirectory": "dist/public", "framework": "vite" }
```

So Vercel gets a static SPA — Node-side `express`/`drizzle`/`passport`/`ws`/`pg`/`memorystore`/`connect-pg-simple` dependencies exist in `package.json` **but no `server/` file is actually in the repo** — they are leftovers from the template this project was rebuilt on, already trimmed away by the redesign. Concrete: the *shipped product* is 100% client-side.

**Language weight** (from EXTCOUNTS): 16 `.tsx` + 6 `.ts` = 22 TS units; extras: `client/index.html`, `client/src/index.css`, `vercel.json`, `vite.config.ts`, `tsconfig.json`, `package.json`, `.gitignore`, one extensionless file.

**Structure walk:**

```
SonicWave/
├── package.json / tsconfig.json / vite.config.ts / vercel.json
├── script/build.ts                     # mini build wrapper
├── client/
│   ├── index.html                      # Outfit + Space Grotesk + JetBrains Mono fonts
│   └── src/
│       ├── main.tsx                    # React root (StrictMode)
│       ├── App.tsx                     # wouter Switch: "/" -> Home, * -> NotFound
│       ├── index.css                   # Tailwind v4 @theme tokens; black/white palette
│       ├── components/
│       │   ├── RadioMap.tsx / StationList.tsx / Player.tsx   # the 3 real features
│       │   └── ui/ …                   # shadcn-style primitives (badge, button, input,
│       │                               #   slider, scroll-area, toast/toaster, tooltip)
│       ├── pages/Home.tsx / not-found.tsx
│       ├── lib/ (radio-service.ts / queryClient.ts / utils.ts)
│       └── hooks/ (use-toast.ts / use-mobile.tsx)
```

The `vite.config.ts` sets `root: client/`, `outDir: dist/public`, TS path alias `@ -> client/src`, dev server host `0.0.0.0` and `allowedHosts: true`, making the project instantly deployable to Vercel (`vercel.json` references `dist/public`).

**Theming**: `index.css` defines a Tailwind v4 `@theme inline` token layer with a strict monochrome palette (`--color-background: hsl(0 0% 3%)`, `--color-foreground: hsl(0 0% 95%)`, everything else grayscale, destructives red). Leaflet container and custom marker styles are theme-aligned; the map's `.leaflet-container` inherits the dark background. A custom `pulse-ring` keyframe animates the map pins' halo (`box-shadow: 0 0 4px 2px rgba(255,255,255,0.2)`).

### 📄 Page 3 — Features & Functionality (Feature-by-Feature)

**1. Map of the world's radio stations** (`RadioMap.tsx`)
- `MapContainer center={[20, 0]}` zoom 3, minZoom 2, max-bounds `[[-90,-180],[90,180]]`.
- OpenStreetMap tiles `https://tile.openstreetmap.org/{z}/{x}/{y}.png` (maxZoom 19).
- `react-leaflet-cluster` with `chunkedLoading`, `maxClusterRadius: 60`, `spiderfyOnMaxZoom: true`.
- Each station gets a `L.divIcon` "pulsing ring marker" — a 10px white dot with black border and an additive glowing `pulse-ring` span animating outward every 2s.
- Marker click → plays; a small `Popup` shows name, country, and a "Play" button for explicit play.

**2. Search & Top Stations** (`StationList.tsx`)
- Search accepts free text and calls `searchStations(query, 200)` — Radio Browser's `/stations/search` endpoint searched across **name, country, tag and language** simultaneously (`country: query, tag: query, language: query` in one URLSearchParams bundle).
- Empty query resets to `getTopStations(500)` (top-clicked stations globally).
- Each list row: favicon (`<img>` with `onError -> display:none`), name, `flagcdn.com/16x12/{cc}.png` flag, first tag, and a live 3-bar equalizer only on the playing row.
- Sidebar collapsible (remains a 48px rail with a `ChevronRight` re-open button on desktop).
- Toasts on failure (`toast({ title: "Failed to load stations", variant: "destructive" })`).

**3. Streaming Player** (`Player.tsx`)
- One shared `Audio()` instance with `crossOrigin = "anonymous"`; `src` swaps to `station.url_resolved` and `load()`s.
- Events wired: `loadstart` (turn on spinner), `canplay` (spinner off, `.play()`), `error` (set "Offline" indicator).
- Animated volume slider 0–1, mute toggle (`Volume2`/`VolumeX`), play/pause button toggling the shared `isPlaying` state from `Home`, and a spinning CSS loader while the stream buffers.
- framer-motion slide-up animation (full-width dock on mobile, fixed right 24px card ≥md) and clean teardown on close.

**4. Web Audio visualizer** (canvas inside the Player)
- Lazily creates an `AudioContext` on first play, sets `fftSize: 64`, wires `MediaElementAudioSourceNode -> AnalyserNode -> destination`, and draws white bars (`getByteFrequencyData`) into a 400×80 canvas at 20% opacity via a `requestAnimationFrame` loop behind the dock.
- The `try { ... } catch { /* CORS */ }` around `createMediaElementSource` gracefully degrades to no visualizer if the stream's CORS blocks the audio graph (common with real radio CDNs) — the code keeps playing.

**5. Map-driven area search** (the button cluster overlaid at `top-4 left-4`, z-index 400)
- **Search Area** reads current map bounds (`useMapEvents({ moveend })` → `onBoundsChange` → `getStationsByBox(sw.lat, sw.lng, ne.lat, ne.lng, 400)` against the radio API's `latMin/latMax/longMin/longMax` params) — pan the map, click, and the list refills with stations only inside that viewport, plus a toast `"Found N stations"`.
- **Top Stations** reverts to global ranking; **Random** plays a random pick from the current list (`handleRandom` with `Math.floor(Math.random() * stations.length)`), a true "radio roulette" feature.
- A pill at top-right shows `"{n} stations"` total.

**6. Small polish details**: 404 page (`not-found.tsx`), "Powered by Radio Browser API" footer link with `rel="noopener noreferrer"`, `theme-color #0f0a1a` (pre-redesign purple, leftover of the redesign — current CSS tokens are strictly grayscale), Outfit/Space Grotesk font pairing, custom thin scrollbars (5px thumb).

Because the entire product is client-side, there is no login, no favorites persistence, no settings page — the feature set is exactly: browse a global/top list, text search, viewport search, click-to-play, volume, visualizer, 404 fallback.

### 📄 Page 4 — Code Internals & Systems Design

**Data layer** (`client/src/lib/radio-service.ts`, 96 lines):
- The `Station` interface (`stationuuid`, `name`, `url_resolved`, `homepage`, `favicon`, `tags`, `country`, `countrycode`, `state`, `language`, `votes`, `codec`, `bitrate`, `geo_lat/long`) is a faithful TS shape of the Radio Browser JSON schema.
- `BASE_URL = "https://de1.api.radio-browser.info/json"` — the *community-run* public API's `de1` mirror; no key required, no auth.
- `normalizeStations` filters stations to only ones with real geolocation (`geo_lat !== null && geo_long !== null`), keeps only `url_resolved` + a name, and sorts by descending `votes` — so a map marker is always playable and more popular entries float up.
- Three async functions: `getTopStations(limit=500)` (`/stations/topclick`), `searchStations(query, limit=100)` (searches name+country+tag+language at once, `hidebroken=true`, `order=votes`, `reverse=true`), and `getStationsByBox(...)` with the same sort parameters.
- Every function wraps fetch in try/catch and returns `[]` on error, so a broken API silently yields the "No stations found" empty state rather than a stack trace — the toast system supplies user-facing error reflection (`Home.tsx` catches and re-toasts, layering UX feedback over the quiet library).

**React architecture** (`Home.tsx`, 135 lines):
- `Home` is the single coordination point: `stations`, `currentStation`, `isPlaying`, `volume`, `isLoading`, `mapBounds` all live here; `StationList`, `RadioMap`, and `Player` are pure props-down components — a textbook lifting-state-up layout.
- `handleStationSelect` implements the play/pause toggle: clicking the same station toggles play, clicking a new one switches and auto-plays — no separate "pause station" concept.
- `handleSearchArea` unwraps Leaflet `LatLngBounds` via `getNorthEast()`/`getSouthWest()` and passes SW/NE into the box search.
- `@tanstack/react-query` is wired through `QueryClientProvider` (with `staleTime: 5min`, `refetchOnWindowFocus: false` in `lib/queryClient.ts`) and `wouter` handles the single route — both are set up even though the data flows here are plain `async` functions; a signal the developer had a bigger data-loading design in mind.

**Audio pipeline**: raw HTMLMediaElement + Web Audio graph. The AudioContext is created once per `Player` (kept in refs), `MediaElementAudioSourceNode` enables analyser data while still sending sound to speakers. The visualizer's `draw()` loop calls `requestAnimationFrame` inside a `useEffect` keyed on `station` and cancels on cleanup. Volume writes straight to `audioRef.current.volume`.

**Error handling**: three layers — library level (return `[]`, `console.error`), component level (spinner, disabled buttons, `Offline` text, destructive toasts), and UI level (empty-state "No stations found" + Reset button, favicon `onError` hiding). The reliance on `onError -> hide element` for favicons is a pragmatic acceptance that community CDN links rot.

**Deployment**: `vercel.json` (framework: vite, `outputDirectory: dist/public`), a build script that refuses to swallow errors (`process.exit(1)`), and a `tsc` `check` script for whole-repo typecheck. The `chore: add vercel config and build script` commit came after a Vercel deploy failure (`fix: add missing App.tsx`) — a classic Vercel-preview/test loop captured in git.

**How to run**: `npm run dev:client` (or `npm run dev`) → Vite dev server on port 5000; `npm run build` → `dist/public`; `npm start` ran a Node server in the original template but the shipped build is nothing but static files; `npm run check` typechecks.

### 📄 Page 5 — Development Timeline, Skills & Resume Highlights

All seven commits are from **2026-09-01** — one deliberate sprint from scratch, followed by six surgical fixes, all on the same day. The "complete redesign" framing means this repo's history replaces a prior version; the fixes below reflect real deployment friction, not design work:

1. **`feat: initial SonicWave radio explorer - complete redesign`** — a full rewrite from a pre-existing baseline → white-on-black theme, compact minimal UI.
2. **`fix: replace map tiles with free OpenStreetMap (no auth required)`** — swapping away from a paid/keyed tile provider to the community OSM raster source.
3. **`chore: add vercel config and build script`** — formalizing the deploy pipeline, adding `vercel.json` + `script/build.ts`.
4. **`fix: add missing App.tsx`** — an actual deploy-stage breakage, patched within the same day.
5. **`fix: remove postcss config (using @tailwindcss/vite instead)`** — a real migration from PostCSS to Tailwind v4's native Vite plugin, showing current-edge tooling knowledge.
6. **`fix: clean black & white theme, no filters, no saved, fixed layout`** — a scope-cut commit: removed filter and "saved stations" ambitions from the UI to make the core feature pristine.
7. **`chore: remove unused Header component`** — dead code hygiene at ship time.

**Technologies practiced**: React 19 + TypeScript, Vite 7, Tailwind CSS v4 (`@tailwindcss/vite` + `@theme inline` tokening), Leaflet + react-leaflet + marker clustering, Web Audio API (`AudioContext`, `AnalyserNode`, `MediaElementAudioSourceNode`, FFT data streaming to canvas), framer-motion, Radix/shadcn UI primitives, TanStack Query provider scaffolding, wouter routing, Vercel static deployment with custom build command.

**Engineering patterns demonstrated**: state lifted to a page container with pure components below; filter/sort normalization at the library boundary (`normalizeStations`), progressive degradation around CORS-blocked Web Audio graphs, external-API integration with defensive error paths, and minimal-UI product scoping.

**Copy-paste-ready resume bullets**:

- Built and shipped SonicWave, a global radio-station explorer (React 19 + Vite 7 + TypeScript) deployed on Vercel, with an interactive Leaflet map plotting geo-tagged stations from the free Radio Browser API.
- Implemented a complete Web Audio visualizer: AudioContext/AnalyserNode media graph on playback, FFT frequency data streamed to a canvas at 20% opacity, with graceful degradation when a radio CDN blocks media-source CORS.
- Designed a geographic viewport search: capture Leaflet `moveend` bounds → query the API with `latMin/longMin/latMax/longMax` to repopulate a 400-station sidebar, in addition to text search and top-station ranking.
- Replaced a paid/keyed map tile provider with free OpenStreetMap raster tiles and rewired marker clustering (`chunkedLoading`, custom pulsing `divIcon`) inside a single deploy cycle.
- Shipped a live radio streaming dock with a shared `Audio()` element, play/pause/buffer/error states, volume slider, mute, and a framer-motion slide-up animation for every state change.
- Adopted Tailwind CSS v4's native Vite plugin (removing the PostCSS config) and set a strict grayscale `@theme inline` token system for a clean black & white aesthetic.

**Limitations & honest maturity assessment**: **MVP/prototype tier but production-live**. Honest limitations visible in code: no favorites/genre filters (deliberately axed), no persistence (refresh loses state), no tests, no CI, a few inherited-but-unused server dependencies in `package.json` (express/drizzle/passport/pg) that no longer correspond to files, mobile layout handled only at the md breakpoint, and no `radio-service` caching (each search re-fetches). As a polish showcase it is top-tier for a 1-day build; as a scale product it is a starting point. The commit trail showing template leftovers (`fix: add missing App.tsx`) is a transparent record of a working developer, not a portfolio fake.
