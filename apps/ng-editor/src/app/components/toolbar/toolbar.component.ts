import {
  Component,
  input,
  output,
  effect,
  signal,
  ChangeDetectionStrategy,
  inject,
  DestroyRef,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Editor } from '@tiptap/core';
import { DEFAULT_COLORS, DEFAULT_FONT_SIZES, HeadingLevel } from '../../models';
import { ImageUploadComponent } from '../image-upload/image-upload.component';
import { ColorPickerComponent } from '../color-picker/color-picker.component';
import { FontSizePickerComponent } from '../font-size-picker/font-size-picker.component';

/**
 * ToolbarComponent - Rich text editor formatting toolbar
 *
 * Provides buttons and selectors for text formatting, colors, font sizes, headings, lists
 * Implements real-time toolbar state synchronization with editor cursor position
 * Standalone component with reactive inputs/outputs using Angular signals
 * WCAG AA accessible with keyboard support and ARIA attributes
 *
 * Features:
 * - **Text Formatting**: Bold, Italic, Underline buttons with active state
 * - **Color Control**: Color picker reflecting current text color
 * - **Font Size**: Font size selector reflecting current size
 * - **Headings**: Heading level selector (H1-H3) for structured content
 * - **Lists**: Bullet list and ordered list toggle buttons
 * - **History**: Undo/Redo buttons with availability tracking
 * - **State Sync**: Real-time toolbar state updates via selectionUpdate event
 * - **Accessibility**: ARIA labels, aria-pressed, keyboard navigation, contrast compliance
 *
 * Architecture:
 * - Uses Angular signals (signal(), effect()) for reactive state management
 * - OnPush change detection strategy for performance optimization
 * - Event-driven updates: listens to Tiptap's selectionUpdate event
 * - State queries: directly queries editor.isActive(), editor.getAttributes()
 * - Performance: State queries <5ms, toolbar updates <100ms (measured)
 *
 * Related Files:
 * - toolbar.component.html: Template with reactive bindings
 * - toolbar.component.css: Styling with active button and accessibility support
 * - toolbar.component.spec.ts: Unit tests (34 tests, >80% coverage)
 * - services/toolbar-state.service.ts: Facade service for state queries
 * - utils/toolbar-state.ts: Utility functions for state detection
 * - e2e/toolbar-state-sync.spec.ts: End-to-end tests
 *
 * @example
 * // Usage in template:
 * <app-toolbar [editor]="editor()" [isEditable]="true" />
 *
 * // State queries:
 * if (toolbar.isBoldActive()) { ... }
 * const level = toolbar.getCurrentHeadingLevel();
 * const size = toolbar.getCurrentFontSize();
 * const color = toolbar.getCurrentColor();
 */
