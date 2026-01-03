/**
 * accessibility-helpers.ts - WCAG AA compliance helpers for editor
 * Provides utilities for keyboard navigation, ARIA labels, and focus management
 */

/**
 * Keyboard shortcut handlers
 */
export interface KeyboardShortcut {
  key: string; // e.g., 'Control+b', 'Meta+i', 'Control+Shift+7'
  label: string; // human-readable label
  description: string; // what it does
}

/**
 * Standard keyboard shortcuts for text editor (WCAG AA compliant)
 */
export const STANDARD_KEYBOARD_SHORTCUTS: KeyboardShortcut[] = [
  // Text formatting
  { key: 'Control+B', label: 'Ctrl+B', description: '切換粗體' },
  { key: 'Control+I', label: 'Ctrl+I', description: '切換斜體' },
  { key: 'Control+U', label: 'Ctrl+U', description: '切換底線' },

  // Undo/Redo
  { key: 'Control+Z', label: 'Ctrl+Z', description: '復原' },
  { key: 'Control+Y', label: 'Ctrl+Y', description: '重做' },
  {
    key: 'Control+Shift+Z',
    label: 'Ctrl+Shift+Z',
    description: '重做（替代）',
  },

  // Lists
  {
    key: 'Control+Shift+8',
    label: 'Ctrl+Shift+8',
    description: '項目符號列表',
  },
  { key: 'Control+Shift+7', label: 'Ctrl+Shift+7', description: '編號列表' },

  // Headings
  { key: 'Control+Alt+1', label: 'Ctrl+Alt+1', description: '標題 1' },
  { key: 'Control+Alt+2', label: 'Ctrl+Alt+2', description: '標題 2' },
  { key: 'Control+Alt+3', label: 'Ctrl+Alt+3', description: '標題 3' },

  // Save/Clear
  { key: 'Control+S', label: 'Ctrl+S', description: '保存（應用層實作）' },
];

/**
 * ARIA attributes helper for editor elements
 */
export interface AriaAttributes {
  role: string;
  'aria-label'?: string;
  'aria-multiline'?: 'true' | 'false';
  'aria-readonly'?: 'true' | 'false';
  'aria-describedby'?: string;
  'aria-invalid'?: 'true' | 'false';
  'aria-busy'?: 'true' | 'false';
}

/**
 * Get ARIA attributes for editor content area
 */
export function getEditorAriaAttributes(
  isEditable: boolean = true,
): AriaAttributes {
  return {
    role: 'textbox',
    'aria-label': '豐富文字編輯器',
    'aria-multiline': 'true',
    'aria-readonly': isEditable ? 'false' : 'true',
    'aria-describedby': 'editor-help-text',
  };
}

/**
 * Get ARIA attributes for toolbar
 */
export function getToolbarAriaAttributes() {
  return {
    role: 'toolbar',
    'aria-label': '編輯工具列',
  };
}

/**
 * Get ARIA attributes for toolbar button
 */
export function getToolbarButtonAriaAttributes(
  label: string,
  isPressed?: boolean,
): Record<string, string | boolean> {
  return {
    role: 'button',
    'aria-label': label,
    'aria-pressed': isPressed ?? false,
    'aria-describedby': `button-help-${label.toLowerCase().replace(/\s+/g, '-')}`,
  };
}

/**
 * Color contrast checker (WCAG AA standard: 4.5:1 for normal text, 3:1 for large text)
 */
