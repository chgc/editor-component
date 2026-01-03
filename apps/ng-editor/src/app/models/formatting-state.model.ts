/**
 * Formatting State Model
 *
 * Defines the complete state of text formatting at a specific cursor position.
 * This model represents a snapshot of all active formatting attributes that
 * can be applied to text in the rich text editor.
 */

import { HeadingLevel } from './formatting.model';

/**
 * FormattingState - Complete snapshot of formatting state at cursor position
 *
 * @property isBold - Whether bold formatting is applied
 * @property isItalic - Whether italic formatting is applied
 * @property isUnderline - Whether underline formatting is applied
 * @property color - Current text color as hex code (e.g., "#000000"), or null if default
 * @property fontSize - Current font size as string (e.g., "14px"), or null if default
 * @property headingLevel - Current heading level (1-3), or null if not in heading
 * @property isBulletList - Whether cursor is in a bullet list
 * @property isOrderedList - Whether cursor is in an ordered list
 * @property canUndo - Whether undo action is available
 * @property canRedo - Whether redo action is available
 */
export interface FormattingState {
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  color: string | null;
  fontSize: string | null;
  headingLevel: HeadingLevel | null;
  isBulletList: boolean;
  isOrderedList: boolean;
  canUndo: boolean;
  canRedo: boolean;
}

/**
 * Type guard to check if a value is a valid FormattingState
 *
 * @param value - The value to check
 * @returns true if value is a valid FormattingState, false otherwise
 */
export function isFormattingState(value: any): value is FormattingState {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof value.isBold === 'boolean' &&
    typeof value.isItalic === 'boolean' &&
    typeof value.isUnderline === 'boolean' &&
    (typeof value.color === 'string' || value.color === null) &&
    (typeof value.fontSize === 'string' || value.fontSize === null) &&
    (typeof value.headingLevel === 'number' || value.headingLevel === null) &&
    typeof value.isBulletList === 'boolean' &&
    typeof value.isOrderedList === 'boolean' &&
    typeof value.canUndo === 'boolean' &&
    typeof value.canRedo === 'boolean'
  );
}

/**
 * Create a new FormattingState with default values
 *
 * @param overrides - Partial FormattingState to override defaults
 * @returns New FormattingState with specified overrides applied to defaults
 */
export function createFormattingState(
  overrides?: Partial<FormattingState>,
): FormattingState {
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
    ...overrides,
  };
}

/**
 * Compare two FormattingState objects for equality
 *
 * @param state1 - First FormattingState
 * @param state2 - Second FormattingState
 * @returns true if both states are identical, false otherwise
 */
export function areFormattingStatesEqual(
  state1: FormattingState,
  state2: FormattingState,
): boolean {
  return (
    state1.isBold === state2.isBold &&
    state1.isItalic === state2.isItalic &&
    state1.isUnderline === state2.isUnderline &&
    state1.color === state2.color &&
    state1.fontSize === state2.fontSize &&
    state1.headingLevel === state2.headingLevel &&
    state1.isBulletList === state2.isBulletList &&
    state1.isOrderedList === state2.isOrderedList &&
    state1.canUndo === state2.canUndo &&
    state1.canRedo === state2.canRedo
  );
}
