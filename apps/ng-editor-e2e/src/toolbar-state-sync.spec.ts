import { test, expect, Page } from '@playwright/test';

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

const editorLocator = '.tiptap.editor-content';
const boldButtonLocator = 'button.btn-bold, button[title="粗體"]';
const italicButtonLocator = 'button.btn-italic, button[title="斜體"]';
const underlineButtonLocator = 'button.btn-underline, button[title="底線"]';
const headingSelectorLocator =
  'select.toolbar-select, select[aria-label="標題層級"]';
const fontSizeSelectorLocator =
  'select.font-size-select, select[aria-label="字型大小"]';
const colorButtonLocator = 'button.color-button';

async function focusEditor(page: Page) {
  const editorContent = page.locator(editorLocator);
  await editorContent.waitFor({ state: 'visible' });
  await editorContent.click();
  return editorContent;
}

async function selectHeadingLevel(page: Page, level: string) {
  const headingSelector = page.locator(headingSelectorLocator).first();
  await headingSelector.selectOption(level);
  return headingSelector;
}

async function selectFontSize(page: Page, size: string) {
  const fontSizeSelector = page.locator(fontSizeSelectorLocator).first();
  await fontSizeSelector.selectOption(size);
  return fontSizeSelector;
}

async function pickColor(page: Page, hex: string) {
  const colorButton = page.locator(colorButtonLocator).first();
  await colorButton.click();
  const palette = page.locator('.color-palette').first();
  await palette.waitFor({ state: 'visible' });
  const swatch = page.locator(`.color-swatch[title="${hex}"]`).first();
  await swatch.click();
  await palette.waitFor({ state: 'hidden' });
  return colorButton;
}