export function getColorContrast(rgb1: string, rgb2: string): number {
  const luminance1 = getRelativeLuminance(rgb1);
  const luminance2 = getRelativeLuminance(rgb2);

  const lighter = Math.max(luminance1, luminance2);
  const darker = Math.min(luminance1, luminance2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Calculate relative luminance (WCAG AA standard)
 */
function getRelativeLuminance(rgb: string): number {
  const [r, g, b] = parseRGB(rgb);

  const luminanceChannel = (channel: number) => {
    const normalized = channel / 255;
    return normalized <= 0.03928
      ? normalized / 12.92
      : Math.pow((normalized + 0.055) / 1.055, 2.4);
  };

  return (
    0.2126 * luminanceChannel(r) +
    0.7152 * luminanceChannel(g) +
    0.0722 * luminanceChannel(b)
  );
}

/**
 * Parse RGB string to [r, g, b] array
 */
function parseRGB(rgb: string): [number, number, number] {
  const match = rgb.match(/\d+/g);
  if (!match || match.length < 3) {
    return [0, 0, 0];
  }
  return [
    parseInt(match[0], 10),
    parseInt(match[1], 10),
    parseInt(match[2], 10),
  ];
}

/**
 * Focus management utilities
 */
export const FocusManagement = {
  /**
   * Move focus to next focusable element in container
   */
  focusNext(container: HTMLElement): void {
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    ) as NodeListOf<HTMLElement>;

    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    firstElement.focus();
  },

  /**
   * Move focus to previous focusable element in container
   */
  focusPrevious(container: HTMLElement): void {
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    ) as NodeListOf<HTMLElement>;

    if (focusableElements.length === 0) return;

    const lastElement = focusableElements[focusableElements.length - 1];
    lastElement.focus();
  },

  /**
   * Trap focus within container (prevent tab out)
   */
  trapFocus(container: HTMLElement, event: KeyboardEvent): void {
    if (event.key !== 'Tab') return;

    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    ) as NodeListOf<HTMLElement>;

    if (focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    const activeElement = document.activeElement as HTMLElement;

    if (event.shiftKey) {
      // Shift + Tab
      if (activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      }
    } else {
      // Tab
      if (activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  },

  /**
   * Announce message to screen readers
   */
  announce(message: string, priority: 'polite' | 'assertive' = 'polite'): void {
    let announcer = document.getElementById('aria-announcer');

    if (!announcer) {
      announcer = document.createElement('div');
      announcer.id = 'aria-announcer';
      announcer.setAttribute('aria-live', priority);
      announcer.setAttribute('aria-atomic', 'true');
      announcer.style.position = 'absolute';
      announcer.style.left = '-10000px';
      announcer.style.width = '1px';
      announcer.style.height = '1px';
      announcer.style.overflow = 'hidden';
      document.body.appendChild(announcer);
    }

    announcer.setAttribute('aria-live', priority);
    announcer.textContent = message;

    // Clear after announcement
    setTimeout(() => {
      announcer!.textContent = '';
    }, 1000);
  },
};

/**
 * Semantic HTML helpers
 */
export const SemanticHTML = {
  /**
   * Create accessible heading element
   */
  createHeading(
    text: string,
    level: 1 | 2 | 3 | 4 | 5 | 6 = 2,
    id?: string,
  ): HTMLHeadingElement {
    const element = document.createElement(`h${level}`);
    element.textContent = text;
    if (id) element.id = id;
    return element;
  },

  /**
   * Create accessible list item
   */
  createListItem(text: string, ordered: boolean = false): HTMLLIElement {
    const item = document.createElement('li');
    item.textContent = text;
    return item;
  },

  /**
   * Create accessible image with alt text
   */
  createImage(src: string, alt: string, title?: string): HTMLImageElement {
    const img = document.createElement('img');
    img.src = src;
    img.alt = alt;
    if (title) img.title = title;
    img.setAttribute('role', 'img');
    return img;
  },
};

/**
 * Test helper: Check if element is accessible
 */
export function isElementAccessible(element: HTMLElement): boolean {
  // Check for visible text or aria-label
  const hasText = (element.textContent?.trim().length ?? 0) > 0;
  const hasAriaLabel = (element.getAttribute('aria-label')?.length ?? 0) > 0;
  const hasAriaLabelledBy =
    (element.getAttribute('aria-labelledby')?.length ?? 0) > 0;

  return !!(hasText || hasAriaLabel || hasAriaLabelledBy);
}

/**
 * Test helper: Get accessibility score (0-100)
 * Checks for common accessibility issues
 */
export function getAccessibilityScore(container: HTMLElement): number {
  let score = 100;

  // Check for images without alt text
  const imagesWithoutAlt = container.querySelectorAll('img:not([alt])');
  if (imagesWithoutAlt.length > 0) {
    score -= Math.min(imagesWithoutAlt.length * 5, 20);
  }

  // Check for buttons without accessible names
  const buttonsWithoutName = container.querySelectorAll(
    'button:not([aria-label]):not(:has(*:not([class*="sr-only"])))',
  );
  if (buttonsWithoutName.length > 0) {
    score -= Math.min(buttonsWithoutName.length * 3, 15);
  }

  // Check for color-only information (requires contrast checking)
  // This is a simplified check
  const elementsWithColor = container.querySelectorAll('[style*="color"]');
  if (elementsWithColor.length > 5) {
    score -= 10; // Potential color-only reliance
  }

  // Check for proper heading hierarchy
  const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6');
  if (headings.length > 0) {
    const headingLevels = Array.from(headings).map((h) =>
      parseInt(h.tagName[1], 10),
    );
    for (let i = 1; i < headingLevels.length; i++) {
      if (headingLevels[i] - headingLevels[i - 1] > 1) {
        score -= 5; // Heading level skipped
      }
    }
  }

  return Math.max(score, 0);
}
