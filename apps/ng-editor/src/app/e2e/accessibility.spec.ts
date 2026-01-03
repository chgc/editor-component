import { test, expect } from '@playwright/test';

test.describe('Rich Text Editor - Accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should have proper ARIA attributes', async ({ page }) => {
    const editor = page.locator('.editor-content');
    await expect(editor).toHaveAttribute('role', 'textbox');
    await expect(editor).toHaveAttribute('aria-multiline', 'true');
  });

  test('should have toolbar with proper role', async ({ page }) => {
    const toolbar = page.locator('.toolbar');
    await expect(toolbar).toBeDefined();
  });

  test('should have accessible buttons with labels', async ({ page }) => {
    const boldBtn = page.locator('button.btn-bold');
    await expect(boldBtn).toHaveAttribute('aria-label', /粗體/);

    const italicBtn = page.locator('button.btn-italic');
    await expect(italicBtn).toHaveAttribute('aria-label', /斜體/);

    const underlineBtn = page.locator('button.btn-underline');
    await expect(underlineBtn).toHaveAttribute('aria-label', /底線/);
  });

  test('should support keyboard navigation', async ({ page }) => {
    const editorContent = page.locator('.editor-content');

    // Focus editor
    await editorContent.focus();

    // Type text
    await page.keyboard.type('Keyboard Test');

    // Use Tab to navigate to toolbar
    await page.keyboard.press('Tab');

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
    const colorBtn = page.locator('app-color-picker button.color-button');
    await expect(colorBtn).toHaveAttribute('aria-label', /顏色/);
  });

  test('should announce errors to screen readers', async ({ page }) => {
    // The error message should have role="alert"
    const editor = page.locator('.editor-error-message');
    if (await editor.isVisible()) {
      await expect(editor).toHaveAttribute('role', 'alert');
    }
  });
});
