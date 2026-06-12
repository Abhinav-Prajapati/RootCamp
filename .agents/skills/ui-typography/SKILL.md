---

name: ui-typography
description: Enforce a consistent Geist-based typography system including font selection, text sizing, hierarchy, and font weights for modern developer-focused interfaces.
compatibility: opencode
metadata:
category: frontend
type: design-system
scope: typography

-----------------

# UI Typography System (Geist Edition)

## Purpose

Use this skill whenever generating:

* React components
* Tailwind UI
* Dashboards
* Landing pages
* Documentation sites
* Learning platforms
* Developer tools
* SaaS applications

The objective is to maintain a clean, modern, developer-centric typography system inspired by Vercel, Linear, and Raycast.

## Font System

### Primary UI Font

Use Geist Sans exclusively for all interface and content elements.

Applications:

* Headings
* Paragraphs
* Navigation
* Buttons
* Forms
* Cards
* Tables
* Documentation

Never introduce:

* Inter
* Roboto
* Poppins
* Montserrat
* Open Sans
* Lato

### Code Font

Use Geist Mono exclusively.

Applications:

* Code blocks
* Terminal output
* Shell commands
* Logs
* Inline code
* Technical identifiers
* Keyboard shortcuts

## Typography Scale

| Element    | Tailwind Class | Weight        |
| ---------- | -------------- | ------------- |
| Hero Title | text-5xl       | font-bold     |
| H1         | text-4xl       | font-bold     |
| H2         | text-3xl       | font-semibold |
| H3         | text-2xl       | font-semibold |
| Body       | text-base      | font-normal   |
| Labels/UI  | text-sm        | font-medium   |
| Caption    | text-xs        | font-normal   |

Never use size ranges. Use the exact mapping above.

## Font Weight Rules

Allowed:

* font-normal (400)
* font-medium (500)
* font-semibold (600)
* font-bold (700)

Forbidden:

* font-thin
* font-extralight
* font-light
* font-extrabold
* font-black

## Component Rules

### Terminal

Use:

`font-mono text-sm font-normal`

### Inline Code

Use:

`font-mono text-sm bg-muted px-[0.3rem] py-[0.2rem] rounded-md`

### Code Blocks

Use:

`font-mono text-sm`

### Tables

Headers:

`text-sm font-medium`

Cells:

`text-sm font-normal`

### Forms

Labels:

`text-sm font-medium`

Inputs:

`text-sm`

Buttons:

`text-sm font-medium`

## Generation Requirements

1. Use Geist Sans by default.
2. Use Geist Mono for technical content.
3. Follow the exact typography scale.
4. Follow the exact weight matrix.
5. Never introduce additional font families.
6. Never use decorative typography.
7. Prefer consistency over stylistic variation.
8. Refactor generated UI to comply with this system unless the user explicitly requests otherwise.