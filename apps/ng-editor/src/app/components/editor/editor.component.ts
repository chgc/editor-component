import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  input,
  inject,
  output,
  signal,
} from '@angular/core';
import { Editor } from '@tiptap/core';
import { EditorView } from '@tiptap/pm/view';
import { EditorDocument, createEmptyDocument } from '../../models';
import { EditorStateService } from '../../services/editor-state.service';
import { ImageHandlerService } from '../../services/image-handler.service';
import { StorageService } from '../../services/storage.service';
import { getEditorAriaAttributes } from '../../utils/accessibility-helpers';
import {
  getEditorExtensions,
  getEditorProps,
} from '../../utils/editor-extensions';
import { ToolbarComponent } from '../toolbar/toolbar.component';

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
  imports: [CommonModule, ToolbarComponent],
  templateUrl: './editor.component.html',
  styleUrl: './editor.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditorComponent implements AfterViewInit, OnDestroy {
  @ViewChild('editorElement', { static: false })
  editorElement!: ElementRef<HTMLDivElement>;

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
  private readonly editorSignal = signal<Editor | null>(null);
  readonly isInitialized = signal<boolean>(false);
  readonly isSaving = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly characterCount = signal<number>(0);
  readonly wordCount = signal<number>(0);
  readonly isDragging = signal<boolean>(false);

  private readonly editorStateService = inject(EditorStateService);
  private readonly storageService = inject(StorageService);
  private readonly imageHandlerService = inject(ImageHandlerService);

  ngAfterViewInit(): void {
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
      const documentId = this.documentId();
      if (!initialContent && documentId) {
        this.loadDocumentFromStorage(documentId);
        return;
      }

      initialContent = initialContent || createEmptyDocument();

      // Create editor instance
      const editor = new Editor({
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
          handleKeyDown: (view, event) => this.handleKeyDown(view, event),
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

      // Set both properties
      this.editor = editor;
      this.editorSignal.set(editor);

      // Attach to state service
      this.editorStateService.attachEditor(editor);

      // Register selectionUpdate event listener to trigger toolbar state refresh
      editor.on('selectionUpdate', () => {
        // Trigger change detection - toolbar will be notified via signals
      });

      // Update initial character and word count
      this.updateCharacterAndWordCount();

      this.isInitialized.set(true);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to initialize editor';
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
      this.editorSignal.set(null);
    }
  }

  /**
   * Handle editor content update
   */
  private onEditorUpdate(editor: Editor): void {
    const json = editor.getJSON() as any;
    const content: EditorDocument = {
      ...json,
      id: json?.id || createEmptyDocument().id,
      type: 'doc',
      version: json?.version || 1,
      metadata: {
        ...json?.metadata,
        characterCount: this.characterCount(),
        wordCount: this.wordCount(),
        updatedAt: new Date(),
      },
    };

    // Update character and word count
    this.updateCharacterAndWordCount();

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
          // Initialize with loaded document
          this.initializeEditorWithContent(doc);
        } else {
          // Document not found, initialize with empty document
          this.initializeEditorWithContent(createEmptyDocument());
        }
      })
      .catch((error) => {
        console.error(`Failed to load document: ${error.message}`);
        // Initialize with empty on error
        this.initializeEditorWithContent(createEmptyDocument());
      });
  }

  /**
   * Initialize editor with specific content
   */
  private initializeEditorWithContent(doc: EditorDocument): void {
    if (!this.editorElement) {
      console.warn('Editor element not available');
      return;
    }

    try {
      // Create editor instance with specific content
      const editor = new Editor({
        element: this.editorElement.nativeElement,
        extensions: getEditorExtensions(),
        content: doc,
        autofocus: this.autofocus() ? 'start' : false,
        editable: this.editable(),
        editorProps: {
          ...getEditorProps(),
          attributes: {
            ...getEditorProps().attributes,
            ...getEditorAriaAttributes(this.editable()),
          },
          handleKeyDown: (view, event) => this.handleKeyDown(view, event),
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

      // Set both properties
      this.editor = editor;
      this.editorSignal.set(editor);

      // Attach to state service
      this.editorStateService.attachEditor(editor);

      // Register selectionUpdate event listener to trigger toolbar state refresh
      editor.on('selectionUpdate', () => {
        // Trigger change detection - toolbar will be notified via signals
      });

      // Update initial character and word count
      this.updateCharacterAndWordCount();

      this.isInitialized.set(true);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to initialize editor';
      this.error.set(message);
      console.error('Editor initialization error:', error);
    }
  }

  /**
   * Public method: Get current content
   */
  getContent(): EditorDocument | null {
    if (!this.editor) return null;
    const json = this.editor.getJSON() as any;
    return {
      ...json,
      metadata: {
        ...json?.metadata,
        characterCount: this.characterCount(),
        wordCount: this.wordCount(),
      },
    };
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
  setContent(content: EditorDocument | any, emitUpdate = true): void {
    if (!this.editor) return;

    this.editor.commands.setContent(content);

    if (emitUpdate) {
      this.onEditorUpdate(this.editor);
    }
  }

  /**
   * Clear editor content
   */
  clearContent(): void {
    if (!this.editor) return;
    this.editor.commands.clearContent();
    this.updateCharacterAndWordCount();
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
   * Public method: Get word count
   */
  getWordCount(): number {
    return this.wordCount();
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
    return this.editorSignal();
  }

  /**
   * Handle toolbar command emission
   */
  onToolbarCommand(command: string): void {
    // Commands are handled by Tiptap chain directly in ToolbarComponent
    // This method can be used for analytics or additional processing
  }

  /**
   * Update character and word count
   */
  private updateCharacterAndWordCount(): void {
    if (!this.editor) return;

    // Character count (including spaces)
    const json = this.editor.getJSON() as any;
    const charCount = this.countCharacters(json);
    this.characterCount.set(charCount);

    // Word count
    const wordCount = this.countWords(json);
    this.wordCount.set(wordCount);

    this.characterCountChange.emit(charCount);
  }

  /**
   * Count characters in content
   */
  private countCharacters(node: any): number {
    if (!node) return 0;

    let count = 0;

    if (node.type === 'text' && node.text) {
      count += node.text.length;
    }

    if (node.content && Array.isArray(node.content)) {
      count += node.content.reduce(
        (sum: number, child: any) => sum + this.countCharacters(child),
        0,
      );
    }

    return count;
  }

  /**
   * Count words in content
   */
  private countWords(node: any): number {
    const text = this.extractText(node);
    if (!text) return 0;

    const words = text.trim().split(/\s+/);
    return words.filter((w: string) => w.length > 0).length;
  }

  /**
   * Extract plain text from content
   */
  private extractText(node: any): string {
    if (!node) return '';

    let text = '';

    if (node.type === 'text' && node.text) {
      text += node.text;
    }

    if (node.content && Array.isArray(node.content)) {
      text += node.content
        .map((child: any) => this.extractText(child))
        .join('');
    }

    return text;
  }

  /**
   * Handle keyboard shortcuts
   * Ctrl/Cmd+B: Bold
   * Ctrl/Cmd+I: Italic
   * Ctrl/Cmd+U: Underline
   * Ctrl/Cmd+Z: Undo
   * Ctrl/Cmd+Shift+Z: Redo
   */
  private handleKeyDown(view: EditorView, event: KeyboardEvent): boolean {
    if (!this.editor) return false;

    const isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform);
    const ctrlKey = isMac ? event.metaKey : event.ctrlKey;

    // Ctrl/Cmd+B - Bold
    if (ctrlKey && event.key === 'b') {
      event.preventDefault();
      return this.editor.commands.toggleBold();
    }

    // Ctrl/Cmd+I - Italic
    if (ctrlKey && event.key === 'i') {
      event.preventDefault();
      return this.editor.commands.toggleItalic();
    }

    // Ctrl/Cmd+U - Underline
    if (ctrlKey && event.key === 'u') {
      event.preventDefault();
      return this.editor.commands.toggleUnderline();
    }

    // Ctrl/Cmd+Z - Undo
    if (ctrlKey && event.key === 'z' && !event.shiftKey) {
      event.preventDefault();
      return this.editor.commands.undo();
    }

    // Ctrl/Cmd+Shift+Z - Redo
    if (ctrlKey && event.shiftKey && event.key === 'z') {
      event.preventDefault();
      return this.editor.commands.redo();
    }

    return false;
  }

  /**
   * Handle drag over event
   */
  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.dataTransfer!.dropEffect = 'copy';
    this.isDragging.set(true);
  }

  /**
   * Handle drag leave event
   */
  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
  }

  /**
   * Handle drop event for images
   */
  async onDrop(event: DragEvent): Promise<void> {
    event.preventDefault();
    this.isDragging.set(false);

    if (!this.editor || !event.dataTransfer) return;

    const files = event.dataTransfer.files;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Check if it's an image
      if (file.type.startsWith('image/')) {
        await this.insertImage(file);
      }
    }
  }

  /**
   * Handle paste event for images
   */
  async onPaste(event: ClipboardEvent): Promise<void> {
    const items = event.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        event.preventDefault();
        const file = items[i].getAsFile();
        if (file) {
          await this.insertImage(file);
        }
      }
    }
  }

  /**
   * Insert image from file
   */
  private async insertImage(file: File): Promise<void> {
    if (!this.editor) return;

    try {
      // Validate
      if (!this.imageHandlerService.validateFormat(file.type)) {
        this.error.set('不支援的圖片格式');
        return;
      }

      if (!this.imageHandlerService.validateSize(file.size)) {
        this.error.set('圖片大小超過 5MB');
        return;
      }

      // Process
      const imageData = await this.imageHandlerService.processImage(file);

      // Insert
      this.editor
        .chain()
        .focus()
        .setImage({ src: imageData.src, alt: imageData.alt || '拖放圖片' })
        .run();
    } catch (err) {
      const message = err instanceof Error ? err.message : '圖片上傳失敗';
      this.error.set(message);
    }
  }
}
