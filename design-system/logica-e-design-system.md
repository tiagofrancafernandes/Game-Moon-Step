---
name: "Lógica Divertida"
description: "Sistema de design lúdico, arredondado e colorido para um jogo de programação em blocos voltado a crianças a partir de 5 anos."
---

## Overview

**Lógica Divertida** é um sistema de design criado para crianças pequenas (5+ anos) que estão dando os primeiros passos no pensamento lógico e na programação por blocos. A interface combina **superfícies claras e suaves** com **blocos táteis arredondados**, cores vibrantes de alto contraste e feedback visual imediato (verde para acertos e caminho livre, vermelho para obstáculos e colisões). O estilo visual é amigável, acolhedor e livre de poluição visual, priorizando alvos de toque grandes, ícones claros e micro-interações divertidas.

## Colors

A paleta parte de um fundo claro em azul-nuvem (`#F7F9FF`) para manter o tabuleiro arejado e legível, com **Azul Cobalto** (`#004AC6` / `#2563EB`) como cor primária de ação e **Laranja Tangerina** (`#A73A00` / `#FD651E`) como destaque lúdico. Os papéis semânticos de **Sucesso** (verde folha) e **Erro** (vermelho cereja) são reservados exclusivamente para o feedback de execução dos blocos e colisões no tabuleiro.

- **Primary:** Botão de Play, bloco ativo e ações principais de navegação.
- **Secondary:** Acento lúdico para objetivos, estrelas e blocos de movimento especial.
- **Success:** Bloco validado com sucesso e chegada ao objetivo.
- **Error:** Bloco que colidiu com obstáculo, barreira ou borda do tabuleiro.

```yaml
colors:
  success: "#00652C"
  on-success: "#FFFFFF"
  success-container: "#C4EDC6"
  on-success-container: "#003916"
  warning: "#A73A00"
  on-warning: "#FFFFFF"
  warning-container: "#FFDBCE"
  on-warning-container: "#5A1C00"
  light:
    primary: "#004AC6"
    on-primary: "#FFFFFF"
    primary-container: "#2563EB"
    on-primary-container: "#EEEFFF"
    secondary: "#A73A00"
    on-secondary: "#FFFFFF"
    secondary-container: "#FD651E"
    on-secondary-container: "#571A00"
    tertiary: "#943700"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#BC4800"
    on-tertiary-container: "#FFEDE6"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F7F9FF"
    on-background: "#171C21"
    surface: "#F7F9FF"
    surface-dim: "#D6DAE1"
    surface-bright: "#F7F9FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F0F4FB"
    surface-container: "#EAEEF5"
    surface-container-high: "#E4E8EF"
    surface-container-highest: "#DFE3EA"
    on-surface: "#171C21"
    surface-variant: "#DFE1F4"
    on-surface-variant: "#434655"
    outline: "#737686"
    outline-variant: "#C3C6D7"
    inverse-surface: "#2C3136"
    inverse-on-surface: "#EDF1F8"
    inverse-primary: "#B4C5FF"
  dark:
    primary: "#B4C5FF"
    on-primary: "#002A78"
    primary-container: "#2563EB"
    on-primary-container: "#EEEFFF"
    secondary: "#FFB599"
    on-secondary: "#5A1C00"
    secondary-container: "#F66018"
    on-secondary-container: "#320C00"
    tertiary: "#FFB596"
    on-tertiary: "#581E00"
    tertiary-container: "#BC4800"
    on-tertiary-container: "#FFEDE6"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#0F1419"
    on-background: "#DFE3EA"
    surface: "#0F1419"
    surface-dim: "#0F1419"
    surface-bright: "#353A3F"
    surface-container-lowest: "#0A0F13"
    surface-container-low: "#171C21"
    surface-container: "#1B2025"
    surface-container-high: "#262A30"
    surface-container-highest: "#30353B"
    on-surface: "#DFE3EA"
    surface-variant: "#434655"
    on-surface-variant: "#C3C6D7"
    outline: "#8D90A0"
    outline-variant: "#434655"
    inverse-surface: "#DFE3EA"
    inverse-on-surface: "#2C3136"
    inverse-primary: "#0053DB"
```

## Typography

A tipografia combina **Boogaloo** para títulos expressivos e divertidos, **Capriola** (sans-serif arredondada de alta legibilidade para leitores iniciantes) para rótulos de blocos e textos da interface, e **Space Mono** para números de passos e contadores.

```yaml
typography:
  display-lg:
    fontFamily: "Boogaloo"
    fontSize: 44px
    fontWeight: 400
    lineHeight: 50px
    letterSpacing: 0px
  display-lg-mobile:
    fontFamily: "Boogaloo"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 38px
    letterSpacing: 0px
  headline-lg:
    fontFamily: "Boogaloo"
    fontSize: 34px
    fontWeight: 400
    lineHeight: 40px
    letterSpacing: 0px
  headline-lg-mobile:
    fontFamily: "Boogaloo"
    fontSize: 28px
    fontWeight: 400
    lineHeight: 34px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Boogaloo"
    fontSize: 26px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Capriola"
    fontSize: 20px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Capriola"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Capriola"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Capriola"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Capriola"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.25px
  label-md:
    fontFamily: "Capriola"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Capriola"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Space Mono"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

O layout desktop (`1280px`) organiza-se em duas colunas equilibradas: o **tabuleiro quadriculado arredondado** à esquerda (~58% da largura) e a **bancada de programação em blocos** à direita (~42% da largura). A escala de espaçamento segue múltiplos de `4px` e `8px`, garantindo áreas de respiro amplas e botões fáceis de clicar por mãos pequenas.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

A hierarquia visual usa **camadas tonais** (`surface` → `surface-container-low` → `surface-container-lowest`) combinadas com sombras suaves e bordas arredondadas, evitando linhas pesadas ou sombras pretas duras. Botões e blocos de comando usam um leve efeito tátil de profundidade para convidar ao clique.

## Shapes

Todos os elementos — das casas do tabuleiro aos blocos de comando e botões — possuem cantos generosamente arredondados, reforçando o aspecto amigável e seguro de brinquedo educativo.

```yaml
rounded:
  sm: 8px
  DEFAULT: 16px
  md: 20px
  lg: 24px
  xl: 32px
  full: 9999px
```

## Motion & Micro-interaction

As animações são rápidas, saltitantes e sempre ligadas a uma ação da criança: o personagem pula suavemente entre as casas do tabuleiro, o bloco atual ganha destaque ao ser executado e vibra em caso de erro. Apenas `transform`, `opacity` e cores são animados, respeitando `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  step-hop:
    duration: 350ms
    delay: 0ms
    timingFunction: cubic-bezier(0.34, 1.56, 0.64, 1)
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tom de voz:** Encorajador, simples, direto e alegre (ex.: *"Vamos lá!"*, *"Quase lá! Tente desviar da pedra."*, *"Você conseguiu!"*).
- **Idioma:** Português do Brasil, com frases curtas adequadas a crianças de 5+ anos e leitura assistida.
- **Rótulos de ação:** Sempre verbos curtos no infinitivo ou imperativo simples (*"Avançar"*, *"Virar Direita"*, *"Virar Esquerda"*, *"Pular"*, *"Play"*, *"Reiniciar"*).
- **Estados:** Erros nunca punem; mostram o bloco em vermelho e explicam de forma gentil o que aconteceu no caminho.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
