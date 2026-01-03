# Tasks: Toolbar Style State Synchronization

**Input**: Design documents from `/specs/002-toolbar-style-sync/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: All user-facing features MUST include unit tests (>80% coverage per component) and E2E tests per project constitution. Tests are MANDATORY - write tests alongside implementation (test-first recommended).

**Organization**: Tasks grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story (US1, US2, US3, US4)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization - ensure test infrastructure is ready

- [x] T001 [P] Verify Vitest and Playwright are configured for the project in apps/ng-editor/
- [x] T002 [P] Create toolbar state tracking utility function in src/app/utils/toolbar-state.ts
- [x] T003 [P] Create FormattingState model in src/app/models/formatting-state.model.ts
- [x] T004 [P] Create constants for supported heading levels and font sizes in src/app/models/index.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core state detection that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T005 Implement cursor state query function `getFormattingStateAtCursor()` in src/app/utils/toolbar-state.ts
  - Must expose Tiptap's `isActive()`, `getAttributes()`, `can()` methods
  - Must return strongly-typed FormattingState object
  - Used by all user stories

- [x] T006 [P] Create toolbar state service in src/app/services/toolbar-state.service.ts
  - Exposes methods to query current formatting state
  - No dependencies on specific toolbar components
  - Used by ToolbarComponent and tests

- [x] T007 Add `selectionUpdate` event listener registration in EditorComponent
  - Hook into Tiptap's editor events in ngAfterViewInit()
  - Trigger toolbar state refresh (will be wired by ToolbarComponent)
  - File: apps/ng-editor/src/app/components/editor/editor.component.ts

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - View Active Formatting Buttons (Priority: P1) 🎯 MVP

**Goal**: Toolbar formatting buttons (Bold, Italic, Underline) highlight when cursor is on formatted text

**Independent Test**: Can test by positioning cursor on text with various formatting combinations and verifying toolbar buttons show as active/pressed

### Tests for User Story 1 (MANDATORY) ✅

**Unit Tests**:

- [x] T008 [P] [US1] Unit test: isBoldActive() reflects editor state in apps/ng-editor/src/app/components/toolbar/toolbar.component.spec.ts
  - Test isBoldActive() returns true when cursor in bold text
  - Test isBoldActive() returns false in plain text
  - Test returns false when editor is null
  - Coverage target: >80%

- [x] T009 [P] [US1] Unit test: isItalicActive() reflects editor state in apps/ng-editor/src/app/components/toolbar/toolbar.component.spec.ts
  - Similar pattern to bold tests
  - Coverage: >80%

- [x] T010 [P] [US1] Unit test: isUnderlineActive() reflects editor state in apps/ng-editor/src/app/components/toolbar/toolbar.component.spec.ts
  - Similar pattern to bold tests
  - Coverage: >80%

**E2E Tests**:

- [x] T011 [P] [US1] E2E test: Bold button highlights when cursor on bold text in apps/ng-editor/src/app/e2e/toolbar-state-sync.spec.ts
  - Create editor with "**Bold**" text
  - Position cursor within bold text
  - Verify bold button has aria-pressed="true" and active CSS class

- [x] T012 [P] [US1] E2E test: All formatting buttons highlight correctly for mixed formatting in apps/ng-editor/src/app/e2e/toolbar-state-sync.spec.ts
  - Create text with bold + italic + underline
  - Position cursor in formatted text
  - Verify all three buttons are highlighted simultaneously

- [x] T013 [P] [US1] E2E accessibility test: Formatting buttons keyboard accessible and ARIA attributes correct in apps/ng-editor/src/app/e2e/toolbar-state-sync.spec.ts
  - Tab to bold/italic/underline buttons
  - Activate with Space/Enter
  - Verify aria-pressed attribute announces state
  - Verify color contrast meets WCAG AA

### Implementation for User Story 1

- [x] T014 [P] [US1] Enhance button state signals in ToolbarComponent
  - Update isBoldActive(), isItalicActive(), isUnderlineActive() to use new toolbar-state.service
  - Ensure these are signals/functions that can be called from template
  - File: apps/ng-editor/src/app/components/toolbar/toolbar.component.ts

- [x] T015 [US1] Wire selectionUpdate event in ToolbarComponent
  - Add effect() to listen to editor changes and re-trigger state methods
  - Ensure state updates within 100ms of cursor movement
  - File: apps/ng-editor/src/app/components/toolbar/toolbar.component.ts

- [x] T016 [US1] Update template bindings for formatting buttons in toolbar.component.html
  - Bind [attr.aria-pressed] to isBoldActive(), etc.
  - Add active CSS class binding
  - Ensure each button renders current state

- [ ] T017 [US1] Verify button styling supports "active" state in toolbar.component.css
  - Add CSS for active button appearance (press effect, highlight)
  - Ensure accessibility: focus outline visible
  - WCAG AA color contrast requirement

**Checkpoint**: User Story 1 complete - formatting buttons now show active state. Should be independently testable.

---

## Phase 4: User Story 2 - View Heading Level Indicator (Priority: P2)

**Goal**: Heading selector shows current heading level (H1-H3) when cursor is in a heading

**Independent Test**: Position cursor on various heading levels and verify heading selector shows correct value

### Tests for User Story 2 (MANDATORY) ✅

**Unit Tests**:

- [x] T018 [P] [US2] Unit test: getCurrentHeadingLevel() returns correct level in apps/ng-editor/src/app/components/toolbar/toolbar.component.spec.ts
  - Test returns 1 when in H1
  - Test returns 2 when in H2
  - Test returns 3 when in H3
  - Test returns null when not in heading
  - Coverage: >80%

**E2E Tests**:

- [ ] T019 [P] [US2] E2E test: Heading selector shows correct level when cursor moves in apps/ng-editor/src/app/e2e/toolbar-state-sync.spec.ts
  - Create editor with H1, H2, H3 headings
  - Position cursor in each heading
  - Verify select element shows correct option as selected
  - Verify updates within 100ms of cursor movement

- [ ] T020 [P] [US2] E2E accessibility test: Heading selector keyboard accessible in apps/ng-editor/src/app/e2e/toolbar-state-sync.spec.ts
  - Tab to heading selector
  - Open dropdown with Space/Enter
  - Arrow keys to select different level
  - Verify aria-label and announcements

### Implementation for User Story 2

- [x] T021 [P] [US2] Add getCurrentHeadingLevel() method to ToolbarComponent
  - Query editor for heading level 1-3
  - Return null if not in heading
  - File: apps/ng-editor/src/app/components/toolbar/toolbar.component.ts

- [x] T022 [US2] Update heading selector template binding in toolbar.component.html
  - Bind select element [value] to getCurrentHeadingLevel() || ''
  - Update existing onHeadingChange() handler to work with new state
  - Verify options match model (H1, H2, H3, Normal)

- [x] T023 [US2] Ensure heading selector updates on cursor movement
  - Verify effect() triggers getCurrentHeadingLevel() update
  - File: apps/ng-editor/src/app/components/toolbar/toolbar.component.ts

**Checkpoint**: User Stories 1 AND 2 complete - formatting buttons and heading selector both show current state.

---

## Phase 5: User Story 3 - View Font Size Indicator (Priority: P2)

**Goal**: Font size selector displays current font size when cursor is on sized text

**Independent Test**: Position cursor on text with different font sizes and verify selector shows correct value

### Tests for User Story 3 (MANDATORY) ✅

**Unit Tests**:

- [x] T024 [P] [US3] Unit test: getCurrentFontSize() returns correct size in apps/ng-editor/src/app/components/toolbar/toolbar.component.spec.ts
  - Test returns "14px" when in 14px text
  - Test returns "16px" when in 16px text
  - Test returns null when default size
  - Coverage: >80%

**E2E Tests**:

- [ ] T025 [P] [US3] E2E test: Font size selector updates when cursor moves in apps/ng-editor/src/app/e2e/toolbar-state-sync.spec.ts
  - Create editor with multiple font sizes
  - Position cursor in each sized text
  - Verify select element shows correct option
  - Verify updates within 100ms

- [ ] T026 [P] [US3] E2E accessibility test: Font size selector keyboard accessible in apps/ng-editor/src/app/e2e/toolbar-state-sync.spec.ts
  - Tab navigation works
  - Dropdown opens with keyboard
  - Selection changes with arrow keys
  - aria-label present and announced

### Implementation for User Story 3

- [x] T027 [P] [US3] Add getCurrentFontSize() method to ToolbarComponent
  - Query editor.getAttributes('textStyle') for fontSize
  - Return "14px", "16px", etc., or null for default
  - File: apps/ng-editor/src/app/components/toolbar/toolbar.component.ts

- [x] T028 [US3] Update font size selector template binding in toolbar.component.html
  - Bind select [value] to getCurrentFontSize() || ''
  - Verify options match supported sizes in constants
  - Update existing setFontSize() handler

- [x] T029 [US3] Ensure font size selector updates on cursor movement
  - Verify effect() triggers getCurrentFontSize() update
  - File: apps/ng-editor/src/app/components/toolbar/toolbar.component.ts

**Checkpoint**: User Stories 1, 2, AND 3 complete - buttons, heading, and font size all show current state.

---

## Phase 6: User Story 4 - View Text Color Indicator (Priority: P3)

**Goal**: Color picker reflects currently applied text color when cursor is on colored text

**Independent Test**: Position cursor on colored text and verify color picker shows applied color

### Tests for User Story 4 (OPTIONAL - P3 feature) ⚠️

**Unit Tests**:

- [x] T030 [P] [US4] Unit test: getCurrentColor() returns correct color in apps/ng-editor/src/app/components/toolbar/toolbar.component.spec.ts
  - Test returns "#FF0000" when in red text
  - Test returns "#000000" when in black text
  - Test returns null when default color
  - Coverage: >80%

**E2E Tests**:

- [ ] T031 [P] [US4] E2E test: Color picker shows current color when cursor moves in apps/ng-editor/src/app/e2e/toolbar-state-sync.spec.ts
  - Create editor with colored text
  - Position cursor in each color
  - Verify color picker component displays correct color
  - Verify updates within 100ms

- [ ] T032 [P] [US4] E2E accessibility test: Color picker keyboard and screen reader accessible in apps/ng-editor/src/app/e2e/toolbar-state-sync.spec.ts
  - Color picker receives focus
  - Color selection works with keyboard
  - Screen reader announces color changes
  - Color contrast meets requirements

### Implementation for User Story 4

- [x] T033 [P] [US4] Add getCurrentColor() method to ToolbarComponent
  - Query editor.getAttributes('textStyle') for color
  - Return hex color string or null
  - File: apps/ng-editor/src/app/components/toolbar/toolbar.component.ts

- [x] T034 [US4] Update color picker binding in toolbar.component.html
  - Bind [color] input to getCurrentColor()
  - Verify ColorPickerComponent displays current color
  - Already has setColor() handler, ensure it still works

- [x] T035 [US4] Ensure color picker updates on cursor movement
  - Verify effect() triggers getCurrentColor() update
  - File: apps/ng-editor/src/app/components/toolbar/toolbar.component.ts

**Checkpoint**: All user stories 1-4 complete - toolbar fully reflects current formatting state.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements affecting multiple user stories and overall quality

- [ ] T036 [P] Code cleanup and refactoring in ToolbarComponent
  - Remove dead code, simplify complex methods
  - Ensure method names are clear and consistent
  - Add inline comments for complex logic

- [ ] T037 [P] Update component documentation in toolbar.component.ts
  - JSDoc comments for all public methods
  - Update class docstring with feature description
  - Document event wiring

- [ ] T038 [P] Performance review
  - Verify state queries complete in <5ms
  - Check for unnecessary re-renders (OnPush should prevent)
  - Profile cursor movement handling
  - Target: toolbar updates within 100ms

- [ ] T039 [P] Update EditorStateService documentation (if modified)
  - Document new state tracking capabilities
  - Add examples of state queries

- [ ] T040 Run quickstart.md validation
  - Follow implementation steps from quickstart.md
  - Verify all code examples work as documented
  - Update quickstart if any steps need clarification

- [ ] T041 [P] Final E2E test verification
  - Run all toolbar-state-sync.spec.ts tests
  - Verify no flakiness with multiple runs
  - Confirm all accessibility checks pass

- [ ] T042 [P] Documentation
  - Add toolbar state synchronization to README if applicable
  - Document any new utilities exported from app/utils/
  - Update API documentation

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - start immediately
- **Foundational (Phase 2)**: Depends on Setup → BLOCKS all user stories
- **User Stories (Phase 3-6)**: All depend on Foundational → Can run in parallel
- **Polish (Phase 7)**: Depends on all stories being feature-complete

### User Story Dependencies

- **US1 (P1)**: Can start after Foundational - MVP core feature
- **US2 (P2)**: Can start after Foundational - Independent, builds on US1
- **US3 (P2)**: Can start after Foundational - Independent, builds on US1
- **US4 (P3)**: Can start after Foundational - Independent, nice-to-have

### Within Each User Story

- Tests MUST be written FIRST (test-first)
- Tests MUST FAIL before implementation
- Models/utilities before component changes
- Component implementation
- Template updates
- Story complete before moving to next

### Parallel Opportunities

**Phase 1 Setup**:

- All [P] tasks: T001-T004 can run in parallel

**Phase 2 Foundational**:

- T005 (cursor state query)
- T006 [P] (toolbar state service) - can run parallel with T005
- T007 (editor event wiring) - depends on T005 being available

**User Stories (after Foundational)**:

- **Unit tests** for US1, US2, US3, US4 can all run in parallel
- **E2E tests** for US1, US2, US3, US4 can all run in parallel (if isolated)
- **Implementation** of US1, US2, US3, US4 can all run in parallel (different methods)

Example: 4 developers can each implement 1 user story after Foundational phase completes.

**Phase 7 Polish**:

- All [P] tasks can run in parallel except T040 (validation)

---

## Implementation Strategy

### MVP First (User Story 1)

1. ✅ Complete Phase 1: Setup
2. ✅ Complete Phase 2: Foundational (CRITICAL)
3. Complete Phase 3: User Story 1 (P1)
   - T008-T017 (tests + implementation)
4. **STOP and VALIDATE**:
   - Run US1 tests
   - Test cursor on bold text → button highlights
   - Verify within 100ms
5. **Deploy/demo**: Basic toolbar state sync works!

### Incremental Delivery

After MVP:

1. Add Phase 4: User Story 2 (heading level)
   - T018-T023
   - Test and validate independently
   - Merge and deploy

2. Add Phase 5: User Story 3 (font size)
   - T024-T029
   - Test and validate independently
   - Merge and deploy

3. Add Phase 6: User Story 4 (color picker)
   - T030-T035
   - Test and validate independently
   - Merge and deploy

4. Phase 7: Polish & final quality pass

### Parallel Team Strategy (4 developers)

1. All together: Phase 1 + Phase 2 (Setup + Foundational)
2. Once Foundational done:
   - Dev A: User Story 1 (P1) → T008-T017
   - Dev B: User Story 2 (P2) → T018-T023
   - Dev C: User Story 3 (P2) → T024-T029
   - Dev D: User Story 4 (P3) → T030-T035
3. When all stories merge:
   - All: Phase 7 (Polish)

---

## Quality Checklist

- [ ] All unit tests >80% coverage
- [ ] All E2E tests pass with no flakes
- [ ] All accessibility tests pass (ARIA, keyboard, contrast, screen reader)
- [ ] Performance: toolbar updates within 100ms
- [ ] No regressions to existing formatting functionality
- [ ] Code follows project standards (TypeScript strict, ESLint clean)
- [ ] Documentation updated
- [ ] Ready for deployment

---

## Testing Notes

- Tests marked as MANDATORY must be written
- Write tests BEFORE implementation (test-first)
- Each test should be independent and runnable
- Use stable selectors (data-testid, role, aria-label) in E2E tests
- Mock Tiptap editor for unit tests
- Real editor for E2E tests
- Verify accessibility with AXE and Playwright accessibility assertions

---

## Success Criteria

✅ Feature is complete when:

1. T001-T007: Setup & Foundational phase complete (blocking gate)
2. T008-T017: User Story 1 complete (MVP - core feature works)
3. T018-T023: User Story 2 complete (heading level indicator)
4. T024-T029: User Story 3 complete (font size indicator)
5. T030-T035: User Story 4 complete (color picker indicator)
6. T036-T042: Polish phase complete (quality, performance, docs)
7. All tests pass (unit >80%, E2E 100%, accessibility checks)
8. No regressions to existing formatting functionality
9. Performance meets target (100ms toolbar updates)
10. Code review approved and merged

---

**Total Tasks**: 42 implementation tasks
**MVP Tasks**: Setup (4) + Foundational (3) + US1 (10) = 17 tasks to first release
**Time Estimate**: ~2-3 days for 1 developer (MVP), ~1 day with 2+ developers for full feature
