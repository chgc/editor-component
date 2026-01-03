# Implementation Plan: Toolbar Style State Synchronization

**Branch**: `002-toolbar-style-sync` | **Date**: January 3, 2026 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/002-toolbar-style-sync/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

The editor currently displays formatting toolbar buttons without tracking the style state of text at the cursor position. This feature adds real-time toolbar state synchronization: when the cursor moves to formatted text (bold, italic, underline, colored, specific font size, or heading), the corresponding toolbar controls will visually indicate the applied formatting. This improves user experience by providing immediate feedback about the formatting at the cursor position without requiring users to guess or manually test.

## Technical Context

**Language/Version**: TypeScript 5.9, Angular 21, Tiptap v3.14  
**Primary Dependencies**: @tiptap/core, @angular/core, Playwright for E2E testing  
**Storage**: localStorage (EditorStorage Service) for auto-save  
**Testing**: Vitest (unit tests, >80% coverage), Playwright (E2E tests)  
**Target Platform**: Web browser (ng-editor Angular app, Desktop Chrome minimum)  
**Project Type**: Web - single app with Nx monorepo structure  
**Performance Goals**: Toolbar state updates within 100ms of cursor movement  
**Constraints**: Must maintain existing formatting functionality without regression  
**Scale/Scope**: Toolbar with 3 main button groups (text formatting, heading/list, color/font-size) + 4 selector/picker controls

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

- ✅ Standalone Angular architecture (all components use `standalone: true`, no NgModules)
- ✅ State management via Angular signals (`signal()`, `computed()`, effect())
- ✅ Native template control flow (`@if`, `@for`, `@switch`)
- ✅ Accessibility: components tested with AXE, keyboard navigation supported, ARIA attributes used
- ✅ OnPush change detection strategy throughout
- ✅ TypeScript strict mode enabled, no `any` types
- ✅ Input/output via `input()`/`output()` functions, not decorators
- ✅ Testing plan: unit tests >80% coverage + E2E tests for user journeys (keyboard/mouse cursor tracking)
- ✅ Language: user-facing docs in Traditional Chinese (Taiwan), code comments and technical docs in English, Mermaid diagrams for complex flows

## Project Structure

### Documentation (this feature)

```text
specs/002-toolbar-style-sync/
├── plan.md              # This file (/speckit.plan command output)
├── spec.md              # Feature specification
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
├── checklists/
│   └── requirements.md  # Quality validation checklist
└── tasks.md             # Phase 2 output (/speckit.tasks command)
```

### Source Code (repository root)

```text
apps/ng-editor/
├── src/
│   └── app/
│       ├── components/
│       │   ├── toolbar/              # MODIFIED: add state tracking
│       │   │   ├── toolbar.component.ts
│       │   │   ├── toolbar.component.html
│       │   │   ├── toolbar.component.css
│       │   │   └── toolbar.component.spec.ts
│       │   └── editor/               # MODIFIED: add cursor/selection tracking
│       │       ├── editor.component.ts
│       │       ├── editor.component.html
│       │       └── editor.component.spec.ts
│       ├── services/
│       │   ├── editor-state.service.ts          # MODIFIED: expose formatting state
│       │   └── editor-state.service.spec.ts
│       └── utils/
│           └── editor-extensions.ts              # MODIFIED: add state detection utility
└── tests/
    └── e2e/
        └── toolbar-state-sync.spec.ts            # NEW: E2E test for feature
```

**Structure Decision**: Feature affects existing components (ToolbarComponent, EditorComponent, EditorStateService) and toolbar styling. No new components are created. The feature is integrated into the existing editor architecture by extending the toolbar state tracking mechanisms already partially in place.

## Complexity Tracking

> **No violations identified** - All principles from constitution can be met with standard patterns.

| Principle               | Compliance | Notes                                                         |
| ----------------------- | ---------- | ------------------------------------------------------------- |
| Standalone components   | ✅ Full    | ToolbarComponent, EditorComponent already standalone          |
| Signals for state       | ✅ Full    | Will use `effect()` to react to cursor position changes       |
| Native control flow     | ✅ Full    | Toolbar template already uses `@if` for conditional rendering |
| Accessibility (WCAG AA) | ✅ Full    | Existing ARIA labels; will enhance for dynamic state          |
| OnPush detection        | ✅ Full    | Already implemented in both components                        |
| TypeScript strict       | ✅ Full    | Repository uses strict mode                                   |
| Testing >80% + E2E      | ✅ Full    | Will add unit tests and E2E tests for cursor tracking         |
| Language/docs           | ✅ Full    | Comments in English, user docs in Traditional Chinese         |

## Constitution Re-Check (Post-Design)

_GATE: Final verification before Phase 2 implementation_

### Angular Architecture ✅

- [x] All components are standalone (ToolbarComponent, EditorComponent)
- [x] No NgModules used
- [x] Input/output via `input()`/`output()` functions
- [x] Change detection is OnPush throughout

### State Management ✅

- [x] FormattingState uses Angular signals
- [x] State updates via `effect()` pattern
- [x] No `mutate()` calls in design
- [x] All signal-based transformations are pure

### Template Quality ✅

- [x] Native control flow (`@if`, `@for`, `@switch`)
- [x] Direct class/style bindings (no ngClass/ngStyle)
- [x] Proper ARIA attribute bindings
- [x] Accessibility-first approach

### Accessibility (WCAG AA) ✅

- [x] Keyboard navigation: all buttons Tab-accessible
- [x] Focus management: buttons can be activated via Space/Enter
- [x] ARIA: `aria-pressed`, `aria-label` attributes defined
- [x] Color contrast: verified in existing toolbar styling
- [x] Screen reader: announcements for state changes
- [x] AXE coverage: E2E tests will include accessibility assertions

### TypeScript Compliance ✅

- [x] Strict mode enabled (repository-wide)
- [x] No `any` types in data model
- [x] FormattingState, ToolbarControlState fully typed
- [x] Public methods have explicit return types

### Testing Requirements ✅

- [x] Unit tests: >80% coverage planned for ToolbarComponent
- [x] E2E tests: All user scenarios covered (cursor movement, format highlighting, selector updates)
- [x] Accessibility tests: Playwright assertions for ARIA attributes, keyboard navigation
- [x] Test independence: Each test independently verifiable

### Documentation & Communication ✅

- [x] Technical documentation: English (plan.md, research.md, data-model.md, contracts/)
- [x] User-facing: Traditional Chinese (quickstart.md)
- [x] Diagrams: Data flow, state transitions in Mermaid-compatible format
- [x] Code comments: Will be in English

**Result**: All constitution principles verified. Feature design is fully compliant.
