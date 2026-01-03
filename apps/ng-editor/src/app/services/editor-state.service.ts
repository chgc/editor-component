import { Injectable, signal, computed, Signal } from '@angular/core';
import { Editor } from '@tiptap/core';
import { EditorDocument, ContentNode, createEmptyDocument } from '../models';

/**
 * EditorStateService - Manages editor state using Angular signals
 * Provides reactive state management for content, selection, focus, and character count
 * Exposes history availability (undo/redo) that the toolbar uses for Feature 002 state sync
 * Uses signals for reactivity with change detection automatically triggered
 */
@Injectable({
  providedIn: 'root',
})
export class EditorStateService {
  // Internal signals
  private _content = signal<EditorDocument>(createEmptyDocument());
  private _editor = signal<Editor | null>(null);
  private _isFocused = signal<boolean>(false);
  private _isEditable = signal<boolean>(true);

  // Public read-only signals (computed from internal signals)
  readonly content: Signal<EditorDocument> = this._content.asReadonly();
  readonly isFocused: Signal<boolean> = this._isFocused.asReadonly();
  readonly isEditable: Signal<boolean> = this._isEditable.asReadonly();

  // Computed signals
  readonly characterCount: Signal<number> = computed(() => {
    return this.countCharacters(this.content().content);
  });

  readonly wordCount: Signal<number> = computed(() => {
    return this.countWords(this.content().content);
  });

  readonly canUndo: Signal<boolean> = computed(() => {
    const editor = this._editor();
    return editor ? editor.can().undo() : false;
  });

  readonly canRedo: Signal<boolean> = computed(() => {
    const editor = this._editor();
    return editor ? editor.can().redo() : false;
  });

  readonly hasContent: Signal<boolean> = computed(() => {
    return this.characterCount() > 0;
  });

  /**
   * Attach editor instance to service
   * Called from EditorComponent ngOnInit
   */
  attachEditor(editor: Editor): void {
    this._editor.set(editor);

    // Update state on editor changes
    editor.on('update', ({ editor: ed }) => {
      this.updateContent(ed.getJSON() as any as EditorDocument);
    });

    editor.on('focus', () => {
      this._isFocused.set(true);
    });

    editor.on('blur', () => {
      this._isFocused.set(false);
    });

    // Initial content sync
    this.updateContent(editor.getJSON() as any as EditorDocument);
  }

  /**
   * Detach editor instance
   * Called from EditorComponent ngOnDestroy
   */
  detachEditor(): void {
    const editor = this._editor();
    if (editor) {
      editor.off('update');
      editor.off('focus');
      editor.off('blur');
      this._editor.set(null);
    }
  }

  /**
   * Get current editor instance
   * Returns null if no editor attached
   */
  getEditor(): Editor | null {
    return this._editor();
  }

  /**
   * Update content and metadata
   */
  private updateContent(newContent: EditorDocument): void {
    const updated: EditorDocument = {
      ...newContent,
      version: (this._content().version || 0) + 1,
      metadata: {
        ...newContent.metadata,
        updatedAt: new Date(),
        characterCount: this.characterCount(),
        wordCount: this.wordCount(),
      },
    };
    this._content.set(updated);
  }

  /**
   * Get current content as EditorDocument
   */
  getCurrentContent(): EditorDocument {
    return this.content();
  }

  /**
   * Get current content as JSON
   */
  getCurrentContentJSON(): any {
    const editor = this._editor();
    return editor ? editor.getJSON() : null;
  }

  /**
   * Get current content as HTML
   */
  getCurrentContentHTML(): string {
    const editor = this._editor();
    return editor ? editor.getHTML() : '';
  }

  /**
   * Set editor content from EditorDocument
   */
  setContent(content: EditorDocument | any): void {
    const editor = this._editor();
    if (editor) {
      editor.commands.setContent(content);
    }
  }

  /**
   * Clear all content
   */
  clearContent(): void {
    const editor = this._editor();
    if (editor) {
      editor.commands.clearContent();
    }
  }

  /**
   * Get current selection info
   * Returns null if not accessible
   */
  getSelection(): { from: number; to: number } | null {
    const editor = this._editor();
    if (editor) {
      const { from, to } = editor.state.selection;
      return { from, to };
    }
    return null;
  }

  /**
   * Set focus to editor
   */
  focus(): void {
    const editor = this._editor();
    if (editor) {
      editor.view.focus();
    }
  }

  /**
   * Blur editor
   */
  blur(): void {
    const editor = this._editor();
    if (editor) {
      editor.view.dom.blur();
    }
  }

  /**
   * Undo last change
   */
  undo(): void {
    const editor = this._editor();
    if (editor && editor.can().undo()) {
      editor.commands.undo();
    }
  }

  /**
   * Redo last undone change
   */
  redo(): void {
    const editor = this._editor();
    if (editor && editor.can().redo()) {
      editor.commands.redo();
    }
  }

  /**
   * Count total characters in content
   */
  private countCharacters(nodes: ContentNode[]): number {
    if (!nodes) return 0;

    return nodes.reduce((count, node) => {
      if (node.type === 'text') {
        return count + (node.text?.length || 0);
      }
      if ('content' in node && Array.isArray(node.content)) {
        return count + this.countCharacters(node.content);
      }
      return count;
    }, 0);
  }

  /**
   * Count total words in content
   * Simple word count by splitting on whitespace
   */
  private countWords(nodes: ContentNode[]): number {
    if (!nodes) return 0;

    const text = this.extractText(nodes);
    if (!text) return 0;

    const words = text.trim().split(/\s+/);
    return words.filter((word) => word.length > 0).length;
  }

  /**
   * Extract plain text from content nodes
   */
  private extractText(nodes: ContentNode[]): string {
    if (!nodes) return '';

    return nodes
      .map((node) => {
        if (node.type === 'text') {
          return node.text || '';
        }
        if ('content' in node && Array.isArray(node.content)) {
          return this.extractText(node.content);
        }
        return '';
      })
      .join('');
  }
}
