# AGENTS.md — Moon Step

Guia de arquitetura, convenções e comandos para agentes e contribuidores trabalhando no repositório **Moon Step**.

## Visão Geral

- **Projeto:** Moon Step (`moon-step`) — puzzle educativo de lógica de programação (*coding-lite*) para crianças a partir de 5 anos, protagonizado pelo astronauta **Tico**.
- **Stack:** Vue 3 (`<script setup lang="ts">`), TypeScript (strict), Pinia, Vue Router, Tailwind CSS v4 (`@tailwindcss/vite`), Vite, `iconify-icon` (Web Component), Web Audio API e Vitest.
- **Design System:** [`design-system/logica-e-design-system.md`](design-system/logica-e-design-system.md) — **Lógica Divertida** (Claro `#F7F9FF` por padrão, Escuro `#0F1419` alternável, fontes `Boogaloo`, `Capriola` e `Space Mono`).

## Convenções Obrigatórias

1. **Formatação:** siga `.prettierrc` (4 espaços, aspas simples, ponto e vírgula, `printWidth: 120`, LF).
2. **Ícones:** use **sempre** `<iconify-icon icon="collection:name" />` (ex.: `tabler:*`, `solar:*`, `mdi:*`). Evite SVGs inline dispersos ou emojis crus como ícones de interface.
3. **Motor desacoplado:** toda lógica de simulação de tabuleiro vive em `src/engine/` sem nenhuma dependência de Vue/DOM/Pinia.
4. **Persistência:** perfis, progresso e preferências ficam no `localStorage` sob a chave `moon-step:v1` via `src/stores/profileStore.ts`.
5. **Acessibilidade e Movimento:** sempre respeite `prefers-reduced-motion`, use alvos de toque grandes (`min-h-[44px]`) e mantenha feedback visual **não punitivo** (bloco vermelho + tremidinha preservando a fila para edição).
6. **Internacionalização:** todo texto visível ao usuário deve estar em `src/i18n/pt-BR.json` e `src/i18n/en.json`.
7. **Rotas com transição:** novas rotas devem declarar `meta.depth` em `src/router/index.ts` para manter a animação de avanço/retrocesso estilo app.

## Estrutura Principal

```text
src/
├── engine/         # Tipos, GameEngine puro, 12 fases em 4 mundos e testes Vitest
├── i18n/           # Dicionários pt-BR.json e en.json + composable useI18n
├── stores/         # Pinia: profileStore (localStorage), gameStore, toastStore
├── utils/          # soundEngine (Web Audio API) e helpers
├── components/     # Header, modais, toasts, tabuleiro, paleta e fila de blocos
├── views/          # HomeView, ProfilesView, SettingsView, LevelsView, PlayView
├── router/         # Vue Router com meta.depth e guarda de fase bloqueada
└── styles/         # main.css (Tailwind v4 + design tokens claro/escuro + animações)
```

## Como Adicionar uma Nova Fase

1. Adicione a definição em `src/engine/levels.ts` seguindo `LevelDefinition`.
2. Adicione `title` e `hint` correspondentes em `src/i18n/pt-BR.json` e `src/i18n/en.json`.
3. Adicione testes de solução para ambos os modos (`absolute` e `rotation`) em `src/engine/__tests__/gameEngine.test.ts`.
4. Rode `npm test && npm run build`.

## Comandos

```bash
npm run dev        # Servidor de desenvolvimento Vite
npm run test       # Testes unitários do motor e validação das 12 fases (Vitest)
npm run typecheck  # Checagem TypeScript (vue-tsc --noEmit)
npm run build      # Checagem de tipos + build de produção
npm run preview    # Pré-visualização local do build
```
