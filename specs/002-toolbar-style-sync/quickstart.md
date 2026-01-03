# Quick Start Guide: Toolbar Style State Synchronization

**Feature**: Toolbar Style State Synchronization  
**Date**: January 3, 2026  
**Branch**: `002-toolbar-style-sync`

This guide helps developers quickly understand and implement the feature.

---

## Feature Summary

當使用者在編輯器中移動游標或選擇文字時，工具列會即時顯示當前適用的格式狀態。例如，當游標移動到粗體文字上時，粗體按鈕會自動醒目提示。

_(When the user moves the cursor or selects text in the editor, the toolbar immediately displays the current formatting state. For example, when the cursor moves onto bold text, the bold button automatically highlights.)_

---

## What Changes?

### ToolbarComponent (`apps/ng-editor/src/app/components/toolbar/`)

**Current State**:

- Has basic formatting buttons
- Buttons have "active" state methods like `isBoldActive()`
- Only updates state when user clicks a button

**New State**:

- Active state methods now react to cursor position via Angular `effect()`
- Heading selector shows current heading level
- Font size selector shows current font size
- Color picker shows current text color
- All state updates automatically on `selectionUpdate` event

**Key Changes**:

```typescript
// Already exists - extend pattern
readonly isBoldActive = () => this.editor()?.isActive('bold') || false;

// Add new methods for selectors
getCurrentHeadingLevel(): 1 | 2 | 3 | null { ... }
getCurrentFontSize(): string | null { ... }
getCurrentColor(): string | null { ... }

// Listen to editor events
constructor() {
  effect(() => {
    const ed = this.editor();
    if (ed) {
      // Re-trigger state methods when editor changes
      this.isBoldActive();
    }
  });
}
```

### Template Updates

```html
<!-- Heading selector - bind to current level -->
<select [value]="toolbar.getCurrentHeadingLevel() || ''">
  <option value="">Normal</option>
  <option value="1">H1</option>
  <option value="2">H2</option>
  <option value="3">H3</option>
</select>

<!-- Font size selector - bind to current size -->
<select [value]="toolbar.getCurrentFontSize() || ''">
  <option value="">Default</option>
  <option value="14px">14px</option>
  <option value="16px">16px</option>
</select>

<!-- Color picker - already has binding, just needs to be reactive -->
<app-color-picker [color]="toolbar.getCurrentColor()"></app-color-picker>
```

### EditorComponent (minimal changes)

**Current State**:

- Passes editor instance to toolbar as input
- No special cursor tracking needed

**No changes required** - existing `editor` input binding handles all communication.

---

## Implementation Steps

### Step 1: Extend ToolbarComponent state tracking

Add methods to track heading level, font size, and color:

```typescript
getCurrentHeadingLevel(): 1 | 2 | 3 | null {
  const ed = this.editor();
  if (!ed) return null;

  for (const level of this.headingLevels) {
    if (ed.isActive('heading', { level })) {
      return level;
    }
  }
  return null;
}

getCurrentFontSize(): string | null {
  const ed = this.editor();
  if (!ed) return null;

  const marks = ed.getAttributes('textStyle');
  return (marks?.fontSize as string) || null;
}

getCurrentColor(): string | null {
  const ed = this.editor();
  if (!ed) return null;

  const marks = ed.getAttributes('textStyle');
  return (marks?.color as string) || null;
}
```

### Step 2: Add event listener for cursor changes

The existing `effect()` pattern already handles this. Ensure it's wired correctly:

```typescript
constructor() {
  effect(() => {
    const ed = this.editor();
    if (ed) {
      // Register listeners once per editor instance
      ed.on('selectionUpdate', () => {
        // Trigger signal re-evaluation
        this.isBoldActive();
        this.isItalicActive();
        this.isUnderlineActive();
      });
    }
  });
}
```

_Note_: This might already be partially implemented. Verify by checking if buttons update when cursor moves.

### Step 3: Update template bindings

Modify `toolbar.component.html` to bind selectors to state methods:

```html
<!-- Replace existing heading selector with: -->
<select [value]="toolbar.getCurrentHeadingLevel() || ''" (change)="toolbar.onHeadingChange($event)" aria-label="Heading level">
  <option value="">Normal</option>
  <option value="1">H1</option>
  <option value="2">H2</option>
  <option value="3">H3</option>
</select>

<!-- Similar for font size -->
<select [value]="toolbar.getCurrentFontSize() || ''" (change)="toolbar.setFontSize($event.target.value)" aria-label="Font size">
  <option value="">Default</option>
  <option value="14px">14px</option>
  <option value="16px">16px</option>
  <option value="18px">18px</option>
  <option value="24px">24px</option>
</select>
```

### Step 4: Add unit tests

```typescript
describe('ToolbarComponent - State Tracking', () => {
  it('should report bold button as active when in bold text', () => {
    // Setup
    editor.setContent('<strong>Bold</strong>');
    component.editor.set(editor);
    editor.commands.focus('inside');

    // Test
    expect(component.isBoldActive()).toBe(true);
  });

  it('should report current heading level', () => {
    editor.setContent('<h2>Heading</h2>');
    component.editor.set(editor);
    editor.commands.focus('inside');

    expect(component.getCurrentHeadingLevel()).toBe(2);
  });
});
```

