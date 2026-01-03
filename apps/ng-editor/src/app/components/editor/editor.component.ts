import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  input,
  output,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Editor } from '@tiptap/core';
import { EditorDocument, createEmptyDocument } from '../../models';
import { EditorStateService } from '../../services/editor-state.service';
import { StorageService } from '../../services/storage.service';
import { getEditorExtensions, getEditorProps } from '../../utils/editor-extensions';
import { getEditorAriaAttributes } from '../../utils/accessibility-helpers';

/**
 * EditorComponent - Rich text editor with formatting, images, and structured content
 * Standalone component with signals for reactive state management
 * WCAG AA accessible with keyboard navigation and ARIA labels
 *
 * Features:
 * - Text formatting (bold, italic, underline, color, fontSize, highlight)
 * - Image insertion with base64 encoding
 * - Structured content (headings, lists)
 * - Undo/redo support
 * - Auto-save to storage
 * - Keyboard shortcuts
 */
@Component({
  selector: 'app-editor',
  standalone: true,
  templateUrl: './editor.component.html',
  styleUrl: './editor.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditorComponent implements OnInit, OnDestroy {
  @ViewChild('editorElement', { static: false }) editorElement!: ElementRef<HTMLDivElement>;

  // Inputs
  readonly initialContent = input<EditorDocument | null>(null);
  readonly editable = input<boolean>(true);
  readonly placeholder = input<string>('開始輸入...');
  readonly autofocus = input<boolean>(true);
  readonly maxCharacters = input<number | null>(null);
  readonly documentId = input<string | null>(null);

  // Outputs
  readonly contentChange = output<EditorDocument>();
  readonly editorFocus = output<void>();
  readonly editorBlur = output<void>();
  readonly characterCountChange = output<number>();

  // Internal signals
  private editor: Editor | null = null;
  readonly isInitialized = signal<boolean>(false);
  readonly isSaving = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly characterCount = signal<number>(0);

  constructor(
    private editorStateService: EditorStateService,
    private storageService: StorageService
  ) {}

  ngOnInit(): void {
    this.initializeEditor();
  }

  ngOnDestroy(): void {
    this.destroyEditor();
  }

  /**
   * Initialize Tiptap editor instance
   */
  private initializeEditor(): void {
    if (!this.editorElement) {
      console.warn('Editor element not available');
      return;
    }

    try {
      // Determine initial content
      let initialContent = this.initialContent();

      if (!initialContent && this.documentId()) {
        // Try to load from storage
        this.loadDocumentFromStorage(this.documentId()!);
        return;
      }

      initialContent = initialContent || createEmptyDocument();

      // Create editor instance
      this.editor = new Editor({
        element: this.editorElement.nativeElement,
        extensions: getEditorExtensions(),
        content: initialContent,
        autofocus: this.autofocus() ? 'start' : false,
        editable: this.editable(),
        editorProps: {
          ...getEditorProps(),
          attributes: {
            ...getEditorProps().attributes,
            ...getEditorAriaAttributes(this.editable()),
          },
        },
        onUpdate: ({ editor }) => {
          this.onEditorUpdate(editor);
        },
        onFocus: () => {
          this.editorFocus.emit();
        },
        onBlur: () => {
          this.editorBlur.emit();
        },
      });

      // Attach to state service
      this.editorStateService.attachEditor(this.editor);

      // Update initial character count
      this.updateCharacterCount();

      this.isInitialized.set(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to initialize editor';
      this.error.set(message);
      console.error('Editor initialization error:', error);
    }
  }

  /**
   * Destroy editor instance
   */
  private destroyEditor(): void {
    if (this.editor) {
      this.editorStateService.detachEditor();
      this.editor.destroy();
      this.editor = null;
    }
  }

  /**
   * Handle editor content update
   */
  private onEditorUpdate(editor: Editor): void {
    const content = editor.getJSON() as EditorDocument;

    // Update character count
    this.updateCharacterCount();

    // Emit content change
    this.contentChange.emit(content);

    // Auto-save if document ID provided
    if (this.documentId()) {
      this.autoSave(content);
    }
  }

  /**
   * Update character count signal
   */
  private updateCharacterCount(): void {
    if (!this.editor) return;

    const count = this.editor.storage.characterCount?.words?.() || 0;
    this.characterCount.set(count);
    this.characterCountChange.emit(count);
  }

  /**
   * Auto-save document to storage
   */
  private autoSave(content: EditorDocument): void {
    // Debounce with simple flag (production: use RxJS debounceTime)
    if (this.isSaving()) return;

    this.isSaving.set(true);

    const docId = this.documentId();
    if (docId) {
      const doc: EditorDocument = {
        ...content,
        id: docId,
        metadata: {
          ...content.metadata,
          updatedAt: new Date(),
        },
      };

      this.storageService
        .saveDocument(doc)
        .then(() => {
          this.isSaving.set(false);
        })
        .catch((error) => {
          this.error.set(`Auto-save failed: ${error.message}`);
          this.isSaving.set(false);
        });
    }
  }

  /**
   * Load document from storage
   */
  private loadDocumentFromStorage(id: string): void {
    this.storageService
      .loadDocument(id)
      .then((doc) => {
        if (doc) {
          this.initialContent.set(doc);
          this.initializeEditor();
        } else {
          console.warn(`Document ${id} not found in storage`);
          this.initializeEditor(); // Initialize with empty
        }
      })
      .catch((error) => {
        this.error.set(`Failed to load document: ${error.message}`);
        this.initializeEditor(); // Initialize with empty on error
      });
  }

  /**
   * Public method: Get current content
   */
  getContent(): EditorDocument | null {
    if (!this.editor) return null;
    return this.editor.getJSON() as EditorDocument;
  }

  /**
   * Public method: Get current content as HTML
   */
  getHTML(): string {
    if (!this.editor) return '';
    return this.editor.getHTML();
  }

  /**
   * Public method: Set editor content
   */
  setContent(content: EditorDocument | any, emitUpdate: boolean = true): void {
    if (!this.editor) return;

    this.editor.commands.setContent(content);

    if (emitUpdate) {
      this.onEditorUpdate(this.editor);
    }
  }

  /**
   * Public method: Clear editor content
   */
  clearContent(): void {
    if (!this.editor) return;
    this.editor.commands.clearContent();
    this.updateCharacterCount();
  }

  /**
   * Public method: Focus editor
   */
  focus(position?: 'start' | 'end'): void {
    if (!this.editor) return;

    if (position === 'start') {
      this.editor.commands.focus('start');
    } else if (position === 'end') {
      this.editor.commands.focus('end');
    } else {
      this.editor.view.focus();
    }
  }

  /**
   * Public method: Blur editor
   */
  blur(): void {
    if (!this.editor) return;
    this.editor.view.dom.blur();
  }

  /**
   * Public method: Get character count
   */
  getCharacterCount(): number {
    return this.characterCount();
  }

  /**
   * Public method: Destroy editor
   */
  destroy(): void {
    this.destroyEditor();
  }

  /**
   * Check if editor is ready
   */
  isReady(): boolean {
    return this.isInitialized() && this.editor !== null;
  }

  /**
   * Get editor instance (for advanced usage)
   * Use with caution as it exposes internal implementation
   */
  getEditor(): Editor | null {
    return this.editor;
  }
}
