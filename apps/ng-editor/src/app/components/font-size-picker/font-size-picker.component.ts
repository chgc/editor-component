import {
  Component,
  input,
  output,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Editor } from '@tiptap/core';
import { FontSize } from '../../models';

/**
 * FontSizePickerComponent - Allows user to select font size
 * Displays dropdown with predefined font sizes
 * Standalone component with reactive inputs/outputs
 */
@Component({
  selector: 'app-font-size-picker',
  standalone: true,
  imports: [CommonModule],
  template: `
    <select
      class="font-size-select"
      [value]="currentFontSize() || '16px'"
      (change)="selectFontSize($event)"
      [disabled]="!editor()"
      aria-label="字型大小"
      title="選擇字型大小"
    >
      <option value="">預設大小</option>
      @for (size of fontSizes; track size) {
        <option [value]="size">{{ formatFontSizeLabel(size) }}</option>
      }
    </select>
  `,
  styles: `
    .font-size-select {
      padding: 6px 8px;
      min-height: 32px;
      min-width: 80px;
      background-color: white;
      border: 1px solid #d1d5db;
      border-radius: 4px;
      font-size: 14px;
      color: #374151;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .font-size-select:hover:not(:disabled) {
      border-color: #9ca3af;
      background-color: #f3f4f6;
    }

    .font-size-select:focus-visible {
      outline: 2px solid #3b82f6;
      outline-offset: 2px;
    }

    .font-size-select:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    @media (prefers-color-scheme: dark) {
      .font-size-select {
        background-color: #374151;
        color: #f3f4f6;
        border-color: #4b5563;
      }

      .font-size-select:hover:not(:disabled) {
        border-color: #6b7280;
        background-color: #4b5563;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FontSizePickerComponent {
  // Inputs
  readonly editor = input<Editor | null>(null);
  readonly fontSizes = input<FontSize[]>([]);
  readonly currentFontSize = input<FontSize | null>(null);

  // Outputs
  readonly fontSizeSelected = output<FontSize>();

  /**
   * Format font size for display
   * e.g., "14px" -> "14px"
   */
  formatFontSizeLabel(size: FontSize): string {
    return size;
  }

  /**
   * Handle font size selection
   */
  selectFontSize(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const value = target.value;

    if (value) {
      this.fontSizeSelected.emit(value);
    }
  }
}