### Step 5: Add E2E tests

```typescript
test('toolbar highlights bold button when cursor on bold text', async ({ page }) => {
  // Setup: page with editor
  await page.goto('http://localhost:4200');

  // Create bold text
  const editor = page.locator('[contenteditable]');
  await editor.click();
  await editor.type('Hello ');

  // Select word
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Control+B');

  // Move cursor into bold
  await page.keyboard.press('ArrowEnd');

  // Verify button is highlighted
  const boldButton = page.locator('button[aria-label="Bold"]');
  await expect(boldButton).toHaveAttribute('aria-pressed', 'true');
  await expect(boldButton).toHaveClass(/active/);
});
```

---

## Testing Checklist

- [ ] Bold button highlights when cursor on bold text
- [ ] Italic button highlights when cursor on italic text
- [ ] Underline button highlights when cursor on underlined text
- [ ] All three can be highlighted simultaneously
- [ ] Heading selector shows current level (H1/H2/H3)
- [ ] Heading selector updates when cursor moves to different level
- [ ] Font size selector shows current size
- [ ] Font size selector updates when cursor moves
- [ ] Color picker shows current color
- [ ] Color picker updates when cursor moves
- [ ] State clears when cursor moves to plain text
- [ ] All existing formatting commands still work
- [ ] Keyboard navigation works on all controls
- [ ] Screen readers announce button states

## Toolbar State Sync Validation (Feature 002)

快速驗證步驟：

1. `npm test` - 確認單元測試（含 ToolbarComponent）全數通過。
2. `npx playwright test apps/ng-editor/src/app/e2e/toolbar-state-sync.spec.ts` - 確認 E2E 場景（標題層級、字型大小、色彩、鍵盤可及性與效能）通過。
3. 游標移動到不同格式的文字時，工具列上的：

- 粗體/斜體/底線按鈕會即時醒目。
- 標題下拉選單會顯示正確的 H1/H2/H3 或正文。
- 字型大小下拉選單會顯示目前大小。
- 色彩按鈕背景會反映目前文字顏色。

4. 在鍵盤操作下（Tab/Enter/Arrow），上述控制項皆可操作並更新狀態。

---

## Key Files to Modify

1. **`apps/ng-editor/src/app/components/toolbar/toolbar.component.ts`**
   - Add `getCurrentHeadingLevel()`, `getCurrentFontSize()`, `getCurrentColor()` methods
   - Ensure event listeners are set up correctly

2. **`apps/ng-editor/src/app/components/toolbar/toolbar.component.html`**
   - Update heading selector binding
   - Update font size selector binding
   - Verify color picker binding

3. **`apps/ng-editor/src/app/components/toolbar/toolbar.component.spec.ts`**
   - Add unit tests for new methods
   - Test state tracking

4. **`apps/ng-editor/src/app/e2e/toolbar-state-sync.spec.ts`** (NEW)
   - Add E2E tests for cursor tracking
   - Test all formatting combinations

---

## Architecture Diagram

```
User moves cursor in editor
  ↓
Editor (Tiptap) emits 'selectionUpdate' event
  ↓
ToolbarComponent.effect() triggered
  ↓
State methods called:
  - isBoldActive() → editor.isActive('bold')
  - getCurrentHeadingLevel() → check heading levels
  - getCurrentFontSize() → editor.getAttributes('textStyle')
  - getCurrentColor() → editor.getAttributes('textStyle')
  ↓
Angular signals update
  ↓
Template bound to signals
  ↓
Buttons highlight, selectors update, color picker reflects state
```

---

## Common Issues & Troubleshooting

### Issue: Buttons don't highlight when cursor moves

**Cause**: Event listener not wired, or effect() not triggering

**Solution**:

1. Check if `editor.on('selectionUpdate', ...)` is registered
2. Verify effect() has editor as dependency
3. Check browser console for errors

### Issue: Heading selector shows wrong value

**Cause**: `getCurrentHeadingLevel()` logic error

**Solution**:

1. Add console.log to verify `editor.isActive('heading', { level })`
2. Check that Tiptap's heading extension is configured correctly
3. Test with simple editor content (e.g., just "# Heading")

### Issue: Font size selector doesn't update

**Cause**: Mark attributes not being read correctly

**Solution**:

1. Check that TextStyle extension is loaded
2. Verify `editor.getAttributes('textStyle')` returns an object
3. Test by manually setting font size and checking attributes

---

## Performance Notes

- All state queries are synchronous, <1ms each
- Full state refresh takes ~5ms
- Template update takes ~5ms with OnPush
- Total: ~10ms from cursor movement to visual update
- Well under 100ms target

No optimization needed unless profiling shows issues.

---

## Success Criteria

✅ Feature is complete when:

1. Toolbar buttons highlight when cursor is on formatted text
2. Heading/font size/color selectors show current values
3. All state updates within 100ms of cursor movement
4. No regressions to existing formatting functionality
5. Unit tests >80% coverage
6. E2E tests cover all user scenarios
7. Accessibility checks pass (AXE, keyboard, screen reader)

---

## Next Steps

1. Review this plan with the team
2. Implement changes following the steps above
3. Write and run tests
4. Get code review
5. Merge to main branch

Good luck! 🚀
