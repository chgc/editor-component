# Feature Specification: Toolbar Style State Synchronization

**Feature Branch**: `002-toolbar-style-sync`  
**Created**: January 3, 2026  
**Status**: Draft  
**Input**: User description: "Fix toolbar to respond to the current text style state when mouse cursor is on text"

## User Scenarios & Testing _(mandatory)_

### User Story 1 - View Active Formatting Buttons (Priority: P1)

When the user places their cursor within formatted text, they want to immediately see which formatting styles are currently applied to that text through visual feedback on the toolbar buttons.

**Why this priority**: This is the core feature request. Without this, users cannot see what formatting is applied at their cursor position, making it difficult to understand the document structure and edit consistently.

**Independent Test**: Can be fully tested by positioning cursor on text with various formatting combinations and verifying corresponding toolbar buttons show as active/pressed.

**Acceptance Scenarios**:

1. **Given** cursor is placed within bold text, **When** user looks at toolbar, **Then** the Bold button should be visually highlighted/pressed
2. **Given** cursor is placed within italic text, **When** user looks at toolbar, **Then** the Italic button should be visually highlighted/pressed
3. **Given** cursor is placed within underlined text, **When** user looks at toolbar, **Then** the Underline button should be visually highlighted/pressed
4. **Given** cursor is placed in plain text, **When** user looks at toolbar, **Then** no formatting buttons should be highlighted
5. **Given** cursor is placed in text with multiple styles applied (bold + italic), **When** user looks at toolbar, **Then** both corresponding buttons should be highlighted simultaneously

---

### User Story 2 - View Heading Level Indicator (Priority: P2)

When the user places their cursor within a heading, the toolbar should display which heading level (H1-H6) is currently applied.

**Why this priority**: Headings are important for document structure. Users need to know the current heading level to maintain proper hierarchy. This enables MVP but can be enhanced later if needed.

**Independent Test**: Can be tested independently by placing cursor on various heading levels and verifying the heading selector shows the correct level.

**Acceptance Scenarios**:

1. **Given** cursor is in an H1 heading, **When** user looks at toolbar, **Then** heading selector should show "H1"
2. **Given** cursor is in an H2 heading, **When** user looks at toolbar, **Then** heading selector should show "H2"
3. **Given** cursor is in regular paragraph text, **When** user looks at toolbar, **Then** heading selector should show "Normal" or "Paragraph"

---

### User Story 3 - View Font Size Indicator (Priority: P2)

When the user places their cursor on text with a custom font size, the toolbar should display the current font size.

**Why this priority**: Enables users to see and maintain consistent font sizing throughout their document. Secondary to core formatting but important for document consistency.

**Independent Test**: Can be tested by placing cursor on text with different font sizes and verifying the font size selector displays the correct value.

**Acceptance Scenarios**:

1. **Given** cursor is in text with 14px font size, **When** user looks at toolbar, **Then** font size selector should show "14"
2. **Given** cursor is in text with 16px font size, **When** user looks at toolbar, **Then** font size selector should show "16"
3. **Given** cursor is in text with default font size, **When** user looks at toolbar, **Then** font size selector should show the default value

---

### User Story 4 - View Text Color Indicator (Priority: P3)

When the user places their cursor on text with custom color, the color picker should reflect the currently applied text color.

**Why this priority**: Helpful for maintaining color consistency and understanding color application, but less critical than core formatting. Can be addressed in subsequent iterations.

**Independent Test**: Can be tested by placing cursor on colored text and verifying color picker shows the applied color.

**Acceptance Scenarios**:

1. **Given** cursor is in red text, **When** user opens color picker, **Then** color picker should show red as selected
2. **Given** cursor is in text with custom color, **When** user looks at toolbar, **Then** color indicator should reflect the applied color

---

### Edge Cases

- What happens when cursor is positioned at the boundary between formatted and unformatted text?
- How does the toolbar handle when cursor is within text with conflicting or overlapping styles?
- What happens when cursor is in a list item - should list type be reflected in toolbar?
- How does the toolbar respond when user selects multiple text ranges with different formatting?
- What happens when undo/redo is performed - does toolbar state update immediately?

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: System MUST detect the formatting state of text at the cursor position
- **FR-002**: System MUST highlight the Bold button when cursor is within bold text
- **FR-003**: System MUST highlight the Italic button when cursor is within italic text
- **FR-004**: System MUST highlight the Underline button when cursor is within underlined text
- **FR-005**: System MUST display the current heading level in the heading selector
- **FR-006**: System MUST display the current font size in the font size selector
- **FR-007**: System MUST display the current text color in the color picker
- **FR-008**: System MUST update toolbar state in real-time as the cursor moves through the document
- **FR-009**: System MUST update toolbar state when text is selected
- **FR-010**: System MUST clear all formatting indicators when cursor is in unformatted text
- **FR-011**: System MUST properly handle multiple simultaneous formatting states (e.g., bold + italic + underline)

### Key Entities

- **Cursor State**: Tracks the current cursor position and any text selection in the editor
- **Text Formatting**: Represents the formatting applied to text (bold, italic, underline, color, font size, heading level)
- **Toolbar State**: Represents which buttons/controls in the toolbar are currently active/highlighted

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Toolbar formatting buttons accurately reflect text state 100% of the time when cursor is positioned on formatted text
- **SC-002**: Toolbar state updates within 100ms of cursor movement or text selection
- **SC-003**: Users can visually identify applied formatting without needing to apply the same formatting again to test
- **SC-004**: All existing formatting functionality continues to work without regression
- **SC-005**: Toolbar state display works correctly for documents with complex multi-level formatting

## Assumptions

- The editor already tracks formatting state internally; this feature exposes that state in the UI
- Text formatting includes: bold, italic, underline, text color, font size, and heading levels
- "Toolbar highlighting" means visual distinction such as pressed state, background color, or similar indicator
- The editor uses standard selection/cursor APIs to detect position
- Real-time updates mean immediate visual feedback without noticeable delay

## Out of Scope

- Adding new formatting options to the toolbar
- Changing the toolbar layout or styling
- Modifying core text formatting logic
- Implementing undo/redo functionality (assumed to already exist)
