import { describe, it, expect, vi } from 'vitest';
import {
  getEditorAriaAttributes,
  getToolbarAriaAttributes,
  getToolbarButtonAriaAttributes,
  getColorContrast,
  FocusManagement,
  SemanticHTML,
  isElementAccessible,
  getAccessibilityScore,
} from './accessibility-helpers';

describe('accessibility-helpers', () => {
  it('provides editor and toolbar ARIA attributes', () => {
    const aria = getEditorAriaAttributes(false);
    expect(aria['aria-readonly']).toBe('true');
    expect(aria.role).toBe('textbox');

    const toolbar = getToolbarAriaAttributes();
    expect(toolbar.role).toBe('toolbar');
  });

  it('creates toolbar button aria attributes with pressed state', () => {
    const btn = getToolbarButtonAriaAttributes('Bold', true);
    expect(btn['aria-pressed']).toBe(true);
    expect(btn['aria-label']).toBe('Bold');
  });

  it('computes color contrast for black/white above 4.5', () => {
    const contrast = getColorContrast('rgb(0,0,0)', 'rgb(255,255,255)');
    expect(contrast).toBeGreaterThan(4.5);
  });

  it('traps focus and prevents tabbing past last element', () => {
    const container = document.createElement('div');
    const first = document.createElement('button');
    const last = document.createElement('button');
    first.tabIndex = 0;
    last.tabIndex = 0;
    container.append(first, last);
    const firstFocusSpy = vi.spyOn(first, 'focus');
    const lastFocusSpy = vi.spyOn(last, 'focus');

    document.body.appendChild(container);
    last.focus();
    const event = {
      key: 'Tab',
      shiftKey: false,
      preventDefault: vi.fn(),
    } as any;
    FocusManagement.trapFocus(container, event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(firstFocusSpy).toHaveBeenCalled();
    expect(lastFocusSpy).toHaveBeenCalled();
    firstFocusSpy.mockRestore();
    lastFocusSpy.mockRestore();
  });

  it('creates semantic elements and detects accessibility', () => {
    const heading = SemanticHTML.createHeading('Title', 2, 'h2-id');
    expect(heading.tagName).toBe('H2');

    const img = SemanticHTML.createImage('src', 'alt');
    expect(img.getAttribute('role')).toBe('img');

    const button = document.createElement('button');
    button.setAttribute('aria-label', 'action');
    expect(isElementAccessible(button)).toBe(true);
  });

  it('calculates accessibility score with penalties', () => {
    const container = document.createElement('div');
    const imgNoAlt = document.createElement('img');
    container.appendChild(imgNoAlt);
    const buttonNoLabel = document.createElement('button');
    container.appendChild(buttonNoLabel);

    const score = getAccessibilityScore(container);
    expect(score).toBeLessThan(100);
  });
});
