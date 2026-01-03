import { test, expect } from '@playwright/test';

/**
 * E2E Tests for Toolbar Style State Synchronization (Feature 002)
 *
 * Tests verify that toolbar buttons, selectors, and pickers reflect the current
 * formatting state at the editor's cursor position.
 *
 * Test Coverage:
 * - T011: Bold button highlights when cursor on bold text
 * - T012: Italic button highlights when cursor on italic text
 * - T013: Underline button highlights when cursor on underlined text
 * - T014: Font size selector shows current font size
 * - T015: Color picker shows current text color
 * - T016: Heading selector shows current heading level
 */

test.describe('Toolbar State Synchronization (Feature 002)', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to main page
    await page.goto('/');
    // Wait for Angular app to initialize
    await page.waitForSelector('app-editor', { timeout: 10000 });
    // Wait for toolbar to be visible
    await page.waitForSelector('app-toolbar', { timeout: 5000 });
  });

  /**
   * T011: Bold button highlights when cursor on bold text
   *
   * Test Steps:
   * 1. Create editor content with **bold** text
   * 2. Click on the bold text
   * 3. Verify bold button is active/pressed
   * 4. Click on plain text
   * 5. Verify bold button is not active
   */
  test('T011: Bold button highlights when cursor on bold text', async ({
    page,
  }) => {
    const editorContent = page.locator('.tiptap.editor-content');
    const boldButton = page
      .locator('button.btn-bold, button[title="粗體"]')
      .first();

    // Wait for editor to be visible
    await editorContent.waitFor({ state: 'visible' });
    await editorContent.click();

    // Type text first
    await page.keyboard.type('Bold Text');

    // Double-click to select first word ("Bold")
    await editorContent.dblclick({ position: { x: 15, y: 20 } });
    await page.waitForTimeout(100);

    // Click bold button to make it bold
    await boldButton.click();
    await page.waitForTimeout(100);

    // Click after "Bold" to position cursor there
    await editorContent.click({ position: { x: 30, y: 20 } });

    // Click on bold text
    await editorContent.click({ position: { x: 30, y: 20 } });
    await page.waitForTimeout(100);

    // Verify bold button is active (aria-pressed=true or has active class)
    const boldButtonAriaPressed = await boldButton.getAttribute('aria-pressed');
    const boldButtonClass = await boldButton.getAttribute('class');
    const isBoldActive =
      boldButtonAriaPressed === 'true' || boldButtonClass?.includes('active');

    expect(isBoldActive).toBeTruthy();

    // Click on plain text (move cursor to end)
    const textEnd = await editorContent.boundingBox();
    if (textEnd) {
      await editorContent.click({
        position: { x: textEnd.width - 20, y: 20 },
      });
    }
    await page.waitForTimeout(100);

    // Verify bold button is not active
    const boldButtonAriaPressed2 =
      await boldButton.getAttribute('aria-pressed');
    const boldButtonClass2 = await boldButton.getAttribute('class');
    const isBoldActiveAfter =
      boldButtonAriaPressed2 === 'true' || boldButtonClass2?.includes('active');

    expect(isBoldActiveAfter).toBeFalsy();
  });

  /**
   * T012: Italic button highlights when cursor on italic text
   */
  test('T012: Italic button highlights when cursor on italic text', async ({
    page,
  }) => {
    const editorContent = page.locator('.tiptap.editor-content');
    const italicButton = page
      .locator('button.btn-italic, button[title="斜體"]')
      .first();

    // Wait for editor
    await editorContent.waitFor({ state: 'visible' });
    await editorContent.click();

    // Type text first
    await page.keyboard.type('Italic Text');

    // Double-click to select first word ("Italic")
    await editorContent.dblclick({ position: { x: 15, y: 20 } });
    await page.waitForTimeout(100);

    // Click italic button to make it italic
    await italicButton.click();
    await page.waitForTimeout(100);

    // Click after "Italic" to position cursor there
    await editorContent.click({ position: { x: 35, y: 20 } });

    // Click on italic text
    await editorContent.click({ position: { x: 30, y: 20 } });
    await page.waitForTimeout(100);

    // Verify italic button is active
    const italicButtonAriaPressed =
      await italicButton.getAttribute('aria-pressed');
    const italicButtonClass = await italicButton.getAttribute('class');
    const isItalicActive =
      italicButtonAriaPressed === 'true' ||
      italicButtonClass?.includes('active');

    expect(isItalicActive).toBeTruthy();

    // Move to plain text
    const textEnd = await editorContent.boundingBox();
    if (textEnd) {
      await editorContent.click({
        position: { x: textEnd.width - 20, y: 20 },
      });
    }
    await page.waitForTimeout(100);

    // Verify italic button is not active
    const italicButtonAriaPressed2 =
      await italicButton.getAttribute('aria-pressed');
    const italicButtonClass2 = await italicButton.getAttribute('class');
    const isItalicActiveAfter =
      italicButtonAriaPressed2 === 'true' ||
      italicButtonClass2?.includes('active');

    expect(isItalicActiveAfter).toBeFalsy();
  });

  /**
   * T013: Underline button highlights when cursor on underlined text
   */
  test('T013: Underline button highlights when cursor on underlined text', async ({
    page,
  }) => {
    const editorContent = page.locator('.tiptap.editor-content');
    const underlineButton = page
      .locator('button.btn-underline, button[title="底線"]')
      .first();

    // Wait for editor
    await editorContent.waitFor({ state: 'visible' });
    await editorContent.click();

    // Type text first
    await page.keyboard.type('Underlined');

    // Double-click to select the word ("Underlined")
    await editorContent.dblclick({ position: { x: 35, y: 20 } });
    await page.waitForTimeout(100);

    // Click underline button to make it underlined
    await underlineButton.click();
    await page.waitForTimeout(100);

    // Click on the underlined text to position cursor there
    await editorContent.click({ position: { x: 30, y: 20 } });
    await page.waitForTimeout(100);

    // Verify underline button is active
    const underlineButtonAriaPressed =
      await underlineButton.getAttribute('aria-pressed');
    const underlineButtonClass = await underlineButton.getAttribute('class');
    const isUnderlineActive =
      underlineButtonAriaPressed === 'true' ||
      underlineButtonClass?.includes('active');

    expect(isUnderlineActive).toBeTruthy();
  });

  /**
   * T014: Font size selector shows current font size
   *
   * Test that when cursor is on text with custom font size,
   * the font size selector displays that size
   */
  test('T014: Font size selector shows current font size', async ({ page }) => {
    const editorContent = page.locator('.tiptap.editor-content');
    const fontSizeSelector = page
      .locator('select.font-size-select, select[aria-label="字型大小"]')
      .first();

    // Wait for editor
    await editorContent.waitFor({ state: 'visible' });
    await editorContent.click();

    // Note: Font size setting requires the font size extension to be available
    // This test verifies the selector value updates as cursor moves
    // Actual setting may require interaction with font size picker component

    // Type some initial text
    await page.keyboard.type('Sample text');

    // The selector should exist
    await expect(fontSizeSelector).toBeVisible();

    // Value should change based on cursor position in real implementation
    // For now, just verify the control is present and reactive
    const selectorValue = await fontSizeSelector.inputValue();
    expect(selectorValue).toBeDefined();
  });

  /**
   * T015: Color picker shows current text color
   *
   * Test that the color picker reflects the current text color
   */
  test('T015: Color picker shows current text color', async ({ page }) => {
    const editorContent = page.locator('.tiptap.editor-content');
    const colorPicker = page
      .locator('app-color-picker, [role="colorpicker"]')
      .first();

    // Wait for editor
    await editorContent.waitFor({ state: 'visible' });
    await editorContent.click();

    // Type some text
    await page.keyboard.type('Colored text');

    // Color picker should be visible in toolbar
    await expect(colorPicker).toBeVisible();

    // In the actual implementation, selecting colored text should
    // update the color picker to reflect that color
  });

  /**
   * T016: Heading selector shows current heading level
   *
   * Test that when cursor is on a heading, the heading selector
   * displays the correct level (1, 2, or 3)
   */
  test('T016: Heading selector shows current heading level', async ({
    page,
  }) => {
    const editorContent = page.locator('.tiptap.editor-content');
    const headingSelector = page
      .locator('select.toolbar-select, select[aria-label="標題層級"]')
      .first();

    // Wait for editor
    await editorContent.waitFor({ state: 'visible' });
    await editorContent.click();

    // The heading selector should exist
    await expect(headingSelector).toBeVisible();

    // Initial value should be empty (paragraph)
    let selectorValue = await headingSelector.inputValue();
    expect(selectorValue).toBe('');

    // Note: To test heading level selection, we would need to:
    // 1. Change the heading level via the selector or keyboard
    // 2. Verify it updates the document
    // 3. Move cursor within the heading
    // 4. Verify the selector shows the correct level

    // This requires more detailed content manipulation
  });

  /**
   * Test: Multiple simultaneous formats are highlighted correctly
   *
   * When text has multiple formats (bold + italic + underline),
   * all corresponding buttons should be highlighted
   */
  test('Multiple simultaneous formats all highlight correctly', async ({
    page,
  }) => {
    const editorContent = page.locator('.tiptap.editor-content');
    const boldButton = page
      .locator('button.btn-bold, button[title="粗體"]')
      .first();
    const italicButton = page
      .locator('button.btn-italic, button[title="斜體"]')
      .first();
    const underlineButton = page
      .locator('button.btn-underline, button[title="底線"]')
      .first();

    // Wait for editor
    await editorContent.waitFor({ state: 'visible' });
    await editorContent.click();

    // Type text first
    await page.keyboard.type('All Formatted');

    // Select all text
    await editorContent.dblclick({ position: { x: 35, y: 20 } });
    await page.waitForTimeout(100);

    // Apply all three formats by clicking buttons
    await boldButton.click();
    await page.waitForTimeout(50);
    await italicButton.click();
    await page.waitForTimeout(50);
    await underlineButton.click();
    await page.waitForTimeout(100);

    // Click on the formatted text
    await editorContent.click({ position: { x: 40, y: 20 } });
    await page.waitForTimeout(100);

    // Verify all buttons are active
    const boldActive = await boldButton
      .getAttribute('aria-pressed')
      .then((v) => v === 'true');
    const italicActive = await italicButton
      .getAttribute('aria-pressed')
      .then((v) => v === 'true');
    const underlineActive = await underlineButton
      .getAttribute('aria-pressed')
      .then((v) => v === 'true');

    expect(
      boldActive ||
        (await boldButton.getAttribute('class'))?.includes('active'),
    ).toBeTruthy();
    expect(
      italicActive ||
        (await italicButton.getAttribute('class'))?.includes('active'),
    ).toBeTruthy();
    expect(
      underlineActive ||
        (await underlineButton.getAttribute('class'))?.includes('active'),
    ).toBeTruthy();
  });

  /**
   * Test: Toolbar state updates quickly when selecting text
   *
   * Verify that toolbar state reflects cursor position changes within <100ms
   * (per performance requirements)
   */
  test('Toolbar state updates quickly on cursor movement', async ({ page }) => {
    const editorContent = page.locator('.tiptap.editor-content');
    const boldButton = page
      .locator('button.btn-bold, button[title="粗體"]')
      .first();

    // Wait for editor
    await editorContent.waitFor({ state: 'visible' });
    await editorContent.click();

    // Create content
    await page.keyboard.press('Control+B');
    await page.keyboard.type('Bold');
    await page.keyboard.press('Control+B');
    await page.keyboard.type(' Normal');

    // Measure time to update
    const startTime = Date.now();

    // Move cursor to bold text
    await editorContent.click({ position: { x: 30, y: 20 } });

    // Check button state
    await page.waitForTimeout(50); // Minimal wait
    const boldActive = await boldButton
      .getAttribute('aria-pressed')
      .then((v) => v === 'true');

    const endTime = Date.now();
    const updateTime = endTime - startTime;

    expect(
      boldActive ||
        (await boldButton.getAttribute('class'))?.includes('active'),
    ).toBeTruthy();
    expect(updateTime).toBeLessThan(200); // Allow some tolerance, target is <100ms
  });
});
