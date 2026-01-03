import { Editor } from '@tiptap/core';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EditorStateService } from './editor-state.service';
import { createEmptyDocument } from '../models';

class EditorStub {
  private listeners: Record<string, Function> = {};
  commands = {
    setContent: vi.fn(),
    clearContent: vi.fn(),
    undo: vi.fn(),
    redo: vi.fn(),
  };
  view = {
    focus: vi.fn(),
    dom: { blur: vi.fn() },
  };
  constructor(
    private json: any = createEmptyDocument(),
    private undoRedo = { undo: true, redo: true },
  ) {}

  on(event: string, cb: Function) {
    this.listeners[event] = cb;
  }

  off(event: string) {
    delete this.listeners[event];
  }

  can() {
    return {
      undo: () => this.undoRedo.undo,
      redo: () => this.undoRedo.redo,
    } as any;
  }

  getJSON() {
    return this.json;
  }

  triggerUpdate() {
    this.listeners['update']?.({ editor: this as unknown as Editor });
  }

  triggerFocus() {
    this.listeners['focus']?.();
  }

  triggerBlur() {
    this.listeners['blur']?.();
  }
}

describe('EditorStateService', () => {
  let service: EditorStateService;

  beforeEach(() => {
    service = new EditorStateService();
  });

  it('attaches editor and tracks content/word/character counts', () => {
    const doc = {
      ...createEmptyDocument(),
      content: [{ type: 'text', text: 'hello world' }],
    };
    const editor = new EditorStub(doc, { undo: true, redo: false });

    service.attachEditor(editor as unknown as Editor);

    expect(service.getEditor()).toBeTruthy();
    expect(service.characterCount()).toBe(doc.content[0].text.length);
    expect(service.wordCount()).toBe(2);
    expect(service.canUndo()).toBe(true);
    expect(service.canRedo()).toBe(false);

    editor.triggerUpdate();
    expect(service.getCurrentContent().version).toBeGreaterThan(0);
  });

  it('updates focus signals on focus/blur events', () => {
    const editor = new EditorStub();
    service.attachEditor(editor as unknown as Editor);

    editor.triggerFocus();
    expect(service.isFocused()).toBe(true);

    editor.triggerBlur();
    expect(service.isFocused()).toBe(false);
  });

  it('clears editor on detach', () => {
    const editor = new EditorStub();
    service.attachEditor(editor as unknown as Editor);

    service.detachEditor();
    expect(service.getEditor()).toBeNull();
  });
});
