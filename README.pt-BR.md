<p align="right">
  <strong>Português (BR)</strong> · <a href="README.md">English</a>
</p>

# Moon Step — Tico na Lua

Um jogo educativo de puzzle e introdução à lógica de programação (*coding-lite*) para crianças a partir de **5 anos**, onde você ajuda o pequeno astronauta **Tico** a atravessar a superfície lunar usando blocos visuais de comando!

## Principais Recursos

- **Progressão modular em 4 mundos e 12 fases** (`4×4` até `7×7`), com desbloqueio automático conforme a criança avança.
- **Dois modos de movimento:**
  - **Direcional absoluto** (`↑ ↓ ← →` + `Pular` + `Repetir 2x/3x`) — padrão pensado para crianças de 5+ anos.
  - **Modo Rotação** (`Avançar`, `Virar Esq`, `Virar Dir`, `Pular`) — alternável nas Configurações para desafios extras.
- **Elementos lunares divertidos:** Asteroides (desvie), Crateras (pule por cima!), Estrelas opcionais, Carro Lunar (*Moon Rover* que dispara em linha reta!), Alienígenas fofos, Cavernas de teletransporte e blocos de Repetição (`2x` / `3x`).
- **Aprendizado sem frustração:** ao errar, a fila permanece intacta e apenas o bloco do erro acende em vermelho com uma tremidinha engraçada para a criança ajustar.
- **Múltiplos perfis locais:** cada explorador tem nome, avatar, progresso (fases liberadas, estrelas e recorde de blocos) e preferências salvos no `localStorage`.
- **Bilíngue (`pt-BR` / `en`)** com troca rápida no topo.
- **Tema Claro e Escuro** baseados no Design System *Lógica Divertida* (`design-system/logica-e-design-system.md`).
- **Efeitos sonoros offline** sintetizados via Web Audio API (cliques macios, *boing*, *ding*, *bop* engraçado e fanfarra de vitória).
- **UI mobile-first quase cartoon** com transições animadas de avanço e retrocesso entre telas (estilo janelas de app), modais acessíveis e toasts.

## Stack Técnica

- [Vue 3](https://vuejs.org/) + TypeScript
- [Vue Router](https://router.vuejs.org/)
- [Pinia](https://pinia.vuejs.org/)
- [Tailwind CSS v4](https://tailwindcss.com/) + [Vite](https://vite.dev/)
- [Iconify (`iconify-icon`)](https://iconify.design/)
- [Vitest](https://vitest.dev/)

## Como Executar

```bash
# Instalar dependências
npm install

# Rodar em desenvolvimento
npm run dev

# Executar testes (valida motor + solução das 12 fases)
npm test

# Checar tipos TypeScript e gerar build de produção
npm run build
```

## Estrutura do Projeto

```text
src/
├── engine/         # Motor puro GameEngine, tipos, 12 fases e testes
├── i18n/           # Traduções pt-BR e en
├── stores/         # profileStore (localStorage), gameStore, toastStore
├── utils/          # Sintetizador Web Audio API
├── components/     # Tabuleiro, paleta, fila, header, modais e toasts
├── views/          # Home, Perfis, Configurações, Mapa de Fases e Gameplay
├── router/         # Rotas com transições direcionais (meta.depth)
└── styles/         # Design tokens, tema claro/escuro e animações
```

## Design System

O guia visual completo e os protótipos de referência estão em [`design-system/`](design-system/).
