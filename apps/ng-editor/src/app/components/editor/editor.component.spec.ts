import { TestBed } from '@angular/core/testing';
import { ElementRef } from '@angular/core';
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing';
import { EditorStateService } from '../../services/editor-state.service';
import { StorageService } from '../../services/storage.service';
import { ImageHandlerService } from '../../services/image-handler.service';
import { describe, it, expect, beforeEach, vi, beforeAll } from 'vitest';
import { EditorComponent } from './editor.component';
import { createEmptyDocument } from '../../models';

// Mock Tiptap Editor to avoid DOM-heavy behavior in unit tests
vi.mock('@tiptap/core', () => {
  class EditorMock {
    options: any;
    currentDoc: any;
    listeners: Record<string, Function> = {};

    commands = {
      setContent: vi.fn((content: any) => {
        this.currentDoc = content;
      }),
      clearContent: vi.fn(() => {
        this.currentDoc = createEmptyDocument();
      }),
      focus: vi.fn(),
      toggleBold: vi.fn(),
      toggleItalic: vi.fn(),
      toggleUnderline: vi.fn(),
      undo: vi.fn(),
      redo: vi.fn(),
    };

    view = {
      dom: { blur: vi.fn() },
      focus: vi.fn(),
    };

    storage = {
      characterCount: {
        words: () => 0,
      },
    };

    constructor(opts: any) {
      this.options = opts;
      this.currentDoc = opts.content || createEmptyDocument();
      opts.onUpdate?.({ editor: this });
    }

    on = vi.fn((event: string, cb: Function) => {
      this.listeners[event] = cb;
    });

    off = vi.fn((event: string) => {
      delete this.listeners[event];
    });

    getJSON() {
      return this.currentDoc;
    }

    getHTML() {
      return '<p></p>';
    }

    destroy = vi.fn();

    chain() {
      return {
        focus: () => this.chain(),
        setImage: vi.fn(() => this.chain()),
        run: vi.fn(() => true),
      };
    }
  }

  const Extension = {
    create: (config: any) => ({ ...config }),
  };

  return { Editor: EditorMock, Extension };
});

describe('EditorComponent', () => {
  let component: any;

  beforeAll(() => {
    TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());

    TestBed.configureTestingModule({
      providers: [EditorStateService, StorageService, ImageHandlerService],
    });
  });

  beforeEach(() => {
    component = TestBed.runInInjectionContext(() => new EditorComponent());
    component.editorElement = new ElementRef({} as any);
  });

  it('initializes editor and sets initialized flag', () => {
    component.initializeEditor();

    expect(component.isInitialized()).toBe(true);
    component.ngOnDestroy();
  });

  it('serializes textStyle color attribute', () => {
    component.initializeEditor();

    const doc: any = {
      id: 'doc-color',
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'hello',
              marks: [
                {
                  type: 'textStyle',
                  attrs: { color: '#ff0000' },
                },
              ],
            },
          ],
        },
      ],
      metadata: {},
    };

    component.setContent(doc);
    const result = component.getContent();
    const mark = result?.content?.[0]?.content?.[0]?.marks?.[0];

    expect(mark?.attrs?.color).toBe('#ff0000');
  });

  it('serializes textStyle fontSize attribute', () => {
    component.initializeEditor();

    const doc: any = {
      id: 'doc-font',
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'hello',
              marks: [
                {
                  type: 'textStyle',
                  attrs: { fontSize: '24px' },
                },
              ],
            },
          ],
        },
      ],
      metadata: {},
    };

    component.setContent(doc);
    const result = component.getContent();
    const mark = result?.content?.[0]?.content?.[0]?.marks?.[0];

    expect(mark?.attrs?.fontSize).toBe('24px');
  });

  it('serializes textStyle backgroundColor attribute (highlight)', () => {
    component.initializeEditor();

    const doc: any = {
      id: 'doc-highlight',
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'hello',
              marks: [
                {
                  type: 'textStyle',
                  attrs: { backgroundColor: '#ffff00' },
                },
              ],
            },
          ],
        },
      ],
      metadata: {},
    };

    component.setContent(doc);
    const result = component.getContent();
    const mark = result?.content?.[0]?.content?.[0]?.marks?.[0];

    expect(mark?.attrs?.backgroundColor).toBe('#ffff00');
  });

  it('updates character/word counts when content changes (integration)', () => {
    component.initializeEditor();

    const text = 'Hello world';
    const doc: any = {
      id: 'doc-integration',
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text,
              marks: [
                {
                  type: 'textStyle',
                  attrs: {
                    color: '#123456',
                    fontSize: '18px',
                    backgroundColor: '#abcdef',
                  },
                },
              ],
            },
          ],
        },
      ],
      metadata: {},
    };

    component.setContent(doc);
    const result = component.getContent();

    expect(component.getCharacterCount()).toBe(text.length);
    expect(component.getWordCount()).toBe(2);
    expect(result?.content?.[0]?.content?.[0]?.text).toBe(text);
  });
});
