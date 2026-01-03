# Data Model: Toolbar Style State Synchronization

**Feature**: [spec.md](spec.md)  
**Date**: January 3, 2026  
**Phase**: 1 (Design)

## Core Entities

### 1. FormattingState

**Purpose**: Represents the formatting applied at the current cursor position

**Fields**:

- `isBold: boolean` - Whether text at cursor is bold
- `isItalic: boolean` - Whether text at cursor is italic
- `isUnderline: boolean` - Whether text at cursor is underlined
- `color: string | null` - Hex color code of text, or null if default
- `fontSize: string | null` - Font size (e.g., "14px", "16px"), or null if default
- `headingLevel: 1 | 2 | 3 | null` - Heading level (1-3) if cursor is in heading, null if not
- `isBulletList: boolean` - Whether cursor is in bullet list
- `isOrderedList: boolean` - Whether cursor is in ordered list
- `canUndo: boolean` - Whether undo is available
- `canRedo: boolean` - Whether redo is available

**Validation Rules**:

- All boolean fields must be boolean, not truthy/falsy
- `color` must be valid hex format (#RRGGBB) or null
- `fontSize` must match pattern "^\d+px$" or null
- `headingLevel` must be 1, 2, 3, or null (not 4-6 per specification)
- `canUndo` and `canRedo` reflect editor's history state

**Relationships**:

- Derived from current editor cursor position and selection
- Refreshed on cursor movement, selection change, or content update
- Maps to toolbar UI state (button highlights, selector values, picker color)

---

### 2. ToolbarControlState

**Purpose**: Represents the visual state of each toolbar control

**Fields**:

- `boldButtonActive: boolean` - Bold button is pressed/highlighted
- `italicButtonActive: boolean` - Italic button is pressed/highlighted
- `underlineButtonActive: boolean` - Underline button is pressed/highlighted
- `headingSelectorValue: 1 | 2 | 3 | null` - Selected heading level, null for normal paragraph
- `fontSizeSelectorValue: string | null` - Selected font size
- `colorPickerValue: string | null` - Selected text color
- `bulletListButtonActive: boolean` - Bullet list button is active
- `orderedListButtonActive: boolean` - Ordered list button is active
- `undoButtonEnabled: boolean` - Undo button is clickable
- `redoButtonEnabled: boolean` - Redo button is clickable

**Validation Rules**:

- Booleans must reflect actual formatting state
- Dropdown/picker values must match available options
- All values must be kept in sync with FormattingState

**Relationships**:

- Computed from FormattingState
- Drives the template's `[attr.aria-pressed]`, `[value]`, and CSS class bindings
- One-to-one mapping with FormattingState for this feature

---

### 3. EditorSelection

**Purpose**: Tracks user's current cursor position and selection

**Fields**:

- `from: number` - Selection start position (in ProseMirror offset)
- `to: number` - Selection end position
- `isCollapsed: boolean` - True if cursor is at single position (no text selected)
- `text: string` - Selected text, or empty if cursor is at single position

**Validation Rules**:

- `from` and `to` must be non-negative integers
- `from <= to` (must be in proper order)
- `isCollapsed` must equal `from === to`
- `text` length should roughly match `to - from` (character count)

**Relationships**:

- Source of FormattingState (we check formatting at `from` position)
- Updated by editor's `selectionUpdate` event
- Used to determine "multiple formats" scenario

---

## Data Flow Diagram

```
User moves cursor / selects text
    ↓
Editor emits "selectionUpdate" event
    ↓
ToolbarComponent effect() triggered
    ↓
Query Tiptap editor for formatting state:
  - editor.isActive('bold')
  - editor.isActive('italic')
  - editor.isActive('underline')
  - editor.isActive('heading', { level })
  - editor.getAttributes('textStyle')
  - editor.can().undo() / .redo()
    ↓
Build FormattingState object
    ↓
Derive ToolbarControlState from FormattingState
    ↓
Update Angular signals
    ↓
Template renders with @if bindings on control state
    ↓
User sees toolbar buttons/selectors highlight/update
```

---

## State Transitions

### Scenario 1: User moves cursor from plain text to bold text

```
Previous State:
  FormattingState: { isBold: false, isItalic: false, ... }
  ToolbarControlState: { boldButtonActive: false, ... }

Trigger: "selectionUpdate" event

New State:
  FormattingState: { isBold: true, isItalic: false, ... }
  ToolbarControlState: { boldButtonActive: true, ... }

Template Effect: Bold button adds `aria-pressed="true"` and highlight CSS class
```

### Scenario 2: User moves cursor to heading level 2

```
Previous State:
  FormattingState: { headingLevel: null, ... }
  ToolbarControlState: { headingSelectorValue: null, ... }

Trigger: "selectionUpdate" event

New State:
  FormattingState: { headingLevel: 2, ... }
  ToolbarControlState: { headingSelectorValue: 2, ... }

Template Effect: Heading selector shows "H2" as selected option
```

### Scenario 3: User selects text with multiple format combinations

```
Previous State:
  FormattingState: { isBold: false, isItalic: false, ... }

Trigger: Selection spans both bold and non-bold text (or just bold text)

Behavior:
  - If all selected text is bold: FormattingState.isBold = true
  - If some selected text is bold, some is not: FormattingState.isBold = true (Tiptap behavior)
  - Toolbar reflects the "at least partially applied" state
```

---

## Validation & Edge Cases

### Edge Case: Cursor at boundary between formats

**Scenario**: Cursor positioned between bold and non-bold text

**Handling**:

- Tiptap's `isActive()` checks formatting at left side of cursor
- This is standard editor behavior (matches VS Code, Google Docs)
- No special handling needed

### Edge Case: Mixed selection (bold + non-bold)

**Scenario**: User selects from bold text into non-bold text

**Handling**:

- Tiptap's `isActive()` returns true if ANY part of selection has the mark
- Toolbar button highlights as active
- If user toggles bold, applies bold to entire selection

### Edge Case: Undo/Redo

**Scenario**: User performs undo, formatting changes

**Handling**:

- Editor emits `selectionUpdate` event after undo
- FormattingState is recalculated
- Toolbar state updates automatically

### Edge Case: Heading in list item

**Scenario**: Cursor is in a heading-styled list item

**Handling**:

- Both `isHeading` and `isBulletList` would be true if both marks applied
- Toolbar would highlight both heading selector AND list button
- Per spec, this is valid edge case behavior

---

## Storage & Persistence

**Not applicable** - FormattingState and ToolbarControlState are transient, derived from editor content. They are not persisted. The underlying editor content is persisted by EditorStateService/StorageService (existing functionality).

---

## Accessibility Considerations

### ARIA Attributes

- Bold/Italic/Underline buttons: `[attr.aria-pressed]="isBoldActive()"`
- Heading selector: `[attr.aria-label]="'Heading level selector'"`
- Font size selector: `[attr.aria-label]="'Font size selector'"`
- Color picker: `[attr.aria-label]="'Text color picker'"`

### Keyboard Navigation

- All buttons accessible via Tab key
- Buttons can be activated via Space/Enter
- Dropdowns accessible via keyboard

### Screen Reader Feedback

- Button state (pressed/not) announced via aria-pressed
- Selector value announced when changed
- No ARIA live regions needed (changes are tied to user action)

---

## Type Definitions (TypeScript)

```typescript
interface FormattingState {
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  color: string | null;
  fontSize: string | null;
  headingLevel: 1 | 2 | 3 | null;
  isBulletList: boolean;
  isOrderedList: boolean;
  canUndo: boolean;
  canRedo: boolean;
}

interface ToolbarControlState {
  boldButtonActive: boolean;
  italicButtonActive: boolean;
  underlineButtonActive: boolean;
  headingSelectorValue: 1 | 2 | 3 | null;
  fontSizeSelectorValue: string | null;
  colorPickerValue: string | null;
  bulletListButtonActive: boolean;
  orderedListButtonActive: boolean;
  undoButtonEnabled: boolean;
  redoButtonEnabled: boolean;
}

interface EditorSelection {
  from: number;
  to: number;
  isCollapsed: boolean;
  text: string;
}
```
