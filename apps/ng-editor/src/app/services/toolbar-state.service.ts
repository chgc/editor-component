import { Injectable } from '@angular/core';
import { Editor } from '@tiptap/core';
import {
  getFormattingStateAtCursor,
  isBoldActive,
  isItalicActive,
  isUnderlineActive,
  getCurrentHeadingLevel,
  getCurrentFontSize,
  getCurrentColor,
  isBulletListActive,
  isOrderedListActive,
  canUndo,
  canRedo,
} from '../utils/toolbar-state';
import { FormattingState } from '../models/formatting-state.model';
import { HeadingLevel } from '../models';

/**
 * ToolbarStateService
 *
 * Provides methods to query the current formatting state at the editor's cursor position.
 * Acts as a facade to toolbar-state utility functions, allowing dependency injection
 * and easier testing.
 *
 * This service is stateless - it queries editor state on-demand and returns results.
 * It has no memory of previous states.
 */
@Injectable({
  providedIn: 'root',
})
export class ToolbarStateService {
  // Service provides stateless methods to query editor formatting state

  /**
   * Get the complete formatting state at the current cursor position
   *
   * @param editor - The Tiptap editor instance
   * @returns FormattingState object with all formatting attributes
   */
  getFormattingState(editor: Editor | null): FormattingState {
    return getFormattingStateAtCursor(editor);
  }

  /**
   * Check if bold formatting is active at cursor
   *
   * @param editor - The Tiptap editor instance
   * @returns true if bold is active
   */
  isBoldActive(editor: Editor | null): boolean {
    return isBoldActive(editor);
  }

  /**
   * Check if italic formatting is active at cursor
   *
   * @param editor - The Tiptap editor instance
   * @returns true if italic is active
   */
  isItalicActive(editor: Editor | null): boolean {
    return isItalicActive(editor);
  }

  /**
   * Check if underline formatting is active at cursor
   *
   * @param editor - The Tiptap editor instance
   * @returns true if underline is active
   */
  isUnderlineActive(editor: Editor | null): boolean {
    return isUnderlineActive(editor);
  }

  /**
   * Get the current heading level at cursor
   *
   * @param editor - The Tiptap editor instance
   * @returns heading level (1-3) or null if not in heading
   */
  getCurrentHeadingLevel(editor: Editor | null): HeadingLevel | null {
    return getCurrentHeadingLevel(editor);
  }

  /**
   * Get the current font size at cursor
   *
   * @param editor - The Tiptap editor instance
   * @returns font size string (e.g., "14px") or null if default
   */
  getCurrentFontSize(editor: Editor | null): string | null {
    return getCurrentFontSize(editor);
  }

  /**
   * Get the current text color at cursor
   *
   * @param editor - The Tiptap editor instance
   * @returns hex color code or null if default
   */
  getCurrentColor(editor: Editor | null): string | null {
    return getCurrentColor(editor);
  }

  /**
   * Check if bullet list is active at cursor
   *
   * @param editor - The Tiptap editor instance
   * @returns true if cursor is in bullet list
   */
  isBulletListActive(editor: Editor | null): boolean {
    return isBulletListActive(editor);
  }

  /**
   * Check if ordered list is active at cursor
   *
   * @param editor - The Tiptap editor instance
   * @returns true if cursor is in ordered list
   */
  isOrderedListActive(editor: Editor | null): boolean {
    return isOrderedListActive(editor);
  }

  /**
   * Check if undo is available
   *
   * @param editor - The Tiptap editor instance
   * @returns true if undo can be performed
   */
  canUndo(editor: Editor | null): boolean {
    return canUndo(editor);
  }

  /**
   * Check if redo is available
   *
   * @param editor - The Tiptap editor instance
   * @returns true if redo can be performed
   */
  canRedo(editor: Editor | null): boolean {
    return canRedo(editor);
  }
}
