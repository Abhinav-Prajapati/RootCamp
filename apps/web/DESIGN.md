---
name: RootCamp
description: Real Linux environments running right in your browser via WebAssembly
colors:
  background: "#121212"
  foreground: "#eaeaea"
  muted: "#2b2b2b"
  muted-foreground: "#a3a3a3"
  primary: "#eaeaea"
  primary-foreground: "#1e1e1e"
  accent: "#2b2b2b"
  destructive: "#e15554"
  success: "#14b8a6"
  border: "#ffffff1a"
typography:
  display:
    fontFamily: "Geist, sans-serif"
    fontSize: "clamp(2.25rem, 6vw, 3.75rem)"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Geist, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Geist, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Geist, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  label:
    fontFamily: "Geist Mono, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.05em"
rounded:
  sm: "4px"
  md: "8px"
  lg: "12px"
  full: "9999px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
    padding: "8px 24px"
  button-primary-hover:
    backgroundColor: "#ffffff"
  card-terminal:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "24px"
---

# Design System: RootCamp

## 1. Overview

**Creative North Star: "The Obsidian Terminal"**

RootCamp's design system embodies the focus, precision, and tactile clarity of a modern developer command center. Built on a deep dark canvas (`#121212`) anchored by crisp chalk-white text (`#EAEAEA`), it merges magazine-grade editorial typography (`Geist`) with sharp monospace precision (`Geist Mono`). The interface is structured to keep interactive Linux lab workflows and terminal output front and center, never distracting the learner with unnecessary decorative chrome.

We explicitly reject cluttered corporate SaaS marketing templates, loud neon or cyberpunk tropes, and gamified badges that clutter the technical experience. Every line, border, and spacing choice exists to reinforce expert clarity and technical confidence.

**Key Characteristics:**
- **Terminal-Native High Contrast**: Stark chalk white on deep obsidian canvas for fatigue-free extended lab sessions.
- **Precision Typography**: Clean grotesque sans (`Geist`) paired with crisp developer monospace (`Geist Mono`).
- **Tactile Restraint**: Subtle 1px translucent borders (`border-border/50`) and glowing border accents over heavy drop shadows.
- **Zero Decorative Fluff**: Every visual component serves functional clarity and workflow velocity.

## 2. Colors

The RootCamp palette uses a dark, high-contrast monochrome foundation accentuated by purposeful technical indicators.

### Primary
- **Chalk White** (`#EAEAEA` / `oklch(0.922 0 0)`): Primary headings, core body text, and primary button fills. Clean, legible, and crisp against dark backgrounds.

### Secondary
- **Surface Charcoal** (`#2B2B2B` / `oklch(0.269 0 0)`): Interactive card fills, input backgrounds, and secondary interactive containers.

### Neutral
- **Obsidian Canvas** (`#121212` / `oklch(0.145 0 0)`): Deep terminal background canvas.
- **Muted Chalk** (`#A3A3A3` / `oklch(0.708 0 0)`): Supporting descriptions, secondary labels, and metadata.
- **Glass Tint Border** (`#FFFFFF1A` / `oklch(1 0 0 / 10%)`): Crisp 1px structural separators across panels and cards.

### Functional & Accent
- **Terminal Teal** (`#14B8A6` / `var(--color-teal-500)`): Success indicators, active status dots, and command completion badges.
- **Coral Alert** (`#E15554` / `oklch(0.704 0.191 22.216)`): Error output, destructive actions, and critical alerts.

**The Functional Accent Rule.** Accent colors appear only as informative feedback (status, active state, completion, error) or singular primary CTAs. Decorative colored gradients behind standard text are strictly forbidden.

## 3. Typography

**Display Font:** Geist, sans-serif (fallback: Inter, system-ui)
**Body Font:** Geist, sans-serif (fallback: Inter, system-ui)
**Label/Mono Font:** Geist Mono, monospace (fallback: JetBrains Mono, monospace)

**Character:** Technical editorial sophistication where refined grotesque sans hierarchy balances crisp terminal monospace accuracy.

