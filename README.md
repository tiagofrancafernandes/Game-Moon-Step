<p align="right">
  <strong>English</strong> · <a href="README.pt-BR.md">Português (BR)</a>
</p>

# Moon Step — Tico on the Moon

An educational puzzle game and *coding-lite* logic adventure for kids ages **5+**, where you help the little astronaut **Tico** cross the lunar surface using visual command blocks!

## Key Features

- **Modular progression across 4 worlds and 12 levels** (`4×4` up to `7×7`), automatically unlocking new missions as you advance.
- **Two movement modes:**
  - **Absolute directional** (`↑ ↓ ← →` + `Jump` + `Repeat 2x/3x`) — default mode tailored for kids ages 5+.
  - **Rotation mode** (`Forward`, `Turn Left`, `Turn Right`, `Jump`) — toggleable in Settings for an extra challenge.
- **Fun lunar elements:** Asteroids (dodge them), Craters (jump over them!), optional Stars, the Moon Rover (zooms straight forward!), cute Aliens, paired teleport Caves, and Repeat blocks (`2x` / `3x`).
- **Frustration-free learning:** on mistakes, the queue stays intact and only the failing block turns red with a playful shake so kids can tweak just that step.
- **Multiple local profiles:** each explorer saves their own name, avatar, progress (unlocked levels, stars, best block count), and preferences in `localStorage`.
- **Bilingual (`en` / `pt-BR`)** with a quick switcher in the header.
- **Light & Dark themes** powered by the *Lógica Divertida* design system (`design-system/logica-e-design-system.md`).
- **Offline synthesized sound effects** using the Web Audio API (soft toy clicks, *boing*, *ding*, playful *bop*, and victory fanfare).
- **Mobile-first cartoon-inspired UI** with forward/back app-window route transitions, accessible modals, and toasts.

## Tech Stack

- [Vue 3](https://vuejs.org/) + TypeScript
- [Vue Router](https://router.vuejs.org/)
- [Pinia](https://pinia.vuejs.org/)
- [Tailwind CSS v4](https://tailwindcss.com/) + [Vite](https://vite.dev/)
- [Iconify (`iconify-icon`)](https://iconify.design/)
- [Vitest](https://vitest.dev/)

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run unit tests (validates engine + solutions for all 12 levels)
npm test

# Type-check and build for production
npm run build
```

## Project Structure

```text
src/
├── engine/         # Pure GameEngine, types, 12 levels, and tests
├── i18n/           # en and pt-BR translations
├── stores/         # profileStore (localStorage), gameStore, toastStore
├── utils/          # Web Audio API synthesizer
├── components/     # Board, palette, queue, header, modals, and toasts
├── views/          # Home, Profiles, Settings, Level Map, and Gameplay
├── router/         # Routes with directional transitions (meta.depth)
└── styles/         # Design tokens, light/dark themes, and animations
```

## Design System

The complete visual guide and reference prototypes live in [`design-system/`](design-system/).
