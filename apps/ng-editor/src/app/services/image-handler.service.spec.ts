import { describe, it, expect, beforeEach } from 'vitest';
import { ImageHandlerService } from './image-handler.service';
import { ImageData } from '../models';

describe('ImageHandlerService', () => {
  let service: ImageHandlerService;

  beforeEach(() => {
    service = new ImageHandlerService();
  });

  it('validates supported formats', () => {
    expect(service.validateFormat('image/jpeg')).toBe(true);
    expect(service.validateFormat('image/png')).toBe(true);
    expect(service.validateFormat('image/webp')).toBe(true);
    expect(service.validateFormat('image/gif')).toBe(true);
    expect(service.validateFormat('image/svg+xml')).toBe(false);
  });

  it('validates size against limit', () => {
    const max = 5 * 1024 * 1024;
    expect(service.validateSize(max - 1, max)).toBe(true);
    expect(service.validateSize(max + 1, max)).toBe(false);
  });

  it('validates image data structure', () => {
    const valid: Partial<ImageData> = {
      src: 'data:image/png;base64,xxx',
      alt: 'img',
    };
    const invalid: Partial<ImageData> = { src: '', alt: '' };

    expect(service.validateImageData(valid)).toBe(true);
    expect(service.validateImageData(invalid)).toBe(false);
  });

  it('estimates base64 size at ~33% overhead', () => {
    expect(service.estimateBase64Size(3000)).toBe(Math.ceil((3000 * 4) / 3));
  });
});
