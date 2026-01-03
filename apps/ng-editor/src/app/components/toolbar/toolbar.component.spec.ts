import { describe, it, expect, vi } from 'vitest';

vi.mock('@angular/common', () => ({ CommonModule: class CommonModule {} }));

vi.mock('@angular/core', () => {
  const mockSignal = <T>(initial: T) => {
    let value = initial;
    const signal = () => value;
    (signal as unknown as { set: (v: T) => void }).set = (v: T) => {
      value = v;
    };
    (signal as unknown as { update: (fn: (v: T) => T) => void }).update = (
      fn: (v: T) => T,
    ) => {
      value = fn(value);
    };
    return signal as {
      (): T;
      set: (v: T) => void;
      update: (fn: (v: T) => T) => void;
    };
  };

  return {
    Component:
      () =>
      <T>(target: T) =>
        target,
    Injectable:
      () =>
      <T>(target: T) =>
        target,
    ChangeDetectionStrategy: { OnPush: 'OnPush' },
    signal: mockSignal,
    input: mockSignal,
    output: () => ({ emit: vi.fn<(value: string) => void>() }),
    effect: (fn: () => void) => fn(),
    inject: vi.fn(),
    ɵɵdefineInjectable: vi.fn(),
  } satisfies Record<string, unknown>;
});

import { ToolbarComponent } from './toolbar.component';
import { HeadingLevel } from '../../models';

class ChainStub {
  focus = vi.fn(() => this);
  toggleBold = vi.fn(() => this);
  toggleItalic = vi.fn(() => this);
  toggleUnderline = vi.fn(() => this);
  clearNodes = vi.fn(() => this);
  unsetAllMarks = vi.fn(() => this);
  setColor = vi.fn(() => this);
  setFontSize = vi.fn(() => this);
  unsetFontSize = vi.fn(() => this);
  setHeading = vi.fn(() => this);
  toggleHeading = vi.fn(() => this);
  toggleBulletList = vi.fn(() => this);
  toggleOrderedList = vi.fn(() => this);
  undo = vi.fn(() => this);
  redo = vi.fn(() => this);
  run = vi.fn(() => true);
}

class EditorStub {
  isEditable = true;
  chainStub = new ChainStub();
  activeFormats = new Set<string>();
  headingLevel: HeadingLevel | null = null;

  chain() {
    return this.chainStub;
  }

  can() {
    return {
      undo: () => true,
      redo: () => false,
    };
  }

  isActive(type: string, attrs?: { level?: number }) {
    if (type === 'heading' && attrs?.level) {
      return this.headingLevel === attrs.level;
    }
    return this.activeFormats.has(type);
  }

  getAttributes() {
    return { color: '#123456', fontSize: '20px' };
  }

  setActive(type: string) {
    this.activeFormats.add(type);
  }
}

function setEditor(component: ToolbarComponent, editor: EditorStub) {
  (
    component as unknown as { editor: { set: (v: EditorStub) => void } }
  ).editor.set(editor);
}

