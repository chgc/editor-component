import { describe, it, expect, vi } from 'vitest';

vi.mock('@angular/common', () => ({ CommonModule: class CommonModule {} }));

vi.mock('@angular/core', () => {
  const mockSignal = <T>(initial: T) => {
    let value = initial;
    const signal = () => value;
    (signal as unknown as { set: (v: T) => void }).set = (v: T) => {
      value = v;
    };
    return signal as { (): T; set: (v: T) => void };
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
});
