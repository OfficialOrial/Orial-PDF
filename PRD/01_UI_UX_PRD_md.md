# Orial PDF UI/UX PRD

---

## Executive Summary

Orial PDF is a professional, privacy-first, offline desktop PDF editor built for Windows using Tauri, React, TypeScript, Tailwind CSS, and shadcn/ui. It is designed to deliver the fastest and most elegant experience for editing and working with PDFs—aiming to set a new standard for modern desktop UI in the document workflow domain. Every pixel, animation, interaction, and workflow is crafted to ensure accessibility, simplicity, and premium perception, while incorporating an exhaustive set of PDF tools and utilities within an intuitive, frictionless offline-first application.

---

## Product Vision

Orial PDF seeks to become the gold standard for desktop PDF editing: beautiful, blazing fast, 100% local and private, and effortless to use by anyone from students to legal professionals. The product eliminates all barriers—no logins, no telemetry, no ads, no subscriptions, and no internet dependence. Every user task, from merging and annotating to batch conversions and OCR, must be completed in as few clicks as possible while providing visually stunning, consistent, and predictable feedback. The interface must inspire trust, feel delightful, leverage micro-interactions, and support advanced users without intimidating new ones.

---

## Complete UX Philosophy

* **Privacy-First:** Absolute user privacy is central; nothing ever leaves the device.
* **Speed:** All operations and interactions are instant or visually indicate progress.
* **Minimalism:** Remove clutter; every button, option, and control is essential.
* **Human-Centered:** Prioritize real-world user needs and emotional states; always show clear context and actionable feedback.
* **Proactive Accessibility:** WCAG 2.2 AA compliance minimum, with keyboard parity for all functionality.
* **Guided Discovery:** Smart use of progressive disclosure, tooltips, inline help, and onboarding so users never feel lost.
* **Universal Familiarity:** Nods to native Windows patterns for comfort, blended with a modern touch.
* **Delight:** Subtle, professional animations and micro-interactions create emotional resonance and perceived polish.

---

## Design Language

Orial PDF’s design language draws inspiration from modern native desktop applications and glassmorphic/neo-brutalist aesthetics:

* Rounded corners (8px base radius)
* Semi-translucent panes and toolbars with adaptive blur
* Consistent vertical and horizontal rhythm (8px base grid)
* Subtle shadow elevation for depth
* High-contrast primary/action colors for focus and accessibility
* Elegant, crisp focus outlines
* Consistent use of whitespace for clarity
* Graceful color transitions between light/dark/system modes

---

## Color System