describe('ToolbarComponent', () => {
  it('toggles bold and emits command', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    setEditor(component, editor);

    const emitSpy = vi.spyOn(component.commandExecuted, 'emit');

    component.toggleBold();

    expect(editor.chainStub.toggleBold).toHaveBeenCalled();
    expect(editor.chainStub.run).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalledWith('bold');
  });

  it('sets and unsets font size and emits', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    setEditor(component, editor);

    const emitSpy = vi.spyOn(component.commandExecuted, 'emit');

    component.setFontSize('24px');
    expect(editor.chainStub.setFontSize).toHaveBeenCalledWith('24px');
    expect(emitSpy).toHaveBeenCalledWith('fontSize:24px');

    emitSpy.mockClear();
    component.setFontSize('');
    expect(editor.chainStub.unsetFontSize).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalledWith('fontSize:default');
  });

  it('returns current color and font size from editor', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    setEditor(component, editor);

    expect(component.getCurrentColor()).toBe('#123456');
    expect(component.getCurrentFontSize()).toBe('20px');
  });

  it('handles heading change to specific level and paragraph reset', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    setEditor(component, editor);

    const emitSpy = vi.spyOn(component.commandExecuted, 'emit');

    const event = { target: { value: '2' } } as { target: { value: string } };
    component.onHeadingChange(event as unknown as Event);
    expect(editor.chainStub.setHeading).toHaveBeenCalledWith({ level: 2 });
    expect(emitSpy).toHaveBeenCalledWith('heading:2');

    emitSpy.mockClear();
    editor.chainStub.setHeading.mockClear();
    const paragraphEvent = { target: { value: '' } } as {
      target: { value: string };
    };
    component.onHeadingChange(paragraphEvent as unknown as Event);
    expect(editor.chainStub.clearNodes).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalledWith('paragraph');
  });

  it('canUndo/canRedo reflect editor.can()', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    setEditor(component, editor);

    expect(component.canUndo()).toBe(true);
    expect(component.canRedo()).toBe(false);
  });

  // ============ T008: Bold Button State Tests ============

  it('T008: isBoldActive returns true when cursor in bold text', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    editor.setActive('bold');
    setEditor(component, editor);

    expect(component.isBoldActive()).toBe(true);
  });

  it('T008: isBoldActive returns false in plain text', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    setEditor(component, editor);

    expect(component.isBoldActive()).toBe(false);
  });

  it('T008: isBoldActive returns false when editor is null', () => {
    const component = new ToolbarComponent();

    expect(component.isBoldActive()).toBe(false);
  });

  // ============ T009: Italic Button State Tests ============

  it('T009: isItalicActive returns true when cursor in italic text', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    editor.setActive('italic');
    setEditor(component, editor);

    expect(component.isItalicActive()).toBe(true);
  });

  it('T009: isItalicActive returns false in plain text', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    setEditor(component, editor);

    expect(component.isItalicActive()).toBe(false);
  });

  it('T009: isItalicActive returns false when editor is null', () => {
    const component = new ToolbarComponent();

    expect(component.isItalicActive()).toBe(false);
  });

  // ============ T010: Underline Button State Tests ============

  it('T010: isUnderlineActive returns true when cursor in underlined text', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    editor.setActive('underline');
    setEditor(component, editor);

    expect(component.isUnderlineActive()).toBe(true);
  });

  it('T010: isUnderlineActive returns false in plain text', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    setEditor(component, editor);

    expect(component.isUnderlineActive()).toBe(false);
  });

  it('T010: isUnderlineActive returns false when editor is null', () => {
    const component = new ToolbarComponent();

    expect(component.isUnderlineActive()).toBe(false);
  });

  // ============ Additional State Query Tests ============

  it('getCurrentHeadingLevel returns correct level when in heading', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    editor.headingLevel = 2;
    setEditor(component, editor);

    expect(component.getCurrentHeadingLevel()).toBe(2);
  });

  it('getCurrentHeadingLevel returns null when not in heading', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    setEditor(component, editor);

    expect(component.getCurrentHeadingLevel()).toBe(null);
  });

  it('getCurrentHeadingLevel returns null when editor is null', () => {
    const component = new ToolbarComponent();

    expect(component.getCurrentHeadingLevel()).toBe(null);
  });

  it('can detect multiple simultaneous formats', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    editor.setActive('bold');
    editor.setActive('italic');
    editor.setActive('underline');
    setEditor(component, editor);

    expect(component.isBoldActive()).toBe(true);
    expect(component.isItalicActive()).toBe(true);
    expect(component.isUnderlineActive()).toBe(true);
  });

  // ============ Additional Coverage for Better Testing ============

  it('toggles list buttons and emits command', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    setEditor(component, editor);

    const emitSpy = vi.spyOn(component.commandExecuted, 'emit');

    component.toggleBulletList();
    expect(editor.chainStub.toggleBulletList).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalledWith('bulletList');

    emitSpy.mockClear();
    component.toggleOrderedList();
    expect(editor.chainStub.toggleOrderedList).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalledWith('orderedList');
  });

  it('toggles list state correctly', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    setEditor(component, editor);

    editor.setActive('bulletList');
    expect(component.isBulletListActive()).toBe(true);
    expect(component.isOrderedListActive()).toBe(false);

    editor.activeFormats.delete('bulletList');
    editor.setActive('orderedList');
    expect(component.isBulletListActive()).toBe(false);
    expect(component.isOrderedListActive()).toBe(true);
  });

  it('gets editor ready state', () => {
    const component = new ToolbarComponent();
    expect(component.isEditorReady()).toBe(false);

    const editor = new EditorStub();
    setEditor(component, editor);
    expect(component.isEditorReady()).toBe(true);
  });

  it('toggles underline and emits command', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    setEditor(component, editor);

    const emitSpy = vi.spyOn(component.commandExecuted, 'emit');

    component.toggleUnderline();

    expect(editor.chainStub.toggleUnderline).toHaveBeenCalled();
    expect(editor.chainStub.run).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalledWith('underline');
  });

  it('clears formatting', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    setEditor(component, editor);

    const emitSpy = vi.spyOn(component.commandExecuted, 'emit');

    component.clearFormatting();

    expect(editor.chainStub.clearNodes).toHaveBeenCalled();
    expect(editor.chainStub.unsetAllMarks).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalledWith('clearFormatting');
  });

  it('sets and clears heading', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    setEditor(component, editor);

    const emitSpy = vi.spyOn(component.commandExecuted, 'emit');

    component.setHeading(1);
    expect(editor.chainStub.setHeading).toHaveBeenCalledWith({ level: 1 });
    expect(emitSpy).toHaveBeenCalledWith('heading:1');

    emitSpy.mockClear();
    editor.chainStub.setHeading.mockClear();

    component.setHeading(2);
    expect(editor.chainStub.setHeading).toHaveBeenCalledWith({ level: 2 });
    expect(emitSpy).toHaveBeenCalledWith('heading:2');
  });

  it('toggles bullet list with keyboard', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    setEditor(component, editor);

    const emitSpy = vi.spyOn(component.commandExecuted, 'emit');

    component.toggleBulletList();
    expect(editor.chainStub.toggleBulletList).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalledWith('bulletList');
  });

  it('handles undo/redo commands', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    setEditor(component, editor);

    const emitSpy = vi.spyOn(component.commandExecuted, 'emit');

    component.undo();
    expect(editor.chainStub.undo).toHaveBeenCalled();
    expect(emitSpy).toHaveBeenCalledWith('undo');

    // Redo is not available in the stub by default (returns false from can().redo())
    // So the redo command should not be executed
    emitSpy.mockClear();
    editor.chainStub.redo.mockClear();

    // Try redo when it's disabled - should not emit or call redo
    component.redo();
    expect(emitSpy).not.toHaveBeenCalled();

    // Undo should remain available
    expect(component.canUndo()).toBe(true);
    expect(component.canRedo()).toBe(false);
  });

  it('respects editable state for commands', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    editor.isEditable = false;
    setEditor(component, editor);

    const emitSpy = vi.spyOn(component.commandExecuted, 'emit');

    component.toggleBold();
    expect(emitSpy).not.toHaveBeenCalled();

    component.setColor('#ff0000');
    expect(emitSpy).not.toHaveBeenCalled();

    component.setFontSize('20px');
    expect(emitSpy).not.toHaveBeenCalled();

    component.setHeading(1);
    expect(emitSpy).not.toHaveBeenCalled();

    component.toggleBulletList();
    expect(emitSpy).not.toHaveBeenCalled();
  });

  it('sets color and emits command', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    setEditor(component, editor);

    const emitSpy = vi.spyOn(component.commandExecuted, 'emit');

    component.setColor('#ff0000');
    expect(editor.chainStub.setColor).toHaveBeenCalledWith('#ff0000');
    expect(emitSpy).toHaveBeenCalledWith('color:#ff0000');
  });

  // ============ T024: Font Size Query Tests ============

  it('T024: getCurrentFontSize returns correct size when set', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    // EditorStub returns { color: '#123456', fontSize: '20px' } from getAttributes
    setEditor(component, editor);

    expect(component.getCurrentFontSize()).toBe('20px');
  });

  it('T024: getCurrentFontSize returns null when default size', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    // Override getAttributes to return no fontSize
    editor.getAttributes = () => ({ color: '#123456' });
    setEditor(component, editor);

    expect(component.getCurrentFontSize()).toBe(null);
  });

  it('T024: getCurrentFontSize returns null when editor is null', () => {
    const component = new ToolbarComponent();

    expect(component.getCurrentFontSize()).toBe(null);
  });

  // ============ T025: Color Query Tests (already tested but adding for completeness) ============

  it('T025: getCurrentColor returns correct color when set', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    setEditor(component, editor);

    expect(component.getCurrentColor()).toBe('#123456');
  });

  it('T025: getCurrentColor returns null when default color', () => {
    const component = new ToolbarComponent();
    const editor = new EditorStub();
    editor.getAttributes = () => ({ fontSize: '20px' });
    setEditor(component, editor);

    expect(component.getCurrentColor()).toBe(null);
  });

  it('T025: getCurrentColor returns null when editor is null', () => {
    const component = new ToolbarComponent();

    expect(component.getCurrentColor()).toBe(null);
  });
});
