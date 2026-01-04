/**
 * editor-extensions.ts - Tiptap editor extension configuration
 * Centralizes all editor extensions with proper setup and options
 * Following Tiptap 3.x architecture with TextStyle as base container
 */

import { Extension } from '@tiptap/core';
import { StarterKit } from '@tiptap/starter-kit';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { Highlight } from '@tiptap/extension-highlight';
import { Image } from '@tiptap/extension-image';
import { FontSizeExtension } from '../extensions/font-size.extension';

/**
 * Create editor extensions array with all required functionality
 * Order matters: TextStyle must be before Color and Highlight
 */
export function getEditorExtensions() {
  return [
    StarterKit.configure({
      // Disable default hardBreak to use custom if needed
      hardBreak: false,
    }),

    // Text styling base (required for Color and Highlight)
    TextStyle,

    // Font size support via textStyle
    FontSizeExtension,

    // Text color support
    Color.configure({
      types: ['textStyle'],
    }),

    // Highlight/background color support
    Highlight.configure({
      multicolor: true, // allow custom colors, not just preset
    }),

    // Image support with base64
    Image.configure({
      allowBase64: true, // enable data:image/... URLs
      HTMLAttributes: {
        class: 'editor-image', // CSS class for styling
        draggable: false, // prevent native drag behavior
      },
    }),
  ] as any[];
}

/**
 * Configure editor props for accessibility and behavior
 */
export function getEditorProps() {
  return {
    attributes: {
      class: 'editor-content', // wrapper CSS class
      role: 'textbox', // accessibility role
      'aria-multiline': 'true',
      'aria-label': 'Rich text editor',
    },
  };
}

/**
 * Default editor options
 */
export interface EditorConfig {
  autofocus?: boolean | 'start' | 'end';
  editable?: boolean;
  injectCSS?: boolean;
  extensions?: Extension[];
  content?: string | any;
  immediatelyRender?: boolean;
  enableInputRules?: boolean;
  enablePasteRules?: boolean;
  enableCoreExtensions?: boolean;
}

/**
 * Get default editor configuration
 */
export function getDefaultEditorConfig(
  overrides?: Partial<EditorConfig>,
): EditorConfig {
  return {
    autofocus: 'start',
    editable: true,
    injectCSS: true,
    immediatelyRender: true,
    enableInputRules: true,
    enablePasteRules: true,
    enableCoreExtensions: true,
    extensions: getEditorExtensions(),
    ...overrides,
  };
}

/**
 * Tiptap extensions compatibility check
 * Returns extensions information for debugging
 */
export function getExtensionsInfo(): ExtensionInfo[] {
  return [
    {
      name: 'StarterKit',
      provides: [
        'doc',
        'paragraph',
        'text',
        'bold',
        'italic',
        'underline',
        'code',
        'codeBlock',
        'heading',
        'bulletList',
        'orderedList',
        'listItem',
        'blockquote',
        'horizontalRule',
        'hardBreak',
      ],
    },
    {
      name: 'TextStyle',
      provides: ['textStyle mark (container)'],
    },
    {
      name: 'Color',
      provides: ['color attribute for textStyle'],
    },
    {
      name: 'Highlight',
      provides: ['backgroundColor attribute for textStyle'],
    },
    {
      name: 'Image',
      provides: ['image node with base64 support'],
    },
  ];
}

export interface ExtensionInfo {
  name: string;
  provides: string[];
}
