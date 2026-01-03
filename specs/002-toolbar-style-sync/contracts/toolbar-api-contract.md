# Toolbar State Synchronization API Contract

**Feature**: Toolbar Style State Synchronization  
**Date**: January 3, 2026  
**Status**: Phase 1 (Design)

## Overview

This document defines the contracts between the ToolbarComponent and EditorComponent, and between the toolbar UI and the underlying Tiptap editor instance. It defines the data flowing through the system and the guarantees each component provides.

---

## 1. ToolbarComponent State Queries

### Contract: Query Current Formatting State

**Purpose**: The toolbar queries the editor to determine what formatting is applied at the current cursor position.

**Call Pattern** (from ToolbarComponent):

```typescript
// Check formatting buttons
const isBold: boolean = editor.isActive('bold');
const isItalic: boolean = editor.isActive('italic');
const isUnderline: boolean = editor.isActive('underline');

// Check mark attributes (color, font size)
const marks = editor.getAttributes('textStyle');
const color: string | undefined = marks.color;
const fontSize: string | undefined = marks.fontSize;

// Check heading level
const heading1Active: boolean = editor.isActive('heading', { level: 1 });
const heading2Active: boolean = editor.isActive('heading', { level: 2 });
const heading3Active: boolean = editor.isActive('heading', { level: 3 });

// Check list state
const bulletListActive: boolean = editor.isActive('bulletList');
const orderedListActive: boolean = editor.isActive('orderedList');

// Check undo/redo availability
const canUndo: boolean = editor.can().undo();
const canRedo: boolean = editor.can().redo();
```

**Guarantees from Tiptap**:
- `isActive(format)` returns true if the mark/node exists at current cursor position
- `getAttributes(markName)` returns object with all current mark attributes, or empty object if mark not applied
- `can().undo()` and `can().redo()` return true if operation is available

**Return Types**:
- `isActive()`: `boolean`
- `getAttributes()`: `Record<string, any>`
- `can().undo()`, `can().redo()`: `boolean`

**Timing**:
- All calls are synchronous
- Results reflect the state at cursor's current position
- Results update immediately after cursor movement or content change

---

## 2. Event: Cursor Position Change

### Contract: Editor notifies toolbar of cursor/selection changes

**Event Name**: `selectionUpdate`

**Source**: Editor instance (Tiptap)

**Payload**: None (toolbar should query state on receipt)

**Subscription Pattern**:

```typescript
editor.on('selectionUpdate', ({ editor }) => {
  // Re-query formatting state here
  this.updateFormattingState();
});

editor.on('update', ({ editor }) => {
  // Also refresh on content changes
  this.updateFormattingState();
});
```

**Guarantees**:
- Event fires after cursor position changes
- Event fires after content is modified
- State queries are valid immediately after event fires
- Multiple events may fire in quick succession (debounce in caller if needed)

**Frequency**:
- ~1 event per cursor movement keystroke
- Up to 10-20/second for fast mouse movement
- Should not cause performance issues if handler is lightweight

---

## 3. ToolbarComponent Signal Exports

### Contract: Toolbar exposes formatting state as readable signals

**Signals Exported**:

```typescript
export class ToolbarComponent {
  // Formatting buttons - directly callable
  readonly isBoldActive: () => boolean;
  readonly isItalicActive: () => boolean;
  readonly isUnderlineActive: () => boolean;

  // Getters for stateful controls
  getCurrentColor(): string | null;
  getCurrentFontSize(): string | null;
  getCurrentHeadingLevel(): 1 | 2 | 3 | null;
  isBulletListActive(): boolean;
  isOrderedListActive(): boolean;
  canUndo(): boolean;
  canRedo(): boolean;
}
```

**Guarantees**:
- All return values are up-to-date with current editor state
- Values are `null` or `false` when no formatting is applied
- Values are boolean or string type (typed, no implicit truthy/falsy)
- Methods are side-effect-free (safe to call repeatedly)

**Calling Pattern**:

```typescript
// In template (can be called directly)
<button [attr.aria-pressed]="toolbar.isBoldActive()">Bold</button>

<select [value]="toolbar.getCurrentFontSize() || ''">
  <option value="">Default</option>
  <option value="14px">14px</option>
</select>
```

---

## 4. Template Binding Contract

### Contract: Template correctly displays formatting state via bindings

**Bold Button Binding**:

```html
<button 
  (click)="toolbar.toggleBold()"
  [attr.aria-pressed]="toolbar.isBoldActive()"
  [class.active]="toolbar.isBoldActive()">
  Bold
</button>
```

**Expectations**:
- Button class includes `.active` when `isBoldActive()` returns true
- `aria-pressed` attribute is "true" or "false" string
- Button is always clickable (no disabled state during active)

**Heading Selector Binding**:

```html
<select (change)="toolbar.onHeadingChange($event)">
  <option value="">Normal</option>
  <option value="1">H1</option>
  <option value="2">H2</option>
  <option value="3">H3</option>
</select>
```

**Expectations**:
- If in H2, `<option value="2">` is selected
- If not in heading, `<option value="">` is selected
- Selector always renders the correct option as selected

**Font Size Selector Binding**:

```html
<select [value]="toolbar.getCurrentFontSize() || ''">
  <option value="">Default</option>
  <option value="12px">12px</option>
  <option value="14px">14px</option>
  <option value="16px">16px</option>
  <option value="18px">18px</option>
  <option value="24px">24px</option>
</select>
```

**Expectations**:
- Selector value matches one of the available options
- Empty value shown for default font size
- Selector updates immediately when cursor moves to different font size

**Color Picker Binding**:

```html
<app-color-picker 
  [color]="toolbar.getCurrentColor()"
  (colorSelect)="toolbar.setColor($event)">
</app-color-picker>
```