### Hierarchy
- **Display** (700, `clamp(2.25rem, 6vw, 3.75rem)`, 1.1): Hero headlines and major product section anchors. Letter spacing clamped at `-0.03em`.
- **Headline** (600, `1.875rem` / 30px, 1.25): Module headers and major page section titles. Letter spacing `-0.02em`.
- **Title** (600, `1.25rem` / 20px, 1.4): Card headers, lab step titles, and modal headers.
- **Body** (400, `0.875rem` / 14px, 1.6): Standard prose, instructions, and descriptions. Line length capped at 65–75ch for readability.
- **Label** (500, `0.75rem` / 12px, 1.4): Monospace uppercase kickers, terminal prompts, badges, and technical tags. Letter spacing `0.05em`.

**The Monospace Purpose Rule.** Monospace font (`Geist Mono`) is reserved for code, command execution, environment parameters, and technical badges. Never use monospace for extended prose paragraphs.

## 4. Elevation

RootCamp follows a **Flat & Layered** elevation doctrine. Surfaces remain flat at rest and create depth through subtle 1px border tints and tonal background steps rather than blurred drop shadows.

### Shadow Vocabulary
- **Surface Layering** (`border: 1px solid var(--color-border)`): Structural separation between panels, terminal windows, and cards.
- **Focus Ring** (`box-shadow: 0 0 0 2px var(--color-ring)`): Accessible keyboard focus outline on interactive elements.

**The Flat-By-Default Rule.** Surfaces are flat at rest. Never pair heavy drop shadows (`box-shadow: 0 16px...`) with 1px borders on standard cards or buttons.

## 5. Components

### Buttons
- **Shape:** Gently rounded corners (8px radius / `rounded-md`). Full pill radius (`rounded-full`) is reserved for compact tags and status badges.
- **Primary:** Chalk white fill (`#EAEAEA`) with dark obsidian text (`#1E1E1E`), `padding: 8px 24px`.
- **Hover / Focus:** Crisp transition to pure white (`#FFFFFF`) with subtle upward lift (`translate-y-[-1px]`).
- **Secondary / Ghost:** Translucent border (`border-border`) with transparent background, hovering to surface charcoal (`#2B2B2B`).

### Terminal / Lab Panels
- **Corner Style:** Medium-large radius (12px / `rounded-xl`) with 1px border (`border-border/50`).
- **Background:** Deep dark charcoal (`#1A1A1A` / `#121212`) or dark backdrop blur.
- **Header:** Monospace title bar with window indicators and active session metadata.

### Cards / Containers
- **Corner Style:** 12px radius (`rounded-xl`).
- **Background:** Surface charcoal (`#2B2B2B`) or translucent dark fill.
- **Border:** `1px solid rgba(255, 255, 255, 0.1)`.
- **Internal Padding:** Generous padding scale (`24px` / `p-6`).

### Inputs / Fields
- **Style:** Surface charcoal background (`#2B2B2B`) with 1px subtle border (`border-border`) and 8px radius (`rounded-md`).
- **Focus:** Crisp focus ring highlight without muddy glow.

## 6. Do's and Don'ts

### Do:
- **Do** maintain strict 4.5:1 contrast for body text against dark backgrounds.
- **Do** use `Geist Mono` for all terminal commands, file paths, and environment output.
- **Do** keep cards and panels structured with clean 1px borders (`border-border/50`) and deliberate padding.
- **Do** cap prose line lengths at 65–75ch so instructions remain comfortable to read.

### Don't:
- **Don't** use gamified badges, loud neon cyber accents, or gimmicky visual tropes.
- **Don't** use gradient text (`background-clip: text`) on body copy or standard interactive elements.
- **Don't** use side-stripe borders (`border-left` greater than 1px colored accent) on cards or callouts.
- **Don't** use border-radius greater than 16px (`24px+` / `32px+`) on standard cards or content sections.
- **Don't** use decorative grid backgrounds or sketchy hand-drawn illustrations.
