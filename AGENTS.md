# AGENTS.md — Moon Step

Architecture, conventions, and command guide for agents and contributors working in the **Moon Step** repository.

## Overview

- **Project:** Moon Step (`moon-step`) — educational *coding-lite* logic puzzle game for kids ages 5+, starring the little astronaut **Tico**.
- **Stack:** Vue 3 (`<script setup lang="ts">`), TypeScript (strict), Pinia, Vue Router, Tailwind CSS v4 (`@tailwindcss/vite`), Vite, `iconify-icon` (Web Component), Web Audio API, and Vitest.
- **Design System:** [`design-system/logica-e-design-system.md`](design-system/logica-e-design-system.md) — **Lógica Divertida** (Light `#F7F9FF` default, Dark `#0F1419` toggleable, fonts `Boogaloo`, `Capriola`, and `Space Mono`).

## Mandatory Conventions

1. **Formatting:** follow `.prettierrc` (4 spaces, single quotes, semicolons, `printWidth: 120`, LF).
2. **Icons:** **always** use `<iconify-icon icon="collection:name" />` (e.g. `tabler:*`, `solar:*`, `mdi:*`). Avoid scattered inline SVGs or raw emojis as UI icons.
3. **Decoupled engine:** all board simulation logic lives in `src/engine/` with zero Vue/DOM/Pinia dependencies.
4. **Persistence:** profiles, progress, and preferences are stored in `localStorage` under the key `moon-step:v1` via `src/stores/profileStore.ts`.
5. **Accessibility & Motion:** always respect `prefers-reduced-motion`, use large touch targets (`min-h-[44px]`), and keep visual feedback **non-punitive** (red block + playful shake while preserving the queue for editing).
6. **Internationalization:** all user-visible text must live in both `src/i18n/pt-BR.json` and `src/i18n/en.json`.
7. **Route transitions:** new routes must declare `meta.depth` in `src/router/index.ts` to preserve app-like forward/back slide transitions.

## Main Structure

```text
src/
├── engine/         # Types, pure GameEngine, 12 levels in 4 worlds, and Vitest tests
├── i18n/           # pt-BR.json and en.json dictionaries + useI18n composable
├── stores/         # Pinia: profileStore (localStorage), gameStore, toastStore
├── utils/          # soundEngine (Web Audio API) and helpers
├── components/     # Header, modals, toasts, board, command palette, and queue
├── views/          # HomeView, ProfilesView, SettingsView, LevelsView, PlayView
├── router/         # Vue Router with meta.depth and locked-level route guard
└── styles/         # main.css (Tailwind v4 + light/dark design tokens + animations)
```

## How to Add a New Level

1. Add the level definition in `src/engine/levels.ts` following `LevelDefinition`.
2. Add the matching `title` and `hint` keys in `src/i18n/pt-BR.json` and `src/i18n/en.json`.
3. Add solution tests for both movement modes (`absolute` and `rotation`) in `src/engine/__tests__/gameEngine.test.ts`.
4. Run `npm test && npm run build`.

## Commands

```bash
npm run dev        # Vite development server
npm run test       # Engine unit tests and validation of all 12 levels (Vitest)
npm run typecheck  # TypeScript check (vue-tsc --noEmit)
npm run build      # Type check + production build
npm run preview    # Local preview of the production build
```
