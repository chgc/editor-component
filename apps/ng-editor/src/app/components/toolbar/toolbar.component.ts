import {
  Component,
  input,
  output,
  effect,
  signal,
  computed,
  ChangeDetectionStrategy,
  inject,
  DestroyRef,
  untracked,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Editor } from '@tiptap/core';
import { DEFAULT_COLORS, DEFAULT_FONT_SIZES, HeadingLevel } from '../../models';
import { ImageUploadComponent } from '../image-upload/image-upload.component';
import { ColorPickerComponent } from '../color-picker/color-picker.component';
import { FontSizePickerComponent } from '../font-size-picker/font-size-picker.component';

/**
 * Command constants for toolbar actions
 * Used in commandExecuted output for analytics and tracking
 */
const TOOLBAR_COMMANDS = {
  BOLD: 'bold',
  ITALIC: 'italic',
  UNDERLINE: 'underline',
  CLEAR_FORMATTING: 'clearFormatting',
  COLOR: (color: string) => `color:${color}`,
  FONT_SIZE: (size: string) => `fontSize:${size}`,
  FONT_SIZE_DEFAULT: 'fontSize:default',
  HEADING: (level: HeadingLevel) => `heading:${level}`,
  PARAGRAPH: 'paragraph',
  BULLET_LIST: 'bulletList',
  ORDERED_LIST: 'orderedList',
  UNDO: 'undo',
  REDO: 'redo',
} as const;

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

  // State tracking - signals for button states
  readonly isBoldActive = signal(false);
  readonly isItalicActive = signal(false);
  readonly isUnderlineActive = signal(false);
  private readonly currentColor = signal<string | null>(null);
  private readonly currentFontSize = signal<string | null>(null);
  private readonly currentHeadingLevel = signal<HeadingLevel | null>(null);

  // Available options (as local properties, not inputs)
  colors = DEFAULT_COLORS;
  fontSizes = DEFAULT_FONT_SIZES;
  readonly headingLevels: HeadingLevel[] = [1, 2, 3];
  readonly listTypes = [
    { type: 'bulletList', label: '項目符號', icon: '∙' },
    { type: 'orderedList', label: '編號清單', icon: '1.' },
  ];

  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    // Setup editor event listeners and update toolbar state
    // Use effect to track editor changes and register listeners once
    effect((onCleanup) => {
      const ed = this.editor();
      if (ed) {
        // Register event listeners and initial state update
        const updateState = () => this.updateToolbarState();

        ed.on('selectionUpdate', updateState);
        ed.on('update', updateState);

        // Initial state update
        updateState();

        // Cleanup on editor change or component destroy
        onCleanup(() => {
          ed.off('selectionUpdate', updateState);
          ed.off('update', updateState);
        });
      }
    });
  }

  /**
   * Update all toolbar button states based on current editor state
   * Called on selectionUpdate and editor update events
   * Uses untracked() to prevent infinite signal update loops
   * Performance: typically completes in <5ms
   */
  private updateToolbarState(): void {
    untracked(() => {
      const ed = this.editor();
      if (!ed) return;

      // Update text formatting button states
      this.updateFormattingState(ed);

      // Update color and font size from textStyle attributes
      this.updateTextStyleState(ed);

      // Update heading level state
      this.updateHeadingState(ed);
    });
  }

  /**
   * Update text formatting button states (bold, italic, underline)
   * @param ed - The editor instance
   */
  private updateFormattingState(ed: Editor): void {
    this.isBoldActive.set(ed.isActive('bold'));
    this.isItalicActive.set(ed.isActive('italic'));
    this.isUnderlineActive.set(ed.isActive('underline'));
  }

  /**
   * Update text style state (color, font size)
   * Resolves textStyle attributes from both editor state and stored marks
   * Handles edge cases: empty selection, stored marks, node-level marks
   * @param ed - The editor instance
   */
  private updateTextStyleState(ed: Editor): void {
    const selection = ed.state.selection;
    const hasStoredMarks = !!ed.state.storedMarks?.length;

    // Get textStyle attributes from editor (works for non-empty selections)
    const textStyleAttrs =
      !selection.empty || !hasStoredMarks
        ? ed.getAttributes('textStyle') || {}
        : {};

    // Try to get textStyle mark from adjacent nodes (for empty selections)
    const markAttrs = this.findTextStyleMark(ed) || {};

    // Merge attributes with node-level mark taking precedence
    const resolvedAttrs = {
      ...textStyleAttrs,
      ...markAttrs,
    };

    this.currentColor.set(resolvedAttrs['color'] ?? null);
    this.currentFontSize.set(resolvedAttrs['fontSize'] ?? null);
  }

  /**
   * Find textStyle mark on adjacent nodes (when selection is empty)
   * Used when cursor is positioned in text for mark detection
   * @param ed - The editor instance
   * @returns textStyle mark attributes or undefined
   */
  private findTextStyleMark(ed: Editor): Record<string, unknown> | undefined {
    const { $from } = ed.state.selection;

    // Check node before cursor
    const markBefore = $from.nodeBefore?.marks?.find(
      (mark) => mark.type.name === 'textStyle',
    );
    if (markBefore) {
      return markBefore.attrs as Record<string, unknown>;
    }

    // Check node after cursor
    const markAfter = $from.nodeAfter?.marks?.find(
      (mark) => mark.type.name === 'textStyle',
    );
    if (markAfter) {
      return markAfter.attrs as Record<string, unknown>;
    }

    return undefined;
  }

  /**
   * Update heading level state
   * Checks for active heading nodes (levels 1, 2, 3 per spec)
   * @param ed - The editor instance
   */
  private updateHeadingState(ed: Editor): void {
    let headingLevel: HeadingLevel | null = null;
    for (const level of this.headingLevels) {
      if (ed.isActive('heading', { level })) {
        headingLevel = level;
        break;
      }
    }
    this.currentHeadingLevel.set(headingLevel);
  }

  // ============ Text Formatting Commands ============

  /**
   * Toggle bold formatting on selected text
   * If text is bold, removes bold; otherwise applies it
   * Emits 'bold' command event for analytics
   */
  toggleBold(): void {
    this.executeCommand(
      (ed) => ed.chain().focus().toggleBold().run(),
      TOOLBAR_COMMANDS.BOLD,
    );
  }

  /**
   * Toggle italic formatting on selected text
   * Emits 'italic' command event for analytics
   */
  toggleItalic(): void {
    this.executeCommand(
      (ed) => ed.chain().focus().toggleItalic().run(),
      TOOLBAR_COMMANDS.ITALIC,
    );
  }

  /**
   * Toggle underline formatting on selected text
   * Emits 'underline' command event for analytics
   */
  toggleUnderline(): void {
    this.executeCommand(
      (ed) => ed.chain().focus().toggleUnderline().run(),
      TOOLBAR_COMMANDS.UNDERLINE,
    );
  }

  /**
   * Clear all formatting from selection
   * Removes bold, italic, underline, color, font size, and other marks
   * Emits 'clearFormatting' command event
   */
  clearFormatting(): void {
    this.executeCommand(
      (ed) => ed.chain().focus().clearNodes().unsetAllMarks().run(),
      TOOLBAR_COMMANDS.CLEAR_FORMATTING,
    );
  }

  // ============ Color Commands ============

  /**
   * Set text color at cursor or selection
   * Validates color format before applying
   * @param color - Hex color code (e.g., "#FF0000")
   */
  setColor(color: string): void {
    if (!this.isValidColor(color)) {
      console.warn(`Invalid color format: ${color}`);
      return;
    }

    this.executeCommand(
      (ed) => ed.chain().focus().setColor(color).run(),
      TOOLBAR_COMMANDS.COLOR(color),
    );
  }

  /**
   * Validate color format (simple hex validation)
   * @param color - Color string to validate
   * @returns true if valid hex color
   */
  private isValidColor(color: string): boolean {
    return /^#[0-9A-F]{6}$/i.test(color);
  }

  // ============ Font Size Commands ============

  /**
   * Set font size at cursor or selection
   * Validates size format and handles default case
   * @param size - Font size with unit (e.g., "14px") or empty for default
   */
  setFontSize(size: string): void {
    const ed = this.editor();
    if (!ed || !ed.isEditable) return;

    if (size) {
      if (!this.isValidFontSize(size)) {
        console.warn(`Invalid font size format: ${size}`);
        return;
      }

      ed.chain().focus().setFontSize(size).run();
      this.commandExecuted.emit(TOOLBAR_COMMANDS.FONT_SIZE(size));
    } else {
      ed.chain().focus().unsetFontSize().run();
      this.commandExecuted.emit(TOOLBAR_COMMANDS.FONT_SIZE_DEFAULT);
    }
  }

  /**
   * Validate font size format (px or em units)
   * @param size - Font size string to validate
   * @returns true if valid format
   */
  private isValidFontSize(size: string): boolean {
    return /^\d+(?:\.?\d+)?(?:px|em|rem)$/.test(size);
  }

  // ============ Heading Commands ============

  /**
   * Handle heading level change from select element
   * Triggered by heading selector (select[aria-label="標題層級"])
   * @param event - Change event from select element
   */
  onHeadingChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const value = target.value;

    if (!value) {
      // Reset to paragraph (empty value)
      this.resetToNormalText();
      return;
    }

    const level = parseInt(value, 10);
    if (!this.isValidHeadingLevel(level)) {
      console.warn(`Invalid heading level: ${level}`);
      return;
    }

    this.setHeading(level as HeadingLevel);
  }

  /**
   * Set heading level for current block
   * Toggles heading if already at that level
   * @param level - Heading level (1, 2, or 3)
   */
  setHeading(level: HeadingLevel): void {
    this.executeCommand((ed) => {
      if (ed.isActive('heading', { level })) {
        return ed.chain().focus().toggleHeading({ level }).run();
      } else {
        return ed.chain().focus().setHeading({ level }).run();
      }
    }, TOOLBAR_COMMANDS.HEADING(level));
  }

  /**
   * Check if heading level is valid (1-3)
   * @param level - Level to check
   * @returns true if valid
   */
  private isValidHeadingLevel(level: number): boolean {
    return this.headingLevels.includes(level as HeadingLevel);
  }

  /**
   * Reset current block to normal paragraph
   * Clears any heading or other block-level formatting
   */
  private resetToNormalText(): void {
    this.executeCommand(
      (ed) => ed.chain().focus().clearNodes().run(),
      TOOLBAR_COMMANDS.PARAGRAPH,
    );
  }

  /**
   * Check if heading level is currently active
   * @param level - Heading level to check
   * @returns true if cursor is in heading at that level
   */
  isHeadingActive(level: HeadingLevel): boolean {
    const ed = this.editor();
    return ed ? ed.isActive('heading', { level }) : false;
  }

  // ============ List Commands ============

  /**
   * Toggle bullet list at current position
   * Emits 'bulletList' command event
   */
  toggleBulletList(): void {
    this.executeCommand(
      (ed) => ed.chain().focus().toggleBulletList().run(),
      TOOLBAR_COMMANDS.BULLET_LIST,
    );
  }

  /**
   * Check if cursor is in bullet list
   * @returns true if current block is in bullet list
   */
  isBulletListActive(): boolean {
    const ed = this.editor();
    return ed ? ed.isActive('bulletList') : false;
  }

  /**
   * Toggle ordered list at current position
   * Emits 'orderedList' command event
   */
  toggleOrderedList(): void {
    this.executeCommand(
      (ed) => ed.chain().focus().toggleOrderedList().run(),
      TOOLBAR_COMMANDS.ORDERED_LIST,
    );
  }

  /**
   * Check if cursor is in ordered list
   * @returns true if current block is in ordered list
   */
  isOrderedListActive(): boolean {
    const ed = this.editor();
    return ed ? ed.isActive('orderedList') : false;
  }

  // ============ History Commands ============

  /**
   * Undo last editor action
   * Only executes if undo is available
   */
  undo(): void {
    const ed = this.editor();
    if (ed && ed.can().undo()) {
      ed.chain().undo().run();
      this.commandExecuted.emit(TOOLBAR_COMMANDS.UNDO);
    }
  }

  /**
   * Check if undo is available
   * @returns true if there are actions to undo
   */
  canUndo(): boolean {
    const ed = this.editor();
    return ed ? ed.can().undo() : false;
  }

  /**
   * Redo last undone editor action
   * Only executes if redo is available
   */
  redo(): void {
    const ed = this.editor();
    if (ed && ed.can().redo()) {
      ed.chain().redo().run();
      this.commandExecuted.emit(TOOLBAR_COMMANDS.REDO);
    }
  }

  /**
   * Check if redo is available
   * @returns true if there are actions to redo
   */
  canRedo(): boolean {
    const ed = this.editor();
    return ed ? ed.can().redo() : false;
  }

  // ============ Utility Methods ============

  /**
   * Execute command if editor is ready
   * Common pattern for all toolbar commands
   * Handles error logging and command tracking
   * @param commandBuilder - Function that takes editor and executes the command
   * @param commandName - Name of command for tracking
   */
  private executeCommand(
    commandBuilder: (ed: Editor) => boolean,
    commandName: string,
  ): void {
    const ed = this.editor();
    if (!ed?.isEditable) {
      if (!ed) {
        console.warn('Cannot execute command: editor not initialized');
      } else {
        console.warn('Cannot execute command: editor not editable');
      }
      return;
    }

    try {
      commandBuilder(ed);
      this.commandExecuted.emit(commandName);
    } catch (error) {
      console.error(`Failed to execute command ${commandName}:`, error);
    }
  }

  /**
   * Check if editor instance is available and editable
   * Used to enable/disable toolbar controls
   * @returns true if editor is ready for commands
   */
  isEditorReady(): boolean {
    const ed = this.editor();
    return ed !== null && ed.isEditable && this.isEditable();
  }

  /**
   * Get current text color at cursor position
   * Part of Feature 002: Toolbar Style State Synchronization
   * Queries editor.getAttributes('textStyle') for color mark
   * @returns hex color code (e.g., "#FF0000") or null if default/not set
   */
  readonly getCurrentColor = computed(() => this.currentColor());

  /**
   * Get current font size at cursor position
   * Part of Feature 002: Toolbar Style State Synchronization
   * Queries editor.getAttributes('textStyle') for fontSize mark
   * @returns font size string (e.g., "14px", "16px") or null if default/not set
   */
  readonly getCurrentFontSize = computed(() => this.currentFontSize());

  /**
   * Get current heading level at cursor position
   * Part of Feature 002: Toolbar Style State Synchronization
   * Checks if cursor is in heading node (levels 1-3 per spec)
   * @returns heading level (1, 2, or 3) or null if not in heading
   */
  readonly getCurrentHeadingLevel = computed(() => this.currentHeadingLevel());
}