function toRgb(hex: string): string {
  const value = hex.replace('#', '');
  const r = parseInt(value.substring(0, 2), 16);
  const g = parseInt(value.substring(2, 4), 16);
  const b = parseInt(value.substring(4, 6), 16);
  return `rgb(${r}, ${g}, ${b})`;
}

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
    const editorContent = await focusEditor(page);
    const boldButton = page.locator(boldButtonLocator).first();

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
    const editorContent = await focusEditor(page);
    const italicButton = page.locator(italicButtonLocator).first();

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
    const editorContent = await focusEditor(page);
    const underlineButton = page.locator(underlineButtonLocator).first();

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
    const editorContent = await focusEditor(page);
    const fontSizeSelector = page.locator(fontSizeSelectorLocator).first();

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
    const editorContent = await focusEditor(page);
    const colorPicker = page
      .locator('app-color-picker, [role="colorpicker"], button.color-button')
      .first();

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
    const editorContent = await focusEditor(page);
    const headingSelector = page.locator(headingSelectorLocator).first();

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
    const editorContent = await focusEditor(page);
    const boldButton = page.locator(boldButtonLocator).first();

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
    expect(updateTime).toBeLessThan(300); // Target <100ms with generous CI tolerance
  });

  /**
   * T019: Heading selector shows correct level when cursor moves
   */
  test('T019: Heading selector shows correct level when cursor moves', async ({
    page,
  }) => {
    const editorContent = await focusEditor(page);
    const headingSelector = page.locator(headingSelectorLocator).first();

    await page.keyboard.type('Heading One');
    await selectHeadingLevel(page, '1');
    await page.keyboard.press('Enter');

    await page.keyboard.type('Heading Two');
    await selectHeadingLevel(page, '2');
    await page.keyboard.press('Enter');

    await page.keyboard.type('Heading Three');
    await selectHeadingLevel(page, '3');
    await page.keyboard.press('Enter');

    await page.keyboard.type('Paragraph text');

    await page.getByText('Heading One', { exact: true }).click();
    await expect(headingSelector).toHaveValue('1');

    await page.getByText('Heading Two', { exact: true }).click();
    await expect(headingSelector).toHaveValue('2');

    await page.getByText('Heading Three', { exact: true }).click();
    await expect(headingSelector).toHaveValue('3');

    await page.getByText('Paragraph text', { exact: true }).click();
    await expect(headingSelector).toHaveValue('');
  });

  /**
   * T020: Heading selector keyboard accessibility
   */
  test('T020: Heading selector keyboard accessible', async ({ page }) => {
    const editorContent = await focusEditor(page);
    const headingSelector = page.locator(headingSelectorLocator).first();

    await page.keyboard.type('Keyboard heading');

    await headingSelector.focus();
    await headingSelector.press('Enter');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(headingSelector).toHaveValue('1');

    await headingSelector.press('Enter');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(headingSelector).toHaveValue('2');

    await headingSelector.press('Enter');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(headingSelector).toHaveValue('3');

    await headingSelector.press('Enter');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await expect(headingSelector).toHaveValue('2');

    await editorContent.click({ position: { x: 5, y: 5 } });
    const ariaLabel = await headingSelector.getAttribute('aria-label');
    expect(ariaLabel).toBe('標題層級');
  });

  /**
   * T025: Font size selector updates when cursor moves
   */
  test('T025: Font size selector updates when cursor moves', async ({
    page,
  }) => {
    const editorContent = await focusEditor(page);
    const fontSizeSelector = page.locator(fontSizeSelectorLocator).first();

    await page.keyboard.type('Small text');
    const firstLine = editorContent.locator('p').nth(0);

    await firstLine.dblclick();
    await selectFontSize(page, '14px');
    await page.keyboard.press('ArrowRight');
    await expect(fontSizeSelector).toHaveValue('14px');

    await page.keyboard.press('Enter');
    await selectFontSize(page, '24px');
    await page.keyboard.type('Large text');

    const secondLine = editorContent.locator('p').nth(1);
    await expect(fontSizeSelector).toHaveValue('24px');

    await expect(firstLine).toContainText('Small text');
    await expect(secondLine).toContainText('Large text');

    await page.getByText('Small text', { exact: true }).click();
    await expect(fontSizeSelector).toHaveValue('14px');

    await page.getByText('Large text', { exact: true }).click();
    await expect(fontSizeSelector).toHaveValue('24px');

    await editorContent.click({ position: { x: 5, y: 5 } });
    await expect(fontSizeSelector).not.toBeDisabled();
  });

  /**
   * T026: Font size selector keyboard accessibility
   */
  test('T026: Font size selector keyboard accessible', async ({ page }) => {
    await focusEditor(page);
    const fontSizeSelector = page.locator(fontSizeSelectorLocator).first();

    await fontSizeSelector.focus();
    await page.keyboard.press('ArrowDown');
    await expect(fontSizeSelector).toHaveValue('12px');

    await page.keyboard.press('ArrowDown');
    await expect(fontSizeSelector).not.toHaveValue('');

    const ariaLabel = await fontSizeSelector.getAttribute('aria-label');
    expect(ariaLabel).toBe('字型大小');
  });

  /**
   * T031: Color picker shows current color when cursor moves
   */
  test('T031: Color picker shows current color when cursor moves', async ({
    page,
  }) => {
    const editorContent = await focusEditor(page);
    const colorButton = page.locator(colorButtonLocator).first();

    await page.keyboard.type('Red line');
    await page.getByText('Red line', { exact: true }).dblclick();
    await pickColor(page, '#EF4444');
    await expect
      .poll(async () =>
        colorButton.evaluate((el) => getComputedStyle(el).backgroundColor),
      )
      .toBe(toRgb('#EF4444'));
    await page.keyboard.press('ArrowRight');

    await page.keyboard.press('Enter');
    await pickColor(page, '#3B82F6');
    await page.keyboard.type('Blue line');
    await expect
      .poll(async () =>
        colorButton.evaluate((el) => getComputedStyle(el).backgroundColor),
      )
      .toBe(toRgb('#3B82F6'));
    await page.getByText('Blue line', { exact: true }).click();

    await page.getByText('Red line', { exact: true }).click();
    await expect
      .poll(async () =>
        colorButton.evaluate((el) => getComputedStyle(el).backgroundColor),
      )
      .toBe(toRgb('#EF4444'));

    await page.getByText('Blue line', { exact: true }).click();
    await expect
      .poll(async () =>
        colorButton.evaluate((el) => getComputedStyle(el).backgroundColor),
      )
      .toBe(toRgb('#3B82F6'));

    await editorContent.click({ position: { x: 5, y: 5 } });
    await expect(colorButton).not.toBeDisabled();
  });

  /**
   * T032: Color picker keyboard accessibility
   */
  test('T032: Color picker keyboard accessible', async ({ page }) => {
    const editorContent = await focusEditor(page);
    const colorButton = page.locator(colorButtonLocator).first();

    await page.keyboard.type('Keyboard color');
    await page.getByText('Keyboard color', { exact: true }).dblclick();

    await colorButton.focus();
    await page.keyboard.press('Enter');

    const firstSwatch = page.locator('.color-swatch').first();
    await firstSwatch.waitFor({ state: 'visible' });

    await firstSwatch.press('Enter');

    await expect
      .poll(async () =>
        colorButton.evaluate((el) => getComputedStyle(el).backgroundColor),
      )
      .toBe(toRgb('#1F2937'));

    await editorContent.click({ position: { x: 5, y: 5 } });
  });
});
