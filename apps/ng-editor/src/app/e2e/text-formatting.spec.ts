import { test, expect } from '@playwright/test';

test.describe('Rich Text Editor - Text Formatting', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for Angular app and editor to initialize
    await page.waitForSelector('app-editor', { timeout: 10000 });
    await page.waitForSelector('.editor-content', { state: 'visible', timeout: 10000 });
    await page.waitForSelector('app-toolbar', { state: 'visible', timeout: 10000 });
    
    const editorContent = page.locator('.editor-content');
    await editorContent.last().click();
    // Wait for editor focus
    await page.waitForTimeout(300);
  });

  test('should apply bold formatting with keyboard shortcut', async ({
    page,
  }) => {
    // Type text
    await page.keyboard.type('Bold');

    // Select all text
    await page.keyboard.press('Control+A');

    // Apply bold
    await page.keyboard.press('Control+B');

    // Check bold button is active
    const boldBtn = page.locator('button.btn-bold');
    await expect(boldBtn).toHaveClass(/active/);
  });

  test('should apply italic formatting with keyboard shortcut', async ({
    page,
  }) => {
    await page.keyboard.type('Italic');
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Control+I');

    const italicBtn = page.locator('button.btn-italic');
    await expect(italicBtn).toHaveClass(/active/);
  });

  test('should apply underline formatting with keyboard shortcut', async ({
    page,
  }) => {
    await page.keyboard.type('Underline');
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Control+U');

    const underlineBtn = page.locator('button.btn-underline');
    await expect(underlineBtn).toHaveClass(/active/);
  });

  test('should toggle bold using toolbar button', async ({ page }) => {
    await page.keyboard.type('Bold Text');
    await page.keyboard.press('Control+A');

    const boldBtn = page.locator('button.btn-bold.toolbar-button');
    await boldBtn.click();

    await expect(boldBtn).toHaveClass(/active/);
  });

  test('should undo formatting changes', async ({ page }) => {
    await page.keyboard.type('Test');
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Control+B');

    const boldBtn = page.locator('button.btn-bold.toolbar-button');
    await expect(boldBtn).toHaveClass(/active/);

    // Undo
    await page.keyboard.press('Control+Z');

    await expect(boldBtn).not.toHaveClass(/active/);
  });

  test('should redo formatting changes', async ({ page }) => {
    await page.keyboard.type('Test');
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Control+B');

    const boldBtn = page.locator('button.btn-bold.toolbar-button');

    // Undo
    await page.keyboard.press('Control+Z');
    await expect(boldBtn).not.toHaveClass(/active/);

    // Redo
    await page.keyboard.press('Control+Shift+Z');

    await expect(boldBtn).toHaveClass(/active/);
  });
});
