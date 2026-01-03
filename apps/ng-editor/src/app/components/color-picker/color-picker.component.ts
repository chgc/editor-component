import {
  Component,
  input,
  output,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Editor } from '@tiptap/core';
import { Color, DEFAULT_COLORS } from '../../models';

/**
 * ColorPickerComponent - Allows user to select text color
 * Displays color palette with predefined colors
 * Standalone component with reactive inputs/outputs
 */
@Component({
  selector: 'app-color-picker',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="color-picker-container">
      <button
        class="color-button"
        (click)="togglePalette()"
        [style.background-color]="currentColor() || '#000000'"
        [disabled]="!editor()"
        aria-label="文字顏色"
        title="選擇文字顏色"
        [attr.aria-expanded]="showPalette()"
      >
        <span class="color-preview"></span>
      </button>

      @if (showPalette()) {
        <div class="color-palette" role="listbox" aria-label="顏色選擇">
          @for (color of colors(); track color) {
            <button
              class="color-swatch"
              [style.background-color]="color"
              (click)="selectColor(color)"
              [class.selected]="color === currentColor()"
              [attr.aria-selected]="color === currentColor()"
              [attr.aria-label]="'顏色: ' + color"
              [title]="color"
            ></button>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .color-picker-container {
      position: relative;
      display: inline-block;
    }

    .color-button {
      width: 32px;
      height: 32px;
      padding: 2px;
      border: 1px solid #d1d5db;
      border-radius: 4px;
      cursor: pointer;
      background-color: white;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .color-button:hover:not(:disabled) {
      border-color: #9ca3af;
      background-color: #f3f4f6;
    }

    .color-button:focus-visible {
      outline: 2px solid #3b82f6;
      outline-offset: 2px;
    }

    .color-button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .color-preview {
      display: block;
      width: 20px;
      height: 20px;
      border: 2px solid #d1d5db;
      border-radius: 2px;
    }

    .color-palette {
      position: absolute;
      top: 100%;
      left: 0;
      margin-top: 4px;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 4px;
      padding: 8px;
      background-color: white;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      z-index: 1000;
      min-width: 160px;
    }

    .color-swatch {
      width: 32px;
      height: 32px;
      border: 2px solid #d1d5db;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s ease;
      padding: 0;
    }

    .color-swatch:hover {
      border-color: #6b7280;
      transform: scale(1.1);
    }

    .color-swatch:focus-visible {
      outline: 2px solid #3b82f6;
      outline-offset: 2px;
    }

    .color-swatch.selected {
      border-color: #0066cc;
      box-shadow:
        0 0 0 2px white,
        0 0 0 4px #0066cc;
    }

    @media (prefers-color-scheme: dark) {
      .color-button {
        background-color: #374151;
        border-color: #4b5563;
      }

      .color-button:hover:not(:disabled) {
        border-color: #6b7280;
        background-color: #4b5563;
      }

      .color-palette {
        background-color: #1f2937;
        border-color: #4b5563;
      }

      .color-swatch {
        border-color: #4b5563;
      }

      .color-swatch:hover {
        border-color: #9ca3af;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ColorPickerComponent {
  // Inputs
  readonly editor = input<Editor | null>(null);
  readonly colors = input<string[]>(DEFAULT_COLORS);
  readonly currentColor = input<Color | null>(null);

  // Outputs
  readonly colorSelected = output<Color>();

  // Internal state
  readonly showPalette = signal<boolean>(false);

  /**
   * Toggle color palette visibility
   */
  togglePalette(): void {
    this.showPalette.update((v) => !v);
  }

  /**
   * Select a color and emit
   */
  selectColor(color: Color): void {
    this.colorSelected.emit(color);
    this.showPalette.set(false);
  }
}
