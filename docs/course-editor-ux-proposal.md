# Course Editor UX Improvement Proposal

## Executive Summary

The current course editor has significant UI clutter and outdated theming. This document outlines concrete recommendations to streamline the editing experience while preserving functionality.

---

## Current Issues

### 1. Visual Overload
- **Orbitron font** used throughout (sci-fi aesthetic) — inconsistent with Geist-based app
- **Decorative `Frame` borders** on TopicEditor and ModuleConfiguration — adds visual noise without functional value
- **Primary color glow effects** everywhere — `shadow-[0_0_8px_rgba(var(--color-primary),0.8)]` on headers, dividers, buttons

### 2. Information Architecture Problems
- **Side-by-side editor/preview** for both topics and tasks doubles the vertical space
- **6-button snippet toolbar** with emojis and long labels overwhelms the editor
- **4 separate CodeMirror instances** on a single task edit screen (task description + verify + setup + cleanup)
- **Accordions nested inside accordions** for task scripts

### 3. Interaction Pain Points
- **Reorder controls (up/down arrows)** only visible on `group-hover` — easily missed
- **No inline help** — CTF mode description, `apply-pass/fail` hints shown as inline paragraphs
- **Triple nested scroll sync** (topic editor + preview + task description) creates confusing behavior

### 4. Component Inconsistencies
- Custom `Button` with `shape` prop (`simple`, `rounded`) instead of standard shadcn variants
- Custom `Frame` component instead of standard Card
- Mix of inline styles and Tailwind classes

---

## Recommended Changes

### Phase 1: Clean Up Theming (High Impact, Low Effort)

#### A. Remove Orbitron & Cosmic Decorations
Replace `font-orbitron` with `font-sans` globally in editor components. Remove:
- `Frame` component wrappers on TopicEditor and ModuleConfiguration
- Glow shadows (`shadow-[0_0_8px_...]`)
- Primary color accent bars (`absolute left-0 bottom-0 w-24 h-[1px] bg-primary/60`)

#### B. Unify Button Styles
Replace custom `shape="simple"` buttons with shadcn `variant="ghost"` or `variant="outline"`.

**Before:**
```tsx
<Button shape="simple" variant="accent">
<Button shape="simple">
```

**After:**
```tsx
<Button variant="ghost">
<Button variant="outline">
```

### Phase 2: Simplify Task Editor (High Impact, Medium Effort)

#### A. Collapse Task Fields Horizontally
Currently a 3-column grid for Task ID / UI Label / XP. This is fine but the Task ID being read-only and auto-generated makes it less important. Consider a 2-column layout with Task ID shown as a subtle badge.

#### B. Switch to Tabbed Editor for Task Description
Instead of side-by-side editor + preview (which requires scroll sync), use a **tabbed interface**:

```
[ Write ] [ Preview ]
```

Benefits:
- Cuts vertical space in half
- Removes complex scroll sync logic
- Cleaner on mobile

#### C. Condense Script Accordions
The three script sections (Validation, Setup, Cleanup) each expand to full CodeMirror editors. Consider:

