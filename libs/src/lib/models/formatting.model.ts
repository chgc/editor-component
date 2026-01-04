/**
 * TextStyle - Reusable text styling attributes
 * Used by TextStyleMark for color, fontSize, backgroundColor
 */
export interface TextStyle {
  color?: string; // hex, rgb, hsl, or named color
  fontSize?: string; // e.g., "14px", "1.2em", "14"
  backgroundColor?: string; // hex, rgb, hsl, or named color
  fontFamily?: string; // optional, for future extension
}

/**
 * Color - Color attribute with validation
 * Supports hex, rgb, hsl, and named colors
 */
export type Color = string; // hex #RRGGBB or #RGB, rgb(...), hsl(...), or named color

/**
 * FontSize - Font size attribute with unit
 * Supports px, rem, em, %, pt
 */
export type FontSize = string; // e.g., "12px", "1.5em", "14pt", "100%"

/**
 * Predefined color palette for color picker
 * Matches Material Design and common accessibility standards
 */
export const DEFAULT_COLORS: Color[] = [
  // Grays
  '#1F2937', // Gray 800
  '#6B7280', // Gray 500
  '#D1D5DB', // Gray 300
  // Primary colors
  '#3B82F6', // Blue
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#EF4444', // Red
  '#F97316', // Orange
  '#FBBF24', // Amber
  '#10B981', // Emerald
  '#06B6D4', // Cyan
  // Additional colors
  '#6366F1', // Indigo
  '#A855F7', // Violet
];

/**
 * Predefined font sizes for font size picker
 */
export const DEFAULT_FONT_SIZES: FontSize[] = [
  '12px',
  '14px',
  '16px',
  '18px',
  '20px',
  '24px',
  '28px',
  '32px',
  '36px',
  '40px',
];

/**
 * Heading levels (1-6)
 */
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export const DEFAULT_HEADING_LEVELS: HeadingLevel[] = [1, 2, 3];

/**
 * List types
 */
export type ListType = 'bulletList' | 'orderedList';

/**
 * Helper to convert font size number to pixel string
 * e.g., 14 -> "14px"
 */
export function toFontSizeString(size: number): FontSize {
  return `${size}px`;
}

/**
 * Helper to parse font size string to number
 * e.g., "14px" -> 14, "1.2em" -> null (unsupported in this version)
 */
export function parseFontSize(fontSize: FontSize): number | null {
  const match = fontSize.match(/^(\d+)px$/);
  return match ? parseInt(match[1], 10) : null;
}
