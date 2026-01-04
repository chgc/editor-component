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
 * Core toolbar logic and state management for text formatting, colors, font sizes, headings, lists
 * NOTE: This component is designed to be used with child components (ColorPicker, FontSizePicker, ImageUpload)
 *       For now, those components remain in the app and can be imported via inputs
 *       Future: These picker components should also be moved to the lib
 *
 * Features:
 * - Text Formatting: Bold, Italic, Underline buttons with active state
 * - Color Control: Color picker integration for text color
 * - Font Size: Font size selector integration
 * - Headings: Heading level selector (H1-H3)
 * - Lists: Bullet list and ordered list toggle buttons
 * - History: Undo/Redo buttons with availability tracking
 * - State Sync: Real-time toolbar state updates via editor events
 * - Accessibility: ARIA labels, keyboard support, contrast compliance
 */
@Component({
  selector: 'app-toolbar',
  standalone: true,
  imports: [CommonModule],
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

    this.executeCommand(
      (ed) => ed.chain().focus().setColor(color).run(),
      TOOLBAR_COMMANDS.COLOR(color),
    );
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

      ed.chain().focus().setFontSize(size).run();
      this.commandExecuted.emit(TOOLBAR_COMMANDS.FONT_SIZE(size));
    } else {
      ed.chain().focus().unsetFontSize().run();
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