**Expectations**:
- ColorPickerComponent shows current color as selected
- Returns null/empty string for default (no color)
- Color is valid hex format (#RRGGBB)

---

## 5. Formatting Command Contract

### Contract: Toolbar commands maintain consistency with state

**Bold Toggle Command**:

```typescript
toggleBold(): void {
  const ed = this.editor();
  if (ed && ed.isEditable) {
    ed.chain().focus().toggleBold().run();
  }
}
```

**Guarantees**:
- After command executes, `editor.isActive('bold')` will flip
- Command is chainable with `.run()` 
- Command maintains focus in editor
- `selectionUpdate` event will fire, toolbar state will update

**Pattern**: All format commands follow this pattern:
- Get editor instance
- Check editability
- Execute via chain + run()
- Editor will emit events
- Toolbar reacts automatically

---

## 6. State Synchronization Contract

### Contract: Toolbar and editor state are always in sync

**Invariant**: After any user action in toolbar or editor, within 20ms:
- `toolbar.isBoldActive()` accurately reflects `editor.isActive('bold')`
- `toolbar.getCurrentFontSize()` matches applied font size
- All other state methods return accurate values

**How Synchronization Works**:

```
User clicks Bold button
  ↓
toggleBold() → editor.chain().toggleBold().run()
  ↓
Editor updates its internal state
  ↓
Editor emits 'selectionUpdate' event
  ↓
ToolbarComponent effect() / event handler triggered
  ↓
Tool signals updated via getCurrentFontSize() etc.
  ↓
Angular detects changes (OnPush)
  ↓
Template re-renders with new state
  ↓
User sees button highlighted (within ~10ms)
```

**Failure Case**: If toolbar state is out of sync:
1. This indicates a bug in event wiring
2. Manually calling toolbar state methods on next cursor movement will correct it
3. No state is persisted incorrectly (editing continues to work)

---

## 7. Accessibility Contract

### Contract: Toolbar state is accessible to assistive technologies

**ARIA Attributes**:

```html
<!-- Formatting buttons -->
<button [attr.aria-pressed]="toolbar.isBoldActive()">Bold</button>
<button [attr.aria-pressed]="toolbar.isItalicActive()">Italic</button>
<button [attr.aria-pressed]="toolbar.isUnderlineActive()">Underline</button>

<!-- List buttons -->
<button 
  [attr.aria-pressed]="toolbar.isBulletListActive()"
  aria-label="Bullet list">
  • List
</button>

<!-- Controls with state -->
<select aria-label="Heading level">
  <option>Normal</option>
  <option selected>H2</option>
</select>

<!-- Color picker -->
<app-color-picker 
  [color]="toolbar.getCurrentColor()"
  aria-label="Text color">
</app-color-picker>
```

**Guarantees**:
- `aria-pressed` accurately reflects button active state
- Screen readers announce state changes
- Keyboard navigation works on all controls
- No ARIA violations (per WCAG AA)

---

## 8. Error Handling Contract

### Contract: Invalid states are handled gracefully

**Null Editor**:
```typescript
// editor input may be null before initialization
if (!editor) {
  return false; // All state methods return false/null
}
```

**Read-Only Editor**:
```typescript
// State queries work even in read-only mode
const isBold = editor.isActive('bold'); // ✅ Works

// Commands check editability
toggleBold() {
  if (ed.isEditable) { // ✅ Safe check
    ed.chain().toggleBold().run();
  }
}
```

**Invalid Mark Attributes**:
```typescript
// getAttributes returns empty object if mark not applied
const marks = editor.getAttributes('textStyle');
const color = marks.color || null; // ✅ Safely defaults to null
```

---

## 9. Performance Contract

### Contract: State queries and updates meet performance targets

**Query Performance**:
- Single `isActive()` check: <0.5ms
- `getAttributes()` lookup: <0.5ms
- Full state refresh (all checks): <5ms
- Template update (OnPush): <5ms
- **Total**: ~10ms, well under 100ms target

**Event Frequency**:
- `selectionUpdate` fires ~1-20 times/second
- Toolbar's `effect()` handler completes in <5ms
- No performance degradation with rapid cursor movement

**Memory**:
- FormattingState object: ~200 bytes
- No memory leaks (event listeners cleaned on destroy)

---

## 10. Testing Contract

### Contract: Features are testable via these APIs

**Unit Test Pattern**:
```typescript
it('should highlight bold button when text is bold', () => {
  // Setup: editor with bold text
  editor.setContent('<strong>Bold</strong>');
  toolbar.editor.set(editor);

  // Test: state query
  expect(toolbar.isBoldActive()).toBe(true);
});
```

**E2E Test Pattern**:
```typescript
it('should update toolbar when cursor moves to bold text', async () => {
  // User action: position cursor in bold text
  await editor.click();
  await editor.keyboard.press('End');

  // Verify: button is highlighted
  const boldButton = await page.locator('[aria-label="Bold"]');
  expect(await boldButton.getAttribute('aria-pressed')).toBe('true');
});
```

---

## Summary

This contract document defines:
1. ✅ How toolbar queries editor state (Tiptap API)
2. ✅ How editor notifies toolbar of changes (events)
3. ✅ What toolbar state signals guarantee (accuracy, type safety)
4. ✅ How template bindings work (ARIA, classes, selectors)
5. ✅ How formatting commands maintain consistency (chain pattern)
6. ✅ How sync is maintained (events + signals)
7. ✅ How accessibility is supported (ARIA attributes)
8. ✅ How errors are handled (null checks, read-only)
9. ✅ Performance characteristics (all <100ms)
10. ✅ How to test the feature (unit + E2E patterns)

All components implementing this contract will work together to provide toolbar state synchronization.
