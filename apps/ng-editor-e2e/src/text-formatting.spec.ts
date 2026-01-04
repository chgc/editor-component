import { test, expect } from '@playwright/test';

test.describe('Rich Text Editor - Text Formatting', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for Angular app and editor to initialize
    await page.waitForSelector('app-editor', { timeout: 10000 });
    await page.waitForSelector('.tiptap.editor-content', {
      state: 'visible',
      timeout: 10000,
    });
    await page.waitForSelector('app-toolbar', {
      state: 'visible',
      timeout: 10000,
    });

    const editorContent = page.locator('.tiptap.editor-content');
    await editorContent.click();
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

    // Verify bold applied
    const editor = page.locator('.tiptap.editor-content');
    await expect(editor.locator('strong')).toContainText('Bold');
  });

  test('should apply italic formatting with keyboard shortcut', async ({
    page,
  }) => {
    await page.keyboard.type('Italic');
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Control+I');

    const editor = page.locator('.tiptap.editor-content');
    await expect(editor.locator('em')).toContainText('Italic');
  });

  test('should apply underline formatting with keyboard shortcut', async ({
    page,
  }) => {
    await page.keyboard.type('Underline');
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Control+U');

    const editor = page.locator('.tiptap.editor-content');
    await expect(editor.locator('u')).toContainText('Underline');
  });

  test('should toggle bold using toolbar button', async ({ page }) => {
    await page.keyboard.type('Bold Text');
    await page.keyboard.press('Control+A');

    const boldBtn = page.locator('button.btn-bold.toolbar-button');
    await boldBtn.click();

    const editor = page.locator('.tiptap.editor-content');
    await expect(editor.locator('strong')).toContainText('Bold Text');
  });

  test('should undo formatting changes', async ({ page }) => {
    await page.keyboard.type('Test');
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Control+B');

    const editor = page.locator('.tiptap.editor-content');
    await expect(editor.locator('strong')).toContainText('Test');

    // Undo
    await page.keyboard.press('Control+Z');

    await expect(editor.locator('strong')).toHaveCount(0);
  });

  test('should redo formatting changes', async ({ page }) => {
    await page.keyboard.type('Test');
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Control+B');

    const editor = page.locator('.tiptap.editor-content');

    // Undo
    await page.keyboard.press('Control+Z');
    await expect(editor.locator('strong')).toHaveCount(0);

    // Redo
    await page.keyboard.press('Control+Shift+Z');
    await expect(editor.locator('strong')).toContainText('Test');
  });
});
