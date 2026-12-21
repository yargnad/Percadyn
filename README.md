# Percadyn Studio

**A Time-Symmetric Generative Music DAW powered by Permutation Cellular Automata (Margolus Neighborhood), F# + Fable + Elmish, Web Audio DSP, and a Cross-Platform Native VST3 / AU / CLAP / LV2 / LADSPA Plugin Host.**

---

## Core Concept: Reversible Algorithmic Physics

Standard cellular automata (like Conway's Game of Life) are dissipative — notes fade away or freeze into dead states, losing all history.

**Percadyn** is built on **Permutation Cellular Automata (PCA)** using the **Margolus 2×2 Block Neighborhood**:
- **Strict Bijectivity (Time Symmetry):** Every forward rule (`BilliardBall`, `SingleRotation`, `Critters`, `Tron`, `MargolusDiffusion`, `SwapDiag`) has an exact mathematical inverse. Play forward, play in reverse (`◀ REV`), or step `±1` generation across positive and negative time — stepping forward $N$ generations and backward $N$ generations restores the exact seed lattice bit-for-bit.
- **Conservation of Musical Mass & Energy:** Active cells and their individual velocities (`1..9`) are never destroyed, only permuted and bounced off drawn reflector walls (`W`).
- **Euclidean Seed Injection:** Uses pure functional Bjorklund's algorithm (`Euclidean.fs`) to stamp Euclidean rhythms directly onto any row of the PCA lattice.

---

## Architecture

```
percadyn/
├── src/
│   ├── Percadyn.Domain/          # Pure F# (.NET 8 + Fable): Margolus engine, Euclidean, Theory, JSON Codec
│   └── Percadyn.App/             # F# + Fable 4 + Elmish + Feliz Studio UI + Web Audio Lookahead DSP
├── tests/
│   └── Percadyn.Domain.Tests/    # xUnit mathematical invariant tests (bijectivity, conservation, codec)
├── native/
│   ├── CMakeLists.txt            # Cross-platform C++20 build (Linux / macOS / Windows)
│   ├── percadyn-host/            # Native VST3 / AU / CLAP / LV2 / LADSPA scanner, host & HTTP bridge
│   └── sample-plugins/           # Real compiled native CLAP 1.2 & LADSPA 1.1 binary plugins
├── schemas/
│   └── percadyn.project.schema.json  # JSON Schema 2020-12 for VS Code linting & autocomplete
└── examples/
    └── orbital_polyrhythm.percadyn.json
```

---

## Features

- **Interactive High-DPI PCA Canvas:** Click/drag painting, velocity control (`1–9`), immutable reflector walls (`W`), 1-click musical stamps (`Glider`, `Orbit`, `Cross`, `Euclid`), animated 2×2 Even/Odd Margolus phase overlay, pitch ruler auditioning, and live conservation telemetry.
- **Multi-Track Studio & Mixing Console:** Independent PCA instrument tracks and Audio recording tracks, per-track Mute / Solo / Record Arm / Input Monitor, volume faders, stereo pan, Reverb & Delay aux sends, stereo peak VU meters, Master Bus Limiter, and live oscilloscope.
- **Zero-Jitter Lookahead Audio Engine & Recording:** 100ms Web Audio lookahead scheduler, 4 built-in synthesizers (FM Glass Pluck, Analog Sub Mono, Kinetic Perc Kit, Harmonic Pad), 7 reorderable studio FX (3-Band EQ, Resonant Filter, Tape Saturation, Studio Compressor, Ping-Pong Delay, Algorithmic Hall Reverb, Ensemble Chorus), O(1) cached Web MIDI output, and real **Live Mic / Master Bus WAV Recording & Export**.
- **Native Plugin Support (VST3, AU, CLAP, LV2, LADSPA + WAM2):** Run `percadyn-host` locally to scan and load native binary audio plugins across macOS, Linux, and Windows, with seamless Web Audio + WAM2 fallback in the browser.
- **VS Code-Lintable `.percadyn.json` Project Files:** Human-readable JSON with ASCII lattice rows (`"..8...W..7.."`), backed by `schemas/percadyn.project.schema.json` and `.vscode/settings.json`.

---

## One-Line Internet Install (macOS, Linux & Windows)

Once pushed to GitHub (e.g. `yargnad/percadyn`) with a tagged release (`v1.0.0`), target machines do **not** need Node.js or .NET installed — the installer downloads the self-contained archive, compiles the native C++20 host + Audio Units / VST3 / CLAP / LV2 / LADSPA bridge locally, runs `--self-test`, and installs app shortcuts:

**macOS & Linux:**
```bash
curl -fsSL https://raw.githubusercontent.com/yargnad/percadyn/main/install.sh | bash
```
- Creates `~/Applications/Percadyn Studio.app` (macOS) or `~/.local/share/applications/percadyn-studio.desktop` (Linux) + `percadyn-studio` CLI command.
- Uninstall anytime: `curl -fsSL https://raw.githubusercontent.com/yargnad/percadyn/main/install.sh | bash -s -- --uninstall`

**Windows (PowerShell):**
```powershell
irm https://raw.githubusercontent.com/yargnad/percadyn/main/install.ps1 | iex
```
- Installs to `%LOCALAPPDATA%\PercadynStudio`, adds `percadyn-studio` to `PATH`, and creates Start Menu & Desktop shortcuts.
- Uninstall anytime: `.\install.ps1 -Uninstall`

You can also run either script offline against the zip archive directly:
- macOS / Linux: `bash install.sh --source ./percadyn-studio.zip`
- Windows: `.\install.ps1 -Source .\percadyn-studio.zip`

---

## Developer Quick Start

### 1. Run F# Domain Unit Tests & Schema Validation
```bash
npm test
npm run validate:examples
```

### 2. Build & Run the Standalone Native Host (UI + VST3/AU/CLAP/LV2/LADSPA)
```bash
cmake -S native -B native/build
cmake --build native/build
./native/build/percadyn-host --self-test
./native/build/percadyn-host --port 47820 --web-dir ./dist --open
```

### 3. Compile F# with Fable & Launch Dev Server
```bash
dotnet tool restore
npm install
npm run fable:build
npm run dev
```
Open `http://localhost:5173`.
