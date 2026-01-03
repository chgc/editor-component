import {
  Component,
  input,
  output,
  effect,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Editor } from '@tiptap/core';
import { DEFAULT_COLORS, DEFAULT_FONT_SIZES, HeadingLevel } from '../../models';
import { ImageUploadComponent } from '../image-upload/image-upload.component';
import { ColorPickerComponent } from '../color-picker/color-picker.component';
import { FontSizePickerComponent } from '../font-size-picker/font-size-picker.component';

/**
 * ToolbarComponent - Rich text editor formatting toolbar
 * Provides buttons for text formatting, colors, font sizes, headings, lists
 * Standalone component with reactive inputs/outputs
 * WCAG AA accessible with keyboard support
 *
 * Features:
 * - Bold, Italic, Underline buttons
 * - Color picker (text color)
 * - Font size picker
 * - Heading levels (H1-H3)
 * - Bullet list, Ordered list
 * - Undo, Redo
 * - Clear formatting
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

  constructor() {
    // Re-track button states on editor changes
    effect(() => {
      const ed = this.editor();
      if (ed) {
        // Trigger recomputation of button states and selectors
        this.isBoldActive();
        this.isItalicActive();
        this.isUnderlineActive();
        this.getCurrentHeadingLevel();
        this.getCurrentFontSize();
        this.getCurrentColor();
      }
    });
  }

  /**
   * Create reactive button state signal
   */
  private updateButtonState(format: string) {
    return () => {
      const ed = this.editor();
      return ed ? ed.isActive(format) : false;
    };
  }

  // ============ Text Formatting Commands ============

  toggleBold(): void {
    const ed = this.editor();
    if (ed && ed.isEditable) {
      ed.chain().focus().toggleBold().run();
      this.commandExecuted.emit('bold');
    }
  }

  toggleItalic(): void {
    const ed = this.editor();
    if (ed && ed.isEditable) {
      ed.chain().focus().toggleItalic().run();
      this.commandExecuted.emit('italic');
    }
  }

  toggleUnderline(): void {
    const ed = this.editor();
    if (ed && ed.isEditable) {
      ed.chain().focus().toggleUnderline().run();
      this.commandExecuted.emit('underline');
    }
  }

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
    const ed = this.editor();
    return ed ? ed.can().redo() : false;
  }

  // ============ Utility Methods ============

  /**
   * Check if editor is ready
   */
  isEditorReady(): boolean {
    return this.editor() !== null && this.isEditable();
  }

  /**
   * Get current color (for color picker state)
   */
  getCurrentColor(): string | null {
    const ed = this.editor();
    if (!ed) return null;

    // Get mark attrs
    const marks = ed.getAttributes('textStyle');
    return (marks?.['color'] as string) || null;
  }

  /**
   * Get current font size
   */
  getCurrentFontSize(): string | null {
    const ed = this.editor();
    if (!ed) return null;

    const marks = ed.getAttributes('textStyle');
    return (marks?.['fontSize'] as string) || null;
  }

  /**
   * Get current heading level (1-3) or null if not in heading
   */
  getCurrentHeadingLevel(): HeadingLevel | null {
    const ed = this.editor();
    if (!ed) return null;

    for (const level of [1, 2, 3] as const) {
      if (ed.isActive('heading', { level })) {
        return level as HeadingLevel;
      }
    }

    return null;
  }
}
