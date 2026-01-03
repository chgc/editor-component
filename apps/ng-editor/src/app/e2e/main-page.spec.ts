import { test, expect } from '@playwright/test';

test.describe('Rich Text Editor - Main Page', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to main page
    await page.goto('/');
  });

  test('should display editor with header and footer', async ({ page }) => {
    // Check header
    const header = page.locator('header.app-header');
    await expect(header).toBeVisible();

    const title = page.locator('header.app-header h1');
    await expect(title).toContainText('Rich Text Editor');

    // Check footer
    const footer = page.locator('footer.app-footer');
    await expect(footer).toBeVisible();

    // Check main editor
    const editor = page.locator('app-editor');
    await expect(editor).toBeVisible();
  });

  test('should focus editor and accept text input', async ({ page }) => {
    const editorContent = page.locator('.editor-content');
    await editorContent.click();

    // Type some text
    await page.keyboard.type('Hello, Rich Text Editor!');

    // Verify text appears in editor
    await expect(editorContent).toContainText('Hello, Rich Text Editor!');
  });

  test('should display character and word count', async ({ page }) => {
    const editorContent = page.locator('.editor-content');
    await editorContent.click();

    // Type text
    await page.keyboard.type('Hello World');

    // Check status bar
    const statusBar = page.locator('.editor-status-bar');
    await expect(statusBar).toBeVisible();

    const charCount = page.locator('.character-count');
    await expect(charCount).toContainText('11');

    const wordCount = page.locator('.word-count');
    await expect(wordCount).toContainText('2');
  });
});
