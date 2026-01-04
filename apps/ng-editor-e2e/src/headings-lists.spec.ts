import { test, expect } from '@playwright/test';

test.describe('Rich Text Editor - Headings & Lists', () => {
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
  });

  test('should create heading 1', async ({ page }) => {
    await page.keyboard.type('My Title');
    await page.keyboard.press('Control+A');

    // Select H1 from heading dropdown
    const headingSelect = page.locator('.toolbar-select');
    await headingSelect.selectOption('1');

    // Verify heading is applied
    const h1 = page.locator('.tiptap.editor-content h1');
    await expect(h1).toContainText('My Title');
  });

  test('should create heading 2', async ({ page }) => {
    await page.keyboard.type('Subtitle');
    await page.keyboard.press('Control+A');

    const headingSelect = page.locator('.toolbar-select');
    await headingSelect.selectOption('2');

    const h2 = page.locator('.tiptap.editor-content h2');
    await expect(h2).toContainText('Subtitle');
  });

  test('should create heading 3', async ({ page }) => {
    await page.keyboard.type('Section');
    await page.keyboard.press('Control+A');

    const headingSelect = page.locator('.toolbar-select');
    await headingSelect.selectOption('3');

    const h3 = page.locator('.tiptap.editor-content h3');
    await expect(h3).toContainText('Section');
  });

  test('should create bullet list', async ({ page }) => {
    // Type first item
    await page.keyboard.type('Item 1');
    await page.keyboard.press('Enter');

    // Click bullet list button
    const bulletBtn = page.locator('.toolbar-group button:has-text("•")');
    await bulletBtn.click();

    // Verify bullet list
    const bulletList = page.locator('.tiptap.editor-content ul');
    await expect(bulletList).toBeVisible();
  });

  test('should create ordered list', async ({ page }) => {
    await page.keyboard.type('First item');
    await page.keyboard.press('Enter');

    // Click ordered list button
    const orderedBtn = page.locator('.toolbar-group button:has-text("1.")');
    await orderedBtn.click();

    // Verify ordered list
    const orderedList = page.locator('.tiptap.editor-content ol');
    await expect(orderedList).toBeVisible();
  });

  test('should toggle bullet list on and off', async ({ page }) => {
    await page.keyboard.type('List item');

    const bulletBtn = page.locator('.toolbar-group button:has-text("•")');

    // Turn on bullet list
    await bulletBtn.click();
    await expect(bulletBtn).toHaveClass(/active/);

    // Turn off bullet list
    await bulletBtn.click();
    await expect(bulletBtn).not.toHaveClass(/active/);
  });
});
