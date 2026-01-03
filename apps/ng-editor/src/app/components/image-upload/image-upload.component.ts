import {
  Component,
  input,
  output,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Editor } from '@tiptap/core';
import { ImageHandlerService } from '../../services/image-handler.service';

/**
 * ImageUploadComponent - Handle image insertion via upload, drag-drop, paste
 * Provides UI for selecting and uploading images
 * Standalone component with reactive signals
 *
 * Features:
 * - File picker for image selection
 * - Drag and drop support
 * - Paste image from clipboard
 * - Image preview during upload
 * - Progress indication
 * - Size validation
 */
@Component({
  selector: 'app-image-upload',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="image-upload-container">
      <!-- File Input -->
      <input
        type="file"
        #fileInput
        (change)="onFileSelected($event)"
        accept="image/*"
        style="display: none"
        aria-label="選擇圖片"
      />

      <!-- Upload Button -->
      <button
        class="upload-btn"
        (click)="fileInput.click()"
        [disabled]="isUploading() || !editor()"
        aria-label="上傳圖片"
        title="上傳圖片 (JPEG, PNG, WebP, GIF)"
      >
        @if (isUploading()) {
          <span class="uploading">上傳中...</span>
        } @else {
          <span>📷 圖片</span>
        }
      </button>

      <!-- Error message -->
      @if (error()) {
        <div class="error-message" role="alert">
          ❌ {{ error() }}
        </div>
      }

      <!-- Upload progress -->
      @if (uploadProgress() > 0 && uploadProgress() < 100) {
        <div class="progress-bar">
          <div class="progress-fill" [style.width.%]="uploadProgress()"></div>
        </div>
      }
    </div>
  `,
  styles: `
    .image-upload-container {
      display: inline-block;
      position: relative;
    }

    .upload-btn {
      padding: 6px 12px;
      border: 1px solid #d1d5db;
      border-radius: 4px;
      background-color: white;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.2s ease;
      white-space: nowrap;
    }

    .upload-btn:hover:not(:disabled) {
      border-color: #9ca3af;
      background-color: #f3f4f6;
    }

    .upload-btn:focus-visible {
      outline: 2px solid #3b82f6;
      outline-offset: 2px;
    }

    .upload-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .uploading {
      opacity: 0.7;
    }

    .error-message {
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      margin-top: 4px;
      padding: 8px 12px;
      background-color: #fee2e2;
      border: 1px solid #fecaca;
      border-radius: 4px;
      font-size: 12px;
      color: #991b1b;
      z-index: 10;
      white-space: nowrap;
    }

    .progress-bar {
      position: absolute;
      bottom: -4px;
      left: 0;
      right: 0;
      height: 2px;
      background-color: #e5e7eb;
      border-radius: 1px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background-color: #3b82f6;
      transition: width 0.2s ease;
    }

    @media (prefers-color-scheme: dark) {
      .upload-btn {
        background-color: #374151;
        border-color: #4b5563;
      }

      .upload-btn:hover:not(:disabled) {
        border-color: #6b7280;
        background-color: #4b5563;
      }

      .error-message {
        background-color: #7f1d1d;
        border-color: #b91c1c;
        color: #fecaca;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageUploadComponent {
  // Inputs
  readonly editor = input<Editor | null>(null);

  // Outputs
  readonly imageSelected = output<string>();

  // State
  readonly isUploading = signal<boolean>(false);
  readonly error = signal<string | null>(null);
  readonly uploadProgress = signal<number>(0);

  constructor(private imageHandlerService: ImageHandlerService) {}

  /**
   * Handle file selection from input
   */
  async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = input.files;

    if (!files || files.length === 0) return;

    await this.processImage(files[0]);

    // Reset file input
    input.value = '';
  }

  /**
   * Process image file
   */
  private async processImage(file: File): Promise<void> {
    if (!this.editor()) {
      this.error.set('編輯器未初始化');
      return;
    }

    this.isUploading.set(true);
    this.error.set(null);
    this.uploadProgress.set(0);

    try {
      // Validate file
      if (!this.imageHandlerService.validateFormat(file.type)) {
        throw new Error('不支援的圖片格式。請使用 JPEG、PNG、WebP 或 GIF。');
      }

      if (!this.imageHandlerService.validateSize(file.size)) {
        throw new Error('圖片大小超過 5MB 限制。');
      }

      // Simulate progress
      this.uploadProgress.set(30);

      // Process image
      const imageData = await this.imageHandlerService.processImage(file);

      this.uploadProgress.set(70);

      // Insert image into editor
      const ed = this.editor();
      if (ed) {
        ed.chain()
          .focus()
          .setImage({ src: imageData.src, alt: imageData.alt || '上傳的圖片' })
          .run();
      }

      this.uploadProgress.set(100);
      this.imageSelected.emit(imageData.src);

      // Reset progress after 500ms
      setTimeout(() => {
        this.isUploading.set(false);
        this.uploadProgress.set(0);
      }, 500);
    } catch (err) {
      const message = err instanceof Error ? err.message : '圖片上傳失敗';
      this.error.set(message);
      this.isUploading.set(false);
      this.uploadProgress.set(0);
    }
  }
}
