# UI/UX GUIDELINES & DESIGN TOKEN SPECIFICATION
## Project: BHAN MINDMATRIX

> **Document Version:** 1.0.0  
> **Date:** November 20, 2026  
> **Status:** Phase 1 Architectural Contract  

---

## 1. Visual Design Philosophy & Multi-Tier Experience

The visual identity of BHAN MINDMATRIX rejects generic school quiz aesthetics and sterile business forms. It unites three distinct visual workflows under one consistent, premium design token foundation:

```mermaid
flowchart TD
    Tokens[Design Tokens: Deep Navy, Cyan, Violet, Amber, Emerald]
    Tokens --> ExpA[Experience A: Student Adventure]
    Tokens --> ExpB[Experience B: Parent & Teacher SaaS]
    Tokens --> ExpC[Experience C: Researcher Analytics]

    ExpA --> A1[Playful Gamification, 6 World Themes, Level HUD, Animated Feedback]
    ExpB --> B1[Clean Cards, Progress Timelines, Actionable Recommendations, PDF Exports]
    ExpC --> C1[High-Density Data Tables, Scatter Plots, Mistake Heatmaps, Filter Panes]
```

---

## 2. Design Token System

### 2.1 Color Tokens
```css
:root {
  /* Surface & Background */
  --color-void: #080c16;        /* Deep Space Black - Primary background */
  --color-surface-base: #0f172a;/* Obsidian Slate - Card & modal backgrounds */
  --color-surface-raised: #1e293b;/* Elevated cards & interactive panels */
  --color-border-subtle: #334155;/* Frosted glass borders */

  /* Brand Accents */
  --color-cyan-glow: #06b6d4;   /* Primary Interactive Synapse */
  --color-violet-spark: #8b5cf6;/* Cognitive Memory & Abstract Thinking */
  --color-amber-alert: #f59e0b; /* Focus, Active Stakes, Hints */
  --color-emerald-master: #10b981;/* Correctness, XP Unlocks, Mastery */
  --color-rose-error: #f43f5e;  /* Mistake Feedback, Collision Alerts */

  /* Typography */
  --color-text-primary: #f8fafc;/* 100% Contrast Headings */
  --color-text-secondary: #94a3b8;/* Body & Descriptive Subtext */
  --color-text-muted: #64748b;  /* Inactive states & footnotes */
}
```

### 2.2 Typography Hierarchy
* **Primary Sans-Serif:** `Inter`, `Plus Jakarta Sans`, system-ui.
* **Code & Telemetry Monospace:** `JetBrains Mono`, `Fira Code`.
* **Scale:**
  * `Display Title`: 48px / 1.1 line-height / Bold (800)
  * `Heading 1`: 32px / 1.2 line-height / SemiBold (600)
  * `Heading 2`: 24px / 1.3 line-height / SemiBold (600)
  * `Body Regular`: 16px / 1.5 line-height / Regular (400)
  * `Caption / Micro`: 12px / 1.4 line-height / Medium (500)

### 2.3 Spacing, Borders & Shadows
* **Grid Unit:** 4px base (`4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `64px`).
* **Border Radii:** `8px` (inputs, buttons), `16px` (cards, dialogs), `24px` (world portals).
* **Glassmorphic Shadows:**
  * Subtle Card: `box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.5); backdrop-filter: blur(12px);`
  * Active Cyan Glow: `box-shadow: 0 0 25px rgba(6, 182, 212, 0.35);`

---

## 3. Experience Guidelines

### 3.1 Experience A — Student Adventure
* **Feel:** Immersive game cockpit ("MindMatrix HUD").
* **Elements:**
  * Dynamic level progress bar with sound chime on level-up.
  * 6 Subject World portals with animated SVG illustrations.
  * Haptic visual feedback: bounce on correct placement, gentle shake on error.
  * Non-punitive messaging: Mistakes are framed as "Hypothesis Tested — Try Another Strategy".

### 3.2 Experience B — Parent & Teacher SaaS
* **Feel:** Thoughtful, uncluttered, actionable dashboard.
* **Elements:**
  * Cognitive dimension cards showing weekly progress and retention stability.
  * Comparative split-screen: Voluntary Exploration vs. Demonstrated Performance.
  * Printable/Downloadable PDF progress report formatted for parent-teacher conferences.

### 3.3 Experience C — Researcher Analytics
* **Feel:** Scientific data laboratory.
* **Elements:**
  * Filter bars with multi-variable selection (Subject, Difficulty Tier, Attempt Count).
  * Violin and box plots of response times; mistake correlation heatmaps.
  * Raw event ledger with JSON inspector and one-click export to CSV/JSON-Lines.

---

## 4. Accessibility & Responsive Breakpoints

* **Breakpoints:**
  * Mobile: `375px - 767px` (touch-optimized buttons, full-screen canvas)
  * Tablet: `768px - 1199px` (2-column layouts, touch/mouse hybrid)
  * Desktop: `1200px+` (3-column HUD layouts, high-resolution canvas)
* **Accessibility Mandates:**
  * Contrast ratio $\ge 4.5:1$ for normal text, $\ge 3:1$ for large headings.
  * Full keyboard accessibility: every mini-game interactable via `Tab`, Arrow keys, and `Space/Enter`.
  * `prefers-reduced-motion` fully halts particle animations and disables spring translations.
