/**
 * EditorDocument - Root container for editor content
 * Represents a complete document with metadata and hierarchical content structure
 */
export interface EditorDocument {
  id: string;
  type: 'doc';
  content: ContentNode[];
  version: number;
  metadata: DocumentMetadata;
}

export interface DocumentMetadata {
  createdAt: Date;
  updatedAt: Date;
  characterCount: number;
  wordCount: number;
  title?: string;
  tags?: string[];
}

/**
 * ContentNode - Union type for all possible content nodes
 * Supports both block-level (paragraphs, headings, lists) and inline (text, images) nodes
 */
export type ContentNode =
  | ParagraphNode
  | HeadingNode
  | TextNode
  | ImageNode
  | BulletListNode
  | OrderedListNode
  | ListItemNode;

export interface BaseNode {
  type: string;
  attrs?: Record<string, any>;
  marks?: Mark[];
  content?: ContentNode[];
}

export interface ParagraphNode extends BaseNode {
  type: 'paragraph';
  content?: (TextNode | ImageNode)[];
}

export interface HeadingNode extends BaseNode {
  type: 'heading';
  attrs: {
    level: 1 | 2 | 3 | 4 | 5 | 6;
  };
  content?: TextNode[];
}

export interface TextNode {
  type: 'text';
  text: string;
  marks?: Mark[];
}

export interface ImageNode extends BaseNode {
  type: 'image';
  attrs: ImageData;
}

export interface BulletListNode extends BaseNode {
  type: 'bulletList';
  content: ListItemNode[];
}

export interface OrderedListNode extends BaseNode {
  type: 'orderedList';
  attrs?: {
    start?: number;
  };
  content: ListItemNode[];
}

export interface ListItemNode extends BaseNode {
  type: 'listItem';
  content?: ContentNode[];
}

/**
 * Mark - Inline formatting marks applied to text
 * Supports bold, italic, underline, color, fontSize, backgroundColor, link
 */
export type Mark =
  | BoldMark
  | ItalicMark
  | UnderlineMark
  | TextStyleMark
  | LinkMark;

export interface BoldMark {
  type: 'bold';
}

export interface ItalicMark {
  type: 'italic';
}

export interface UnderlineMark {
  type: 'underline';
}

export interface TextStyleMark {
  type: 'textStyle';
  attrs: {
    color?: string; // hex, rgb, hsl, or named color
    fontSize?: string; // e.g., "14px", "1.2em", "16"
    backgroundColor?: string; // hex, rgb, hsl, or named color
    fontFamily?: string; // optional, for future extension
  };
}

export interface LinkMark {
  type: 'link';
  attrs: {
    href: string;
    target?: '_blank' | '_self';
    title?: string;
  };
}

/**
 * ImageData - Attributes for image nodes
 * Supports both base64 data URLs (for MVP) and external URLs
 */
export interface ImageData {
  src: string; // data:image/... or https://...
  alt: string; // Required for accessibility
  title?: string;
  width?: number; // pixels
  height?: number; // pixels
}

/**
 * Validation helpers for marks and attributes
 */
export const MarkValidation = {
  color: (value: string): boolean =>
    /^(#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3}|rgb|hsl|[a-z]+)/.test(value),
  fontSize: (value: string): boolean => /^\d+(px|rem|em|%|pt)$/.test(value),
  backgroundColor: (value: string): boolean =>
    /^(#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3}|rgb|hsl|[a-z]+)/.test(value),
};

/**
 * Helper to validate ImageData
 */
export function validateImageData(data: Partial<ImageData>): boolean {
  return !!(
    data.src &&
    data.alt &&
    typeof data.src === 'string' &&
    typeof data.alt === 'string'
  );
}

/**
 * Helper to create empty EditorDocument
 */
export function createEmptyDocument(id?: string): EditorDocument {
  return {
    id: id || generateUUID(),
    type: 'doc',
    content: [{ type: 'paragraph', content: [] }],
    version: 1,
    metadata: {
      createdAt: new Date(),
      updatedAt: new Date(),
      characterCount: 0,
      wordCount: 0,
    },
  };
}

/**
 * Simple UUID generation (can be replaced with a library)
 */
function generateUUID(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for environments without crypto.randomUUID
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
