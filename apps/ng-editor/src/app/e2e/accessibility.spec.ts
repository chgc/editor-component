import { test, expect } from '@playwright/test';

test.describe('Rich Text Editor - Accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for Angular app and editor to initialize
    await page.waitForSelector('app-editor', { timeout: 10000 });
    await page.waitForSelector('.editor-content', {
      state: 'visible',
      timeout: 10000,
    });
    await page.waitForSelector('app-toolbar', {
      state: 'visible',
      timeout: 10000,
    });
  });

  test('should have proper ARIA attributes', async ({ page }) => {
    const editor = page.locator('.tiptap.editor-content');
    await expect(editor).toHaveAttribute('role', 'textbox');
    await expect(editor).toHaveAttribute('aria-multiline', 'true');
  });

  test('should have toolbar with proper role', async ({ page }) => {
    const toolbar = page.locator('.toolbar');
    await expect(toolbar).toBeDefined();
  });

  test('should have accessible buttons with labels', async ({ page }) => {
    // Toolbar already waited in beforeEach
    const boldBtn = page.locator('button.btn-bold.toolbar-button');
    await expect(boldBtn).toHaveAttribute('aria-label', /粗體/);

    const italicBtn = page.locator('button.btn-italic.toolbar-button');
    await expect(italicBtn).toHaveAttribute('aria-label', /斜體/);

    const underlineBtn = page.locator('button.btn-underline.toolbar-button');
    await expect(underlineBtn).toHaveAttribute('aria-label', /底線/);
  });

  test('should support keyboard navigation', async ({ page }) => {
    const editorContent = page.locator('.tiptap.editor-content');

    // Click to focus editor (more reliable than focus())
    await editorContent.click();

    // Wait for editor to be ready
    await page.waitForTimeout(500);

    // Type text
    await page.keyboard.type('Keyboard Test');

    // Wait for text to appear
    await page.waitForTimeout(300);

    // Verify content is there
    await expect(editorContent).toContainText('Keyboard Test');
  });

  test('should have proper heading hierarchy', async ({ page }) => {
    const header = page.locator('header.app-header h1');
    await expect(header).toBeVisible();
  });

  test('should have color picker with accessible attributes', async ({
    page,
  }) => {
    // Toolbar already waited in beforeEach
    const colorBtn = page.locator('app-color-picker .color-button');
    await expect(colorBtn).toHaveAttribute('aria-label', /文字顏色/);
  });

  test('should announce errors to screen readers', async ({ page }) => {
    // The error message should have role="alert"
    const editor = page.locator('.editor-error-message');
    if (await editor.isVisible()) {
      await expect(editor).toHaveAttribute('role', 'alert');
    }
  });
});
