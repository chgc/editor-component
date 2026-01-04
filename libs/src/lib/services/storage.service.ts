import { Injectable } from '@angular/core';
import { EditorDocument } from '../models';

/**
 * StorageService - Handles persistence of editor documents
 * Uses hybrid strategy: LocalStorage for <1MB, IndexedDB for >=1MB
 * Provides automatic fallback and graceful degradation
 */
@Injectable({
  providedIn: 'root',
})
export class StorageService {
  private readonly STORAGE_KEY_PREFIX = 'editor-doc-';
  private readonly DOCS_LIST_KEY = 'editor-docs-list';
  private readonly SIZE_THRESHOLD = 1024 * 1024; // 1MB in bytes
  private readonly DB_NAME = 'ngEditorDB';
  private readonly STORE_NAME = 'documents';
  private dbPromise: Promise<IDBDatabase> | null = null;

  constructor() {
    this.initializeDB();
  }

  /**
   * Initialize IndexedDB connection
   */
  private initializeDB(): void {
    if (!this.isIndexedDBAvailable()) {
      console.warn('IndexedDB not available, using LocalStorage only');
      return;
    }

    this.dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(this.DB_NAME, 1);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(this.STORE_NAME)) {
          db.createObjectStore(this.STORE_NAME, { keyPath: 'id' });
        }
      };
    });
  }

  /**
   * Save document with automatic storage selection
   * Documents <1MB go to LocalStorage, >=1MB go to IndexedDB
   */
  async saveDocument(document: EditorDocument): Promise<void> {
    const serialized = JSON.stringify(document);
    const sizeInBytes = new Blob([serialized]).size;

    try {
      // Try IndexedDB for large documents if available
      if (sizeInBytes >= this.SIZE_THRESHOLD && this.isIndexedDBAvailable()) {
        await this.saveToIndexedDB(document);
        this.updateDocsList(document.id, true); // mark as IDB
        return;
      }

      // Use LocalStorage for small documents
      localStorage.setItem(this.STORAGE_KEY_PREFIX + document.id, serialized);
      this.updateDocsList(document.id, false); // mark as localStorage
    } catch (error) {
      console.error('Failed to save document:', error);
      // Attempt fallback to other storage if primary fails
      if (sizeInBytes >= this.SIZE_THRESHOLD && this.isIndexedDBAvailable()) {
        try {
          await this.saveToIndexedDB(document);
          this.updateDocsList(document.id, true);
        } catch (idbError) {
          console.error('Failed to save to IndexedDB as fallback:', idbError);
          throw new Error(
            'Unable to persist document: both LocalStorage and IndexedDB failed',
          );
        }
      } else {
        throw error;
      }
    }
  }

  /**
   * Load document from appropriate storage
   */
  async loadDocument(id: string): Promise<EditorDocument | null> {
    try {
      // Try LocalStorage first (faster)
      const lsData = localStorage.getItem(this.STORAGE_KEY_PREFIX + id);
      if (lsData) {
        return JSON.parse(lsData) as EditorDocument;
      }

      // Try IndexedDB
      if (this.isIndexedDBAvailable()) {
        const idbData = await this.loadFromIndexedDB(id);
        if (idbData) {
          return idbData;
        }
      }

      return null;
    } catch (error) {
      console.error(`Failed to load document ${id}:`, error);
      return null;
    }
  }

  /**
   * List all stored document IDs
   */
  async listDocuments(): Promise<string[]> {
    try {
      const listJSON = localStorage.getItem(this.DOCS_LIST_KEY);
      if (!listJSON) return [];

      const list = JSON.parse(listJSON) as Array<{
        id: string;
        isIDB: boolean;
      }>;
      return list.map((item) => item.id);
    } catch (error) {
      console.error('Failed to list documents:', error);
      return [];
    }
  }

  /**
   * Delete a document
   */
  async deleteDocument(id: string): Promise<void> {
    try {
      // Delete from LocalStorage
      localStorage.removeItem(this.STORAGE_KEY_PREFIX + id);

      // Delete from IndexedDB
      if (this.isIndexedDBAvailable()) {
        await this.deleteFromIndexedDB(id);
      }

      // Update docs list
      this.removeFromDocsList(id);
    } catch (error) {
      console.error(`Failed to delete document ${id}:`, error);
      throw error;
    }
  }

  /**
   * Clear all documents
   */
  async clearAllDocuments(): Promise<void> {
    try {
      // Clear LocalStorage
      const keys = Object.keys(localStorage);
      keys.forEach((key) => {
        if (key.startsWith(this.STORAGE_KEY_PREFIX)) {
          localStorage.removeItem(key);
        }
      });

      // Clear IndexedDB
      if (this.isIndexedDBAvailable()) {
        await this.clearIndexedDB();
      }

      localStorage.removeItem(this.DOCS_LIST_KEY);
    } catch (error) {
      console.error('Failed to clear all documents:', error);
      throw error;
    }
  }

  /**
   * Get storage quota information
   */
  async getStorageQuota(): Promise<StorageQuota> {
    if (!navigator.storage || !navigator.storage.estimate) {
      return { used: 0, available: 0, percentage: 0 };
    }

    try {
      const estimate = await navigator.storage.estimate();
      const used = estimate.usage || 0;
      const available = estimate.quota || 0;

      return {
        used,
        available,
        percentage: Math.round((used / available) * 100),
      };
    } catch (error) {
      console.error('Failed to get storage quota:', error);
      return { used: 0, available: 0, percentage: 0 };
    }
  }

  /**
   * Save document to IndexedDB
   */
  private async saveToIndexedDB(document: EditorDocument): Promise<void> {
    const db = await this.getDB();
    if (!db) throw new Error('IndexedDB not available');

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([this.STORE_NAME], 'readwrite');
      const store = transaction.objectStore(this.STORE_NAME);
      const request = store.put(document);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  /**
   * Load document from IndexedDB
   */
  private async loadFromIndexedDB(id: string): Promise<EditorDocument | null> {
    const db = await this.getDB();
    if (!db) return null;

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([this.STORE_NAME], 'readonly');
      const store = transaction.objectStore(this.STORE_NAME);
      const request = store.get(id);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  }

  /**
   * Delete document from IndexedDB
   */
  private async deleteFromIndexedDB(id: string): Promise<void> {
    const db = await this.getDB();
    if (!db) return;

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([this.STORE_NAME], 'readwrite');
      const store = transaction.objectStore(this.STORE_NAME);
      const request = store.delete(id);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  /**
   * Clear all documents from IndexedDB
   */
  private async clearIndexedDB(): Promise<void> {
    const db = await this.getDB();
    if (!db) return;

    return new Promise((resolve, reject) => {
      const transaction = db.transaction([this.STORE_NAME], 'readwrite');
      const store = transaction.objectStore(this.STORE_NAME);
      const request = store.clear();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  /**
   * Get IndexedDB instance
   */
  private async getDB(): Promise<IDBDatabase | null> {
    if (!this.isIndexedDBAvailable()) return null;
    if (!this.dbPromise) return null;

    try {
      return await this.dbPromise;
    } catch (error) {
      console.error('Failed to get IndexedDB instance:', error);
      return null;
    }
  }

  /**
   * Check if IndexedDB is available
   */
  private isIndexedDBAvailable(): boolean {
    return (
      typeof indexedDB !== 'undefined' && typeof IDBDatabase !== 'undefined'
    );
  }

  /**
   * Update documents list
   */
  private updateDocsList(id: string, isIDB: boolean): void {
    try {
      let list: Array<{ id: string; isIDB: boolean }> = [];
      const existing = localStorage.getItem(this.DOCS_LIST_KEY);

      if (existing) {
        list = JSON.parse(existing);
      }

      const index = list.findIndex((item) => item.id === id);
      if (index >= 0) {
        list[index] = { id, isIDB };
      } else {
        list.push({ id, isIDB });
      }

      localStorage.setItem(this.DOCS_LIST_KEY, JSON.stringify(list));
    } catch (error) {
      console.error('Failed to update docs list:', error);
    }
  }

  /**
   * Remove from documents list
   */
  private removeFromDocsList(id: string): void {
    try {
      let list: Array<{ id: string; isIDB: boolean }> = [];
      const existing = localStorage.getItem(this.DOCS_LIST_KEY);

      if (existing) {
        list = JSON.parse(existing);
      }

      list = list.filter((item) => item.id !== id);
      localStorage.setItem(this.DOCS_LIST_KEY, JSON.stringify(list));
    } catch (error) {
      console.error('Failed to remove from docs list:', error);
    }
  }
}

/**
 * Storage quota information
 */
export interface StorageQuota {
  used: number; // bytes used
  available: number; // total quota in bytes
  percentage: number; // percentage used (0-100)
}