1. **Show validation inline** by default (it's most commonly edited)
2. **Combine Setup/Cleanup** under a single "Lifecycle Scripts" accordion that expands to show both

**Before:**
```
┌─ Validation Command (Bash) ─────────────────┐
│  [CodeMirror editor]                          │
└───────────────────────────────────────────────┘
┌─ Setup Script ───────────────────────────────┐
│  [CodeMirror editor]                          │
└───────────────────────────────────────────────┘
┌─ Cleanup Script ─────────────────────────────┐
│  [CodeMirror editor]                          │
└───────────────────────────────────────────────┘
```

**After:**
```
┌─ Validation Command (Bash) ─────────────────┐
│  [CodeMirror editor - expanded by default]   │
└───────────────────────────────────────────────┘
┌─ Lifecycle Scripts (Setup & Cleanup) ────────┐
│  [Collapsed - two editors when expanded]      │
└───────────────────────────────────────────────┘
```

### Phase 3: Reduce Topic Editor Complexity

#### A. Simplify Snippet Toolbar
Current 6 buttons with emojis are visually noisy. Options:

1. **Use icon-only buttons** with tooltips
2. **Convert to a dropdown menu** labeled "Insert Snippet"
3. **Show only 3-4 most-used snippets** and put rest in a menu

#### B. Make Editor/Preview Toggle-Based
Similar to task description, use a tabbed or toggle approach instead of split-pane:

```
[ Editor ] [ Preview ]
─────────────────────
[ Markdown Editor ]
```

This reduces the 2-column grid to a single column.

#### C. Show Task List Collapsed by Default
Currently all tasks are expanded. Consider:
- Collapsed task cards showing only title and XP
- Click to expand inline
- Reduces visual overwhelm when editing a topic with many tasks

### Phase 4: Improve Navigation & Discoverability

#### A. Always-Visible Reorder Controls
Move up/down buttons from `group-hover` to always visible (but muted). Or use drag handles instead.

#### B. Progress Indicator for Unsaved Changes
Currently dirty state shown as red border on sidebar buttons. Consider:
- A persistent "Unsaved changes" indicator in the header
- A subtle dot on the Save button when changes exist

#### C. Keyboard Shortcuts
Add keyboard shortcuts for common actions:
- `Cmd/Ctrl + S` to save
- `Cmd/Ctrl + N` to add topic/task
- `Cmd/Ctrl + E` to toggle preview

---

## Specific Component Changes

### `module-editor.tsx` (Sidebar)
| Change | Rationale |
|--------|-----------|
| Remove `font-orbitron` | Inconsistent with app typography |
| Always show reorder arrows | Hidden on hover is easily missed |
| Replace `shape="simple"` with `variant="ghost"` | Standard shadcn pattern |
| Add keyboard shortcuts badge | Discoverability |

### `topic-editor.tsx`
| Change | Rationale |
|--------|-----------|
| Remove `Frame` wrapper | Decorative, adds visual noise |
| Remove glow effects | Overly decorative |
| Replace side-by-side with tabbed editor/preview | Cuts space in half |
| Simplify snippet toolbar to icon-only or dropdown | 6 emoji buttons is noisy |
| "Terminal by Default" toggle can be moved to advanced section | Not a common setting |
| Tasks section header: reduce from `tracking-widest uppercase` to standard | Less shouting |

### `task-editor.tsx`
| Change | Rationale |
|--------|-----------|
| Remove decorative corner accents | Adds visual noise |
| Remove `font-orbitron` | Inconsistent typography |
| Use tabbed interface for description editor/preview | Reduces scroll complexity |
| Make Accordion items collapsed by default | User expands what they need |
| Combine Setup/Cleanup into single "Lifecycle Scripts" accordion | Fewer accordions |
| Replace `font-mono` usage with standard `text-sm` | Consistency |

### `module-configuration.tsx`
| Change | Rationale |
|--------|-----------|
| Remove `Frame` wrapper | Decorative |
| Remove glow effects | Overly thematic |
| Keep clean form layout | This is already reasonable |
| Consider moving visibility toggle to a more compact badge | Save space |

---

## Proposed Visual Hierarchy

```
Module Configuration (clean form)
├── Title (text-2xl font-bold)
├── Slug + Category (grid)
├── Difficulty + Type (grid)
└── Tags (input + badge chips)

Topic Editor (simplified)
├── Title input (prominent)
├── [Editor | Preview] tabs
├── Markdown editor (or tabbed view)
└── Tasks section
    ├── "N tasks" header + Add button
    └── Task cards (collapsible)
        ├── Task title + XP (always visible)
        └── Expanded: description + scripts

Task Card (collapsed = title + XP + actions)
Task Card (expanded)
├── Description (tabbed editor/preview)
├── Validation (inline, expanded)
└── Lifecycle Scripts (collapsed accordion)
```

---

## Implementation Priority

| Priority | Changes | Effort |
|----------|---------|--------|
| P0 (Do first) | Remove `Frame` wrappers, remove `font-orbitron`, remove glows | Low |
| P1 (Quick wins) | Replace `shape="simple"` with shadcn variants | Low |
| P1 (Quick wins) | Always-visible reorder controls | Low |
| P2 (Medium effort) | Tabbed editor/preview for tasks | Medium |
| P2 (Medium effort) | Simplify snippet toolbar | Medium |
| P3 (Nice to have) | Collapsible task cards | Medium |
| P3 (Nice to have) | Keyboard shortcuts | Medium |

---

## Summary

The main theme: **reduce visual noise, use standard patterns, preserve functionality**.

1. **Remove** decorative frames, glows, and sci-fi theming
2. **Replace** split-pane editors with tabbed/toggle editors
3. **Consolidate** accordion sections and script editors
4. **Standardize** on shadcn components and Geist typography
5. **Reveal** hidden controls (reorder arrows) and add keyboard shortcuts


updte he side bar button 
so i can reorder reorder tpics in place of clicking up or down butotn 
it showd be like drag and drop for the redoring 