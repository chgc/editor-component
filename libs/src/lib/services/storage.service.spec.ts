import { describe, it, expect, beforeEach, vi } from 'vitest';
import { StorageService } from './storage.service';
import { createEmptyDocument } from '../models';

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    // Mock localStorage
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: vi.fn((key: string) => store.get(key) ?? null),
      setItem: vi.fn((key: string, value: string) => {
        store.set(key, value);
      }),
      removeItem: vi.fn((key: string) => {
        store.delete(key);
      }),
      clear: vi.fn(() => store.clear()),
      key: vi.fn((index: number) => Array.from(store.keys())[index] ?? null),
      get length() {
        return store.size;
      },
    } as any);

    // Avoid IndexedDB path in unit tests
    vi.stubGlobal('indexedDB', undefined as any);

    service = new StorageService();
    (globalThis.localStorage as any).clear();
  });

  it('saves and loads document via LocalStorage', async () => {
    const doc = {
      ...createEmptyDocument('doc-1'),
      content: [{ type: 'paragraph' }],
    } as any;

    await service.saveDocument(doc);
    const loaded = await service.loadDocument('doc-1');

    expect(loaded?.id).toBe('doc-1');
  });

  it('lists and deletes documents', async () => {
    const doc = { ...createEmptyDocument('doc-2'), content: [] } as any;
    await service.saveDocument(doc);

    const listBefore = await service.listDocuments();
    expect(listBefore).toContain('doc-2');

    await service.deleteDocument('doc-2');
    const listAfter = await service.listDocuments();
    expect(listAfter).not.toContain('doc-2');
  });
});