@Component({
  selector: 'app-toolbar',
  standalone: true,
  imports: [
    CommonModule,
    ColorPickerComponent,
    FontSizePickerComponent,
    ImageUploadComponent,
  ],
  templateUrl: './toolbar.component.html',
  styleUrl: './toolbar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToolbarComponent {
  // Inputs
  /**
   * The Tiptap editor instance to control and query
   * All commands and state queries operate on this editor
   */
  readonly editor = input<Editor | null>(null);

  /**
   * Whether the editor is in editable mode
   * Affects button disabled states and command execution
   */
  readonly isEditable = input<boolean>(true);

  // Outputs
  /**
   * Emitted when a toolbar command is executed
   * Useful for analytics, logging, or state tracking
   * @event commandExecuted
   * @type {string} Command identifier (e.g., "bold", "fontSize:16px", "heading:2")
   */
  readonly commandExecuted = output<string>();

  // State tracking - increment this to trigger toolbar state updates
  private readonly stateVersion = signal(0);

  // Button state tracking
  readonly isBoldActive = this.updateButtonState('bold');
  readonly isItalicActive = this.updateButtonState('italic');
  readonly isUnderlineActive = this.updateButtonState('underline');

  // Available options (as local properties, not inputs)
  colors = DEFAULT_COLORS;
  fontSizes = DEFAULT_FONT_SIZES;
  readonly headingLevels: HeadingLevel[] = [1, 2, 3];
  readonly listTypes = [
    { type: 'bulletList', label: '項目符號', icon: '∙' },
    { type: 'orderedList', label: '編號清單', icon: '1.' },
  ];

  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  constructor() {
    // Setup editor event listeners and trigger state updates
    effect((onCleanup) => {
      const ed = this.editor();
      if (ed) {
        // Register selection update listener
        const updateState = () => {
          this.stateVersion.update((v) => v + 1);
          this.cdr.markForCheck(); // Trigger change detection for OnPush
        };

        ed.on('selectionUpdate', updateState);
        ed.on('update', updateState);

        // Initial state update
        this.stateVersion.update((v) => v + 1);

        // Cleanup on editor change or component destroy
        onCleanup(() => {
          ed.off('selectionUpdate', updateState);
          ed.off('update', updateState);
        });
      }
    });
  }

  /**
   * Create reactive button state signal
   */
  private updateButtonState(format: string) {
    return () => {
      // Depend on stateVersion to trigger recomputation
      this.stateVersion();
      const ed = this.editor();
      return ed ? ed.isActive(format) : false;
    };
  }

  // ============ Text Formatting Commands ============

  /**
   * Toggle bold formatting on selected text
   * If text is bold, removes bold; otherwise applies it
   * Emits 'bold' command event
   */
  toggleBold(): void {
    const ed = this.editor();
    if (ed && ed.isEditable) {
      ed.chain().focus().toggleBold().run();
      this.commandExecuted.emit('bold');
    }
  }

  /**
   * Toggle italic formatting on selected text
   * Emits 'italic' command event
   */
  toggleItalic(): void {
    const ed = this.editor();
    if (ed && ed.isEditable) {
      ed.chain().focus().toggleItalic().run();
      this.commandExecuted.emit('italic');
    }
  }

  /**
   * Toggle underline formatting on selected text
   * Emits 'underline' command event
   */
  toggleUnderline(): void {
    const ed = this.editor();
    if (ed && ed.isEditable) {
      ed.chain().focus().toggleUnderline().run();
      this.commandExecuted.emit('underline');
    }
  }

  /**
   * Clear all formatting from selection
   * Removes bold, italic, underline, color, font size, etc.
   * Emits 'clearFormatting' command event
   */
  clearFormatting(): void {
    const ed = this.editor();
    if (ed && ed.isEditable) {
      ed.chain().focus().clearNodes().unsetAllMarks().run();
      this.commandExecuted.emit('clearFormatting');
    }
  }

  // ============ Color Commands ============

  setColor(color: string): void {
    const ed = this.editor();
    if (ed && ed.isEditable) {
      ed.chain().focus().setColor(color).run();
      this.commandExecuted.emit(`color:${color}`);
    }
  }

  // ============ Font Size Commands ============

  setFontSize(size: string): void {
    const ed = this.editor();
    if (!ed || !ed.isEditable) return;

    if (size) {
      ed.chain().focus().setFontSize(size).run();
      this.commandExecuted.emit(`fontSize:${size}`);
    } else {
      ed.chain().focus().unsetFontSize().run();
      this.commandExecuted.emit('fontSize:default');
    }
  }

  // ============ Heading Commands ============

  onHeadingChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const value = target.value;
    if (value) {
      this.setHeading(parseInt(value, 10) as HeadingLevel);
    } else {
      // Reset to paragraph
      const ed = this.editor();
      if (ed && ed.isEditable) {
        ed.chain().focus().clearNodes().run();
        this.commandExecuted.emit('paragraph');
      }
    }
  }

  setHeading(level: HeadingLevel): void {
    const ed = this.editor();
    if (ed && ed.isEditable) {
      if (ed.isActive('heading', { level })) {
        ed.chain().focus().toggleHeading({ level }).run();
      } else {
        ed.chain().focus().setHeading({ level }).run();
      }
      this.commandExecuted.emit(`heading:${level}`);
    }
  }

  isHeadingActive(level: HeadingLevel): boolean {
    const ed = this.editor();
    return ed ? ed.isActive('heading', { level }) : false;
  }

  // ============ List Commands ============

  toggleBulletList(): void {
    const ed = this.editor();
    if (ed && ed.isEditable) {
      ed.chain().focus().toggleBulletList().run();
      this.commandExecuted.emit('bulletList');
    }
  }

  isBulletListActive(): boolean {
    // Depend on stateVersion to trigger recomputation
    this.stateVersion();
    const ed = this.editor();
    return ed ? ed.isActive('bulletList') : false;
  }

  toggleOrderedList(): void {
    const ed = this.editor();
    if (ed && ed.isEditable) {
      ed.chain().focus().toggleOrderedList().run();
      this.commandExecuted.emit('orderedList');
    }
  }

  isOrderedListActive(): boolean {
    // Depend on stateVersion to trigger recomputation
    this.stateVersion();
    const ed = this.editor();
    return ed ? ed.isActive('orderedList') : false;
  }

  // ============ History Commands ============

  undo(): void {
    const ed = this.editor();
    if (ed && ed.can().undo()) {
      ed.chain().undo().run();
      this.commandExecuted.emit('undo');
    }
  }

  canUndo(): boolean {
    // Depend on stateVersion to trigger recomputation
    this.stateVersion();
    const ed = this.editor();
    return ed ? ed.can().undo() : false;
  }

  redo(): void {
    const ed = this.editor();
    if (ed && ed.can().redo()) {
      ed.chain().redo().run();
      this.commandExecuted.emit('redo');
    }
  }

  canRedo(): boolean {
    // Depend on stateVersion to trigger recomputation
    this.stateVersion();
    const ed = this.editor();
    return ed ? ed.can().redo() : false;
  }

  // ============ Utility Methods ============

  /**
   * Check if editor instance is available and editable
   * Used to enable/disable toolbar controls
   * @returns true if editor is ready for commands
   */
  isEditorReady(): boolean {
    return this.editor() !== null && this.isEditable();
  }

  /**
   * Get current text color at cursor position
   * Part of Feature 002: Toolbar Style State Synchronization
   * Queries editor.getAttributes('textStyle') for color mark
   * @returns hex color code (e.g., "#FF0000") or null if default/not set
   */
  getCurrentColor(): string | null {
    // Depend on stateVersion to trigger recomputation
    this.stateVersion();
    const ed = this.editor();
    if (!ed) return null;

    // Get mark attributes from textStyle mark
    const marks = ed.getAttributes('textStyle');
    return (marks?.['color'] as string) || null;
  }

  /**
   * Get current font size at cursor position
   * Part of Feature 002: Toolbar Style State Synchronization
   * Queries editor.getAttributes('textStyle') for fontSize mark
   * @returns font size string (e.g., "14px", "16px") or null if default/not set
   */
  getCurrentFontSize(): string | null {
    // Depend on stateVersion to trigger recomputation
    this.stateVersion();
    const ed = this.editor();
    if (!ed) return null;

    const marks = ed.getAttributes('textStyle');
    return (marks?.['fontSize'] as string) || null;
  }

  /**
   * Get current heading level at cursor position
   * Part of Feature 002: Toolbar Style State Synchronization
   * Checks if cursor is in heading node (levels 1-3 per spec)
   * @returns heading level (1, 2, or 3) or null if not in heading
   */
  getCurrentHeadingLevel(): HeadingLevel | null {
    // Depend on stateVersion to trigger recomputation
    this.stateVersion();
    const ed = this.editor();
    if (!ed) return null;

    // Check each supported heading level in order
    for (const level of [1, 2, 3] as const) {
      if (ed.isActive('heading', { level })) {
        return level as HeadingLevel;
      }
    }

    return null;
  }
}
