import { Editor } from '@tiptap/core';
import { FormattingState } from '../models/formatting-state.model';
import { HeadingLevel } from '../models';

/**
 * Toolbar State Detection Utilities
 *
 * Provides functions to query the current formatting state at the cursor position.
 * These utilities interact with Tiptap's editor instance to determine what formatting
 * is applied at the current selection/cursor position.
 *
 * All functions are side-effect free and can be called repeatedly.
 */

/**
 * Get the complete formatting state at the current cursor position
 *
 * @param editor - The Tiptap editor instance
 * @returns FormattingState object with all formatting attributes for current position
 */
export function getFormattingStateAtCursor(editor: Editor | null): FormattingState {
  if (!editor) {
    return getDefaultFormattingState();
  }

  const marks = editor.getAttributes('textStyle') as Record<string, any>;

  return {
    isBold: editor.isActive('bold'),
    isItalic: editor.isActive('italic'),
    isUnderline: editor.isActive('underline'),
    color: (marks?.color as string) || null,
    fontSize: (marks?.fontSize as string) || null,
    headingLevel: detectHeadingLevel(editor),
    isBulletList: editor.isActive('bulletList'),
    isOrderedList: editor.isActive('orderedList'),
    canUndo: editor.can().undo(),
    canRedo: editor.can().redo(),
  };
}

/**
 * Get the current bold state at cursor
 *
 * @param editor - The Tiptap editor instance
 * @returns true if bold is active, false otherwise
 */
export function isBoldActive(editor: Editor | null): boolean {
  return editor ? editor.isActive('bold') : false;
}

/**
 * Get the current italic state at cursor
 *
 * @param editor - The Tiptap editor instance
 * @returns true if italic is active, false otherwise
 */
export function isItalicActive(editor: Editor | null): boolean {
  return editor ? editor.isActive('italic') : false;
}

/**
 * Get the current underline state at cursor
 *
 * @param editor - The Tiptap editor instance
 * @returns true if underline is active, false otherwise
 */
export function isUnderlineActive(editor: Editor | null): boolean {
  return editor ? editor.isActive('underline') : false;
}

/**
 * Get the current heading level at cursor
 *
 * @param editor - The Tiptap editor instance
 * @returns heading level (1-3) or null if not in a heading
 */
export function getCurrentHeadingLevel(editor: Editor | null): HeadingLevel | null {
  return detectHeadingLevel(editor);
}

/**
 * Get the current font size at cursor
 *
 * @param editor - The Tiptap editor instance
 * @returns font size string (e.g., "14px") or null if default size
 */
export function getCurrentFontSize(editor: Editor | null): string | null {
  if (!editor) return null;

  const marks = editor.getAttributes('textStyle') as Record<string, any>;
  return (marks?.fontSize as string) || null;
}

/**
 * Get the current text color at cursor
 *
 * @param editor - The Tiptap editor instance
 * @returns hex color code or null if default color
 */
export function getCurrentColor(editor: Editor | null): string | null {
  if (!editor) return null;

  const marks = editor.getAttributes('textStyle') as Record<string, any>;
  return (marks?.color as string) || null;
}

/**
 * Get bullet list active state at cursor
 *
 * @param editor - The Tiptap editor instance
 * @returns true if cursor is in bullet list, false otherwise
 */
export function isBulletListActive(editor: Editor | null): boolean {
  return editor ? editor.isActive('bulletList') : false;
}

/**
 * Get ordered list active state at cursor
 *
 * @param editor - The Tiptap editor instance
 * @returns true if cursor is in ordered list, false otherwise
 */
export function isOrderedListActive(editor: Editor | null): boolean {
  return editor ? editor.isActive('orderedList') : false;
}

/**
 * Check if undo is available
 *
 * @param editor - The Tiptap editor instance
 * @returns true if undo can be performed, false otherwise
 */
export function canUndo(editor: Editor | null): boolean {
  return editor ? editor.can().undo() : false;
}

/**
 * Check if redo is available
 *
 * @param editor - The Tiptap editor instance
 * @returns true if redo can be performed, false otherwise
 */
export function canRedo(editor: Editor | null): boolean {
  return editor ? editor.can().redo() : false;
}

/**
 * Internal helper: Detect heading level at cursor (1-3 only per spec)
 *
 * @param editor - The Tiptap editor instance
 * @returns heading level (1-3) or null if not in heading
 */
function detectHeadingLevel(editor: Editor | null): HeadingLevel | null {
  if (!editor) return null;

  for (const level of [1, 2, 3] as const) {
    if (editor.isActive('heading', { level })) {
      return level as HeadingLevel;
    }
  }

  return null;
}

/**
 * Get default (empty) formatting state
 *
 * @returns FormattingState with all values as false/null
 */
function getDefaultFormattingState(): FormattingState {
  return {
    isBold: false,
    isItalic: false,
    isUnderline: false,
    color: null,
    fontSize: null,
    headingLevel: null,
    isBulletList: false,
    isOrderedList: false,
    canUndo: false,
    canRedo: false,
  };
}
