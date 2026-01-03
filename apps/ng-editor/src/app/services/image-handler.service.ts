import { Injectable } from '@angular/core';
import { ImageData, validateImageData } from '../models';

/**
 * ImageProcessOptions - Configuration for image processing
 */
export interface ImageProcessOptions {
  maxWidth?: number; // pixels
  maxHeight?: number; // pixels
  quality?: number; // 0-1 for JPEG compression
  format?: 'jpeg' | 'png'; // output format
}

/**
 * ImageHandlerService - Manages image processing, validation, and conversion
 * Supports base64 encoding for MVP, with compression to reduce storage
 */
@Injectable({
  providedIn: 'root',
})
export class ImageHandlerService {
  private readonly MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
  private readonly DEFAULT_MAX_WIDTH = 800; // pixels
  private readonly DEFAULT_MAX_HEIGHT = 600; // pixels
  private readonly DEFAULT_QUALITY = 0.8; // 80% JPEG quality

  constructor() {}

  /**
   * Process image file: validate, compress, convert to base64
   */
  async processImage(
    file: File,
    options?: ImageProcessOptions,
  ): Promise<ImageData> {
    // Validate file
    if (!this.validateFormat(file)) {
      throw new Error('不支援的圖片格式。請使用 JPEG、PNG、WebP 或 GIF。');
    }
    if (!this.validateSize(file)) {
      throw new Error('圖片大小超過 5MB 限制。');
    }

    // Convert to base64
    const base64 = await this.convertToBase64(file);

    // Compress if needed
    const compressed = await this.compressImage(base64, {
      maxWidth: options?.maxWidth || this.DEFAULT_MAX_WIDTH,
      maxHeight: options?.maxHeight || this.DEFAULT_MAX_HEIGHT,
      quality: options?.quality ?? this.DEFAULT_QUALITY,
      format: options?.format || 'jpeg',
    });

    return {
      src: compressed,
      alt: file.name || 'Image',
      title: file.name,
    };
  }

  /**
   * Convert file to base64 data URL
   */
  convertToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        const result = reader.result;
        if (typeof result === 'string') {
          resolve(result);
        } else {
          reject(new Error('Failed to read file as base64'));
        }
      };

      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };

      reader.readAsDataURL(file);
    });
  }

  /**
   * Compress image using canvas
   * Reduces file size by resizing and/or adjusting quality
   */
  async compressImage(
    base64: string,
    options?: ImageProcessOptions,
  ): Promise<string> {
    return new Promise((resolve) => {
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          resolve(base64); // fallback to original if canvas unavailable
          return;
        }

        // Calculate new dimensions
        const maxWidth = options?.maxWidth || this.DEFAULT_MAX_WIDTH;
        const maxHeight = options?.maxHeight || this.DEFAULT_MAX_HEIGHT;
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        canvas.width = width;
        canvas.height = height;

        // Draw image on canvas
        ctx.drawImage(img, 0, 0, width, height);

        // Export as compressed base64
        const format = options?.format || 'jpeg';
        const quality = options?.quality ?? this.DEFAULT_QUALITY;

        const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
        const compressed = canvas.toDataURL(mimeType, quality);

        resolve(compressed);
      };

      img.onerror = () => {
        resolve(base64); // fallback to original on error
      };

      img.src = base64;
    });
  }

  /**
   * Validate image format (MIME type)
   * Allowed: image/jpeg, image/png, image/webp, image/gif
   */
  validateFormat(fileOrMimeType: File | string): boolean {
    const mimeType =
      typeof fileOrMimeType === 'string' ? fileOrMimeType : fileOrMimeType.type;
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    return allowedTypes.includes(mimeType);
  }

  /**
   * Validate image file size
   */
  validateSize(fileOrSize: File | number, maxSizeBytes?: number): boolean {
    const size = typeof fileOrSize === 'number' ? fileOrSize : fileOrSize.size;
    const maxSize = maxSizeBytes || this.MAX_IMAGE_SIZE;
    return size <= maxSize;
  }

  /**
   * Validate ImageData object
   */
  validateImageData(data: Partial<ImageData>): boolean {
    return validateImageData(data);
  }

  /**
   * Get image dimensions from base64
   */
  getImageDimensions(
    base64: string,
  ): Promise<{ width: number; height: number }> {
    return new Promise((resolve, reject) => {
      const img = new Image();

      img.onload = () => {
        resolve({ width: img.width, height: img.height });
      };

      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };

      img.src = base64;
    });
  }

  /**
   * Format bytes to human-readable size
   */
  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

  /**
   * Estimate base64 size (approximate)
   * base64 is 33% larger than original binary
   */
  estimateBase64Size(originalBytes: number): number {
    return Math.ceil((originalBytes * 4) / 3);
  }
}