* **Primary Accent:** A vibrant, accessible blue (#2684FF), used for main actions, selection, and highlights
* **Secondary:** Muted gray-blue (#566674) for secondary actions
* **Success:** Emerald green (#38B171)
* **Warning:** Gold (#FFBE3C)
* **Error:** Reddish cherry (#E24343)
* **Background (Light):** Pure white (#FFFFFF) and soft gray (#F4F7FA)
* **Background (Dark):** Near-black (#161B22) and slate gray (#232830)
* **Surface (Glass):** rgba(255,255,255,0.8) over blurred content for panes
* **Text (Light):** #111111 for headers; #2A2A2A for body; #7B7B8B for disabled
* **Text (Dark):** #F7FAFC for headers; #B9BDC7 for body; #767680 for disabled

All colors are tested for contrast against WCAG AA standards. Variants for hover, disabled, and focus states are defined for every color. Tokens are provided for all UI variables (see Design Tokens).

---

## Typography

* **Primary Font:** Inter (system fallback: Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif)
* **Font Weights:** 400 (regular), 500 (medium), 700 (bold)
* **Sizes:**
  * Display: 28px/36px
  * Heading 1: 22px/30px
  * Heading 2: 18px/24px
  * Body: 14px/22px
  * Caption: 12px/18px
  * Button/Label: 14px/22px, all uppercase for primary actions
* **Letter Spacing:** 0.01em
* **Line heights:** 1.4–1.6

Typography is scaleable via settings, with full font substitution for system accessibility.

---

## Spacing System

* **Base Grid:** 8px increments
  * XS: 4px
  * S: 8px
  * M: 16px
  * L: 24px
  * XL: 32px
  * XXL: 48px
* **Component Margins:** Always 16px or multiples thereof
* **Consistent Gutter:** 24px min horizontal, 16px min vertical between main panes
* **Input/Field Padding:** 12px vertical, 16px horizontal

---

## Grid System

* **Container Widths:**
  * Main app: max 1200px center-aligned
  * Sidebars: 280px fixed
  * Toolbars: 56px tall
  * Dialogs: Responsive; min 400px, max 700px
* **Layout:**
  * 12-column grid, 16px gutters in content-rich areas (such as export/combine flows)
  * Flex layouts everywhere else
  * Panels resize with smooth animation to accommodate differing content/task contexts

---

## Iconography

* **Style:** Monolinear, filled and outlined as appropriate; 24px x 24px grid
* **Source:** Custom SVG set, optimized for clarity and legibility at small sizes, plus shadcn/ui icon library
* **Implementation:** SVG sprites for performance
* **Key Icons:** Save, open, merge, compress, split, page, search, annotate, sign, lock, unlock, rotate, settings, history, favorite, undo, redo, info, warning, error, chevron, drag-handle, more
* **Accessibility:** All icons have descriptive `aria-label` and tooltips

---

## Component Library

All core UI primitives are derived from shadcn/ui and extended for the Orial design system.

### Core Components

* Button
* Input (text, numeric, file, checkbox, radio, switch)
* Select/Dropdown
* Dialog
* Modal
* Sidebar
* Toolbar
* Tooltip
* Tabs
* Accordions
* Breadcrumbs
* Progress bar
* Notification/Toast
* Card/Surface
* Table/List/Grid
* Pagination
* Thumbnail/Page Preview
* Context menu
* Status indicator

All components include full states: focused, hovered, pressed, disabled, busy/processing, invalid/error, success.

---

## Button Specifications

* **Sizes:** S (32x32), M (40x40), L (56x40)
* **Shapes:** Standard rectangle (rounded 8px), pill for primary/fab
* **States:** Default, Hover, Focus, Pressed, Loading/spinner, Disabled
* **Animation:** 150ms cubic bezier for state transitions and ripple effect
* **Accessibility:** Large hit area (>42px), visible focus ring, keyboard activatable with Space/Enter

---

## Input Specifications

* **Field Types:** Text, Number, File (drag-drop support), Dropdown, Date, Password, Checkbox, Radio
* **States:** Default, Focused, Filled, Invalid, Disabled, Success
* **Validation:** Instant client-side, styled feedback below field
* **Accessibility:** ARIA and label association, keyboard nav
* **Auto-complete:** On relevant fields with discreet hints

---

## Dialog Specifications

* **Types:** Modal, Non-modal (overlay in context)
* **Sizing:** Responsive within 400–700px width
* **Entry/Exit:** Fade-in/out w/ 100ms slide for context from main pane toward screen center
* **Drag:** Movable within viewport
* **Accessibility:** Keyboard navigable, ESC closes modal, focus trap within dialog, ARIA roles
* **States:** Success (checkmark top), Warning (amber top), Error (red top), Info (blue top), Progress (inline progress or spinner)

---

## Sidebar Specifications

* **Layout:** Fixed at 280px width, always visible in main app context
* **Content Organization:**
  * File navigation (Recent, Favorites)
  * Tool navigation (grouped by category)
  * Quick Actions (drag-drop, search)
  * User Settings (bottom, static)
* **Behavior:** Collapsible with smooth width transition
* **States:** Expanded, Collapsed, Drag-over (drop target highlight)

---

## Toolbar Specifications

* **Layout:** 56px fixed height, contextually changes by active tool
* **Content:** Tool actions (save, undo, redo), context actions (e.g., page navigation, zoom, rotate)
* **Animates:** Transitions between toolsets without noticeable lag
* **Accessibility:** Full keyboard nav, tooltips on all icons/buttons, role="toolbar" for screen readers

---

## Navigation

* **Left sidebar:** Main navigation (Files, Tools, Settings)
* **Top toolbar:** Contextual navigation for open PDF/tasks
* **Breadcrumbs:** In document/project mode, for multi-step/batch flows
* **Keyboard shortcuts:** All navigation primary and secondary actions
* **Command palette:** Quick search/execute commands (Ctrl+K)

---

## Responsive Behavior

* **Desktop First:** Designed for 1280x720 minimum, scales up to ultrawide
* **Window resizing:** All panels/components fluidly adapt, maintaining grid/alignment
* **Minimum Width:** 1000px, below which sidebars auto-hide and dialogs centralize
* **Multi-monitor/Hi-DPI:** All scaling aware, clear font/element rendering

---

## Desktop Layout

* **Main Window:** Sidebar (left), main content pane (center), inspector/preview (right, resizable)
* **Dialogs:** Modal over center, dimmed backdrop, always dismissible by keyboard
* **Popovers/tooltips:** Always remain inside window bounds

---

## Window Management

* **Single-instance:** Prevents multi-launch to avoid data/file conflicts
* **Window controls:** Native (min/max/close), plus custom in-app resizing/snap
* **File drag-in:** Window receives/opens files from OS drag-drop
* **Always-on-top:** User-selectable for certain workflows (settings)

---

## Accessibility

* **Keyboard full parity:** Every feature, button, menu, and dialog reachable by keyboard
* **Focus order:** Logical, matches visual layout
* **Screen reader support:** Visible, labeled controls; ARIA roles/states
* **Contrast:** All tokens tested at 4.5:1 minimum contrast ratio
* **No animation reliance:** All actions readable without animation effects
* **Notifications:** Announced to assistive tech
* **Customizable scale/theme for vision needs**

---

## Keyboard Navigation

* **Tab:** next field/button/menu
* **Shift+Tab:** previous
* **Arrow keys:** Navigate lists, grids, thumbnails
* **Enter/Space:** activate controls
* **Esc:** dismiss modals/menus
* **Ctrl+K:** command palette
* **Ctrl+O:** open
* **Ctrl+S:** save/export
* **Ctrl+Z/Y:** undo/redo
* **Ctrl+F:** search
* **Ctrl+P:** print/export options
* **Custom:** All tools have assigned hotkeys, shown in tooltips

---

## Animation Guidelines

* **Duration:** Max 150–250ms for any state transition
* **Easing:** Standard cubic bezier (0.4, 0, 0.2, 1)
* **Types:** Fade, slide, expand/collapse, shimmer for loading, bounce for error
* **Micro-interactions:** Ephemeral highlights on actions (click, drop, success)
* **Reduce Motion:** Obey system preference for reduced motion

---

## Loading Indicators

* **Contextual spinner:** Small circular spinner next to action or in button when loading
* **Progress bar:** For batch or multi-page operations, always top of pane/dialog
* **Skeleton UI:** For longer PDF load (>500ms), shimmer placeholders for thumbnails/info
* **Text:** Loading... always present as fallback for screen readers

---

## Progress Indicators

* **Inline:** On action buttons/as overlays in tool lists
* **Batch:** File-by-file progress bars for batch workflows
* **Dialog:** Centered progress with percent/count for large operations
* **Sticky:** Mini progress in sidebar/toolbars for long-running background tasks

---

## Error Handling UX

* **Inline:** Errors shown immediately beside/under relevant field or action
* **Toast:** Dismissible, color-coded toast for system-wide or file errors
* **Dialog:** For unrecoverable errors, modal conveys context, suggested next steps, "Contact Support" shortcut if help local
* **Error icons:** Contextual, always with descriptive text
* **Undo:** Where possible, all destructive actions are undoable

---

## Notification System

* **Toasts:** Quick, subtle pop-ups for confirmations, warnings, errors
* **Status Bar:** Non-interruptive progress/long-running task updates
* **Badge counts:** On menu/tool icons for batch/async tasks
* **Accessibility:** All alerts are ARIA live regions

---

## Context Menus

* **Right-click:** Custom context menus everywhere (page, thumbnail, file list, text selection)
* **Adaptive:** Show context-relevant actions only (copy, rotate, delete page, properties, batch add, open containing folder)
* **Keyboard:** Accessible via Shift+F10
* **Hover:** Subtle highlight; active item clearly outlined

---

## Drag and Drop Behavior

* **Entry:** Drag PDFs anywhere into window to open/import
* **Batch:** Drop multiple files onto file pane/batch workflows
* **Pages:** Reorder via drag in thumbnail preview
* **Drop targets:** Highlight area with animated border+icon
* **Cancel:** Escape or drag-out aborts
* **Feedback:** Drop completed with animation or error toast
* **Accessibility:** ARIA descriptions for all drop targets

---

## Complete Screen-by-Screen Documentation

### Main Application Shell

Launch/First Run

* Splash animation: Orial PDF logo appears with a fade-slide up effect (350ms)
* System theme detected (dark/light); app skin adapts instantly
* Welcome screen: Single card with "Open File", "Recent Files", "Batch Tools", "Settings" quick-access
* Drag a PDF anywhere: Main card animates with border glow and icon grows
* Shortcut hints under actions; help tooltip at bottom left
* Initial empty state: Friendly illustration, brief onboarding steps, keyboard shortcuts overlay (Dismissable)

Main Window

* Left sidebar: File nav (Recent, Favorites, Batch), Tool nav, Settings
* Central pane: Large drag-drop area, thumbnails grid, or active PDF document
* Right sidebar: Properties/Inspector on open file. Shows metadata, thumbnail previews, strict read-only until file is loaded and parsed
* Toolbar: Save, Export, Undo, Redo, Print, Zoom in/out, Page navigation, Search
* Thumbnail pane: Scrollable, drag-to-reorder for open PDF
* Context menus on thumbnails/pages (Rotate, Delete, Extract, etc.)

Tool Screen (e.g., Merge PDFs)

* File picker: Drag-drop multiple files area, with "Add more" button
* File queue: List with sortable handles, remove/reorder via drag or buttons
* Action summary: How many files, estimated size/output
* Run button: Triggers merge, showing progress bar
* Output: Success dialog with "Open Folder" and "Continue Editing" buttons
* Validation: Warns on duplicate files, corrupted/unreadable files (error icon + tooltip)
* Empty state: "Drop your PDFs here to merge" illustration

Batch Tool Screens

* Nearly identical to single tools but show multi-file tabular view
* Per-file status/validation
* Master progress and per-item feedback
* Export all/selected; export history

PDF Viewer/Edit

* Live thumbnail pane, large central canvas for page display
* Contextual toolbar (select/move, annotate, crop, redact, sign, etc.)
* Multi-page selection; batch actions
* Page manipulation via drag, context menu, hotkeys
* Error overlays for unsupported/corrupted content (clear guidance + recovery options)
* Undo/redo stack visual in toolbar (with animation)
* All annotation actions visually preview with live feedback (e.g., redaction covers appear in-page)
* Save/export shows progress overlay

Settings

* Modal or sidebar view
* Preferences (theme, language, keyboard shortcuts, update check, file associations)
* Toggle switches for every option with instant feedback

Dialogs

* File open, save, export dialogs as native overlays (styled via Tauri/Windows APIs for integration)

Notification Area

* Hover/click to show recent notifications
* Everything is dismissible, never blocks workflow

---

## Every Dialog, Modal, Menu, Interaction, Workflow

All dialogs/modal states include:

* Entry/exit: Slide/fade from main window with shadow
* Focus trap and initial focus on primary action
* Accessible labelling
* Success: Green highlight, subtle scale animation, auto-dismiss (3s) with spoken ARIA feedback
* Error: Red highlight, shake animation (50ms), undo option if possible
* Menu hover: Animated background fill, active ring for selected, ARIA live-text

Every interaction is specified for keyboard (tab, arrows, enter/escape), mouse (hover, right-click, drag), and touchpad/pen (tap, swipe where applicable for Windows tablets).

---

## Every Empty State

* Custom illustration, positive/friendly copy, clear next-action
* Drag-drop encouragement for files/tools
* Examples: empty recent, no favorites, no files open, batch actions with no inputs, unsuccessful search/no results

## Every Success State

* Green visual feedback, checkmark, text confirmation
* For exports: direct "open folder" option, continue working bar, success sound (if not muted)
* Batch: per-file "Done!" with summary

## Every Error State

* Clear, actionable error message
* Option to retry/undo/clear/reset
* Red accent, error icon, error toast
* For file errors: more details link, "open containing folder"

## Every Hover State

* Buttons: background shade up, light border, icon moves up 1px
* List/tool item: shadow increases, context menu appears after 400ms delay, fade-in
* Tooltip: delay 250ms, slide-in from below
* Thumbnail: border highlight, overlay tools (rotate/delete) visible on hover

## Every Animation

* Micro-interactions on complete (e.g., files "stack" when merged)
* Drag-drop: dragged card scales up by 6%, shadow grows, drop highlights animate
* Progress bars fill smoothly, shimmer when indeterminate

---

## Complete Design Tokens

| Token Name | Purpose | Light Value | Dark Value |
| --- | --- | --- | --- |
| color-primary | Accent/action | #2684FF | #2684FF |
| color-bg-main | Main background | #FFFFFF | #161B22 |
| color-bg-surface | Surface/panels/glass | #F4F7FA/rgb(255,255,255,0.8) | #232830/rgba(22,27,34,0.8) |
| color-border | Panel/Button borders | #E0E5EF | #292D36 |
| color-text-heading | Headlines | #111111 | #F7FAFC |
| color-text-body | Body text | #2A2A2A | #B9BDC7 |
| color-text-disabled | Disabled label | #7B7B8B | #767680 |
| color-success | Success/confirmation | #38B171 | #38B171 |
| color-error | Error | #E24343 | #E24343 |
| shadow-elevation-1 | Button/list hover | 0 2px 8px #0002 | 0 2px 8px #0008 |
| grid-base | Spacing unit | 8px | 8px |

All tokens are available in themeable CSS variables and used consistently.

---

## Complete UI Specifications

Detailed UI component specs (dimensions, paddings, icon placements, states) are provided in Figma, but the essentials are:

* Button: 40x40px min, 8px radius, 16px icon inside, 12px text margin
* Input: 16px vertical, 20px horizontal, 44px tall
* Sidebar: 280px min width, 100% height
* Toolbar: 56px height, icon buttons 40x40px, 24px between groups
* Dialog: min 400px/max 700px width, min 56px padding, 32px between elements
* Tool pane: Content max 1000px, grid 16px gutter
* Progress: Height 4px, animated track
* Notification: Toast 360px wide, 16px padding, dismiss button right

All interactions, flows, states, and edge conditions are detailed in the relevant preceding sections.

---

# END OF UI/UX PRD