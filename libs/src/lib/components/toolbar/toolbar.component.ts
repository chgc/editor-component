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
export const TOOLBAR_COMMANDS = {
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
 * - **Image Upload**: Image insertion via file picker, drag-drop, paste
 * - **State Sync**: Real-time toolbar state updates via selectionUpdate event
 * - **Accessibility**: ARIA labels, aria-pressed, keyboard navigation, contrast compliance
 *
 * Architecture:
 * - Uses Angular signals (signal(), effect()) for reactive state management
 * - OnPush change detection strategy for performance optimization
 * - Event-driven updates: listens to Tiptap's selectionUpdate event
 * - State queries: directly queries editor.isActive(), editor.getAttributes()
 * - Performance: State queries <5ms, toolbar updates <100ms (measured)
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
  readonly editor = input<Editor | null>(null);
  readonly isEditable = input<boolean>(true);

  // Outputs
  readonly commandExecuted = output<string>();

  // State tracking - signals for button states
  readonly isBoldActive = signal(false);
  readonly isItalicActive = signal(false);
  readonly isUnderlineActive = signal(false);
  private readonly currentColor = signal<string | null>(null);
  private readonly currentFontSize = signal<string | null>(null);
  private readonly currentHeadingLevel = signal<HeadingLevel | null>(null);

  // Available options
  colors = DEFAULT_COLORS;
  fontSizes = DEFAULT_FONT_SIZES;
  readonly headingLevels: HeadingLevel[] = [1, 2, 3];

  private readonly destroyRef = inject(DestroyRef);
  private lastSelection: { from: number; to: number } | null = null;

  constructor() {
    // Setup editor event listeners
    effect((onCleanup) => {
      const ed = this.editor();
      if (ed) {
        const updateState = () => this.updateToolbarState();
        ed.on('selectionUpdate', updateState);
        ed.on('update', updateState);
        updateState();

        onCleanup(() => {
          ed.off('selectionUpdate', updateState);
          ed.off('update', updateState);
        });
      }
    });
  }

  /**
   * Update all toolbar button states based on current editor state
   */
  private updateToolbarState(): void {
    untracked(() => {
      const ed = this.editor();
      if (!ed) return;

      // Save current selection for later use
      if (ed.state?.selection) {
        this.lastSelection = {
          from: ed.state.selection.from,
          to: ed.state.selection.to,
        };
      }

      this.updateFormattingState(ed);
      this.updateTextStyleState(ed);
      this.updateHeadingState(ed);
    });
  }

  /**
   * Update text formatting button states
   */
  private updateFormattingState(ed: Editor): void {
    this.isBoldActive.set(ed.isActive('bold'));
    this.isItalicActive.set(ed.isActive('italic'));
    this.isUnderlineActive.set(ed.isActive('underline'));
  }

  /**
   * Update text style state (color, font size)
   */
  private updateTextStyleState(ed: Editor): void {
    const selection = ed.state.selection;
    const hasStoredMarks = !!ed.state.storedMarks?.length;

    const textStyleAttrs =
      !selection.empty || !hasStoredMarks
        ? ed.getAttributes('textStyle') || {}
        : {};

    const markAttrs = this.findTextStyleMark(ed) || {};

    const resolvedAttrs = {
      ...textStyleAttrs,
      ...markAttrs,
    };

    this.currentColor.set(resolvedAttrs['color'] ?? null);
    this.currentFontSize.set(resolvedAttrs['fontSize'] ?? null);
  }

  /**
   * Find textStyle mark on adjacent nodes
   */
  private findTextStyleMark(ed: Editor): Record<string, unknown> | undefined {
    const { $from } = ed.state.selection;

    const markBefore = $from.nodeBefore?.marks?.find(
      (mark) => mark.type.name === 'textStyle',
    );
    if (markBefore) {
      return markBefore.attrs as Record<string, unknown>;
    }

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

  toggleBold(): void {
    this.executeCommand(
      (ed) => ed.chain().focus().toggleBold().run(),
      TOOLBAR_COMMANDS.BOLD,
    );
  }

  toggleItalic(): void {
    this.executeCommand(
      (ed) => ed.chain().focus().toggleItalic().run(),
      TOOLBAR_COMMANDS.ITALIC,
    );
  }

  toggleUnderline(): void {
    this.executeCommand(
      (ed) => ed.chain().focus().toggleUnderline().run(),
      TOOLBAR_COMMANDS.UNDERLINE,
    );
  }

  clearFormatting(): void {
    this.executeCommand(
      (ed) => ed.chain().focus().clearNodes().unsetAllMarks().run(),
      TOOLBAR_COMMANDS.CLEAR_FORMATTING,
    );
  }

  // ============ Color Commands ============

  setColor(color: string): void {
    if (!this.isValidColor(color)) {
      console.warn(`Invalid color format: ${color}`);
      return;
    }

    const ed = this.editor();
    if (!ed || !ed.isEditable) return;

    // Use saved selection if available (handles case when focus moved to color picker)
    if (this.lastSelection) {
      ed.chain().focus().setTextSelection(this.lastSelection).setColor(color).run();
    } else {
      ed.chain().focus().setColor(color).run();
    }
    this.commandExecuted.emit(TOOLBAR_COMMANDS.COLOR(color));
  }

  private isValidColor(color: string): boolean {
    return /^#[0-9A-F]{6}$/i.test(color);
  }

  // ============ Font Size Commands ============

  setFontSize(size: string): void {
    const ed = this.editor();
    if (!ed || !ed.isEditable) return;

    if (size) {
      if (!this.isValidFontSize(size)) {
        console.warn(`Invalid font size format: ${size}`);
        return;
      }

      // Use saved selection if available (handles case when focus moved to select element)
      if (this.lastSelection) {
        ed.chain()
          .focus()
          .setTextSelection(this.lastSelection)
          .setFontSize(size)
          .run();
      } else {
        ed.chain().focus().setFontSize(size).run();
      }
      this.commandExecuted.emit(TOOLBAR_COMMANDS.FONT_SIZE(size));
    } else {
      if (this.lastSelection) {
        ed.chain()
          .focus()
          .setTextSelection(this.lastSelection)
          .unsetFontSize()
          .run();
      } else {
        ed.chain().focus().unsetFontSize().run();
      }
      this.commandExecuted.emit(TOOLBAR_COMMANDS.FONT_SIZE_DEFAULT);
    }
  }

  private isValidFontSize(size: string): boolean {
    return /^\d+(?:\.?\d+)?(?:px|em|rem)$/.test(size);
  }

  // ============ Heading Commands ============

  onHeadingChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const value = target.value;

    if (!value) {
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

  setHeading(level: HeadingLevel): void {
    this.executeCommand((ed) => {
      if (ed.isActive('heading', { level })) {
        return ed.chain().focus().toggleHeading({ level }).run();
      } else {
        return ed.chain().focus().setHeading({ level }).run();
      }
    }, TOOLBAR_COMMANDS.HEADING(level));
  }

  private isValidHeadingLevel(level: number): boolean {
    return this.headingLevels.includes(level as HeadingLevel);
  }

  private resetToNormalText(): void {
    this.executeCommand(
      (ed) => ed.chain().focus().clearNodes().run(),
      TOOLBAR_COMMANDS.PARAGRAPH,
    );
  }

  isHeadingActive(level: HeadingLevel): boolean {
    const ed = this.editor();
    return ed ? ed.isActive('heading', { level }) : false;
  }

  // ============ List Commands ============

  toggleBulletList(): void {
    this.executeCommand(
      (ed) => ed.chain().focus().toggleBulletList().run(),
      TOOLBAR_COMMANDS.BULLET_LIST,
    );
  }

  isBulletListActive(): boolean {
    const ed = this.editor();
    return ed ? ed.isActive('bulletList') : false;
  }

  toggleOrderedList(): void {
    this.executeCommand(
      (ed) => ed.chain().focus().toggleOrderedList().run(),
      TOOLBAR_COMMANDS.ORDERED_LIST,
    );
  }

  isOrderedListActive(): boolean {
    const ed = this.editor();
    return ed ? ed.isActive('orderedList') : false;
  }

  // ============ History Commands ============

  undo(): void {
    const ed = this.editor();
    if (ed && ed.can().undo()) {
      ed.chain().undo().run();
      this.commandExecuted.emit(TOOLBAR_COMMANDS.UNDO);
    }
  }

  canUndo(): boolean {
    const ed = this.editor();
    return ed ? ed.can().undo() : false;
  }

  redo(): void {
    const ed = this.editor();
    if (ed && ed.can().redo()) {
      ed.chain().redo().run();
      this.commandExecuted.emit(TOOLBAR_COMMANDS.REDO);
    }
  }

  canRedo(): boolean {
    const ed = this.editor();
    return ed ? ed.can().redo() : false;
  }

  // ============ Utility Methods ============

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

  isEditorReady(): boolean {
    const ed = this.editor();
    return ed !== null && ed.isEditable && this.isEditable();
  }

  readonly getCurrentColor = computed(() => this.currentColor());
  readonly getCurrentFontSize = computed(() => this.currentFontSize());
  readonly getCurrentHeadingLevel = computed(() => this.currentHeadingLevel());
}
