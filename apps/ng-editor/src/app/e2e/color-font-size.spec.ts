import { test, expect } from '@playwright/test';

test.describe('Rich Text Editor - Color & Font Size', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    const editorContent = page.locator('.editor-content');
    await editorContent.click();
  });

  test('should open color picker', async ({ page }) => {
    await page.keyboard.type('Colored Text');

    const colorBtn = page.locator('app-color-picker button.color-button');
    await colorBtn.click();

    const colorPalette = page.locator('.color-palette');
    await expect(colorPalette).toBeVisible();
  });

  test('should select color from palette', async ({ page }) => {
    await page.keyboard.type('Red Text');
    await page.keyboard.press('Control+A');

    // Open color picker
    const colorBtn = page.locator('app-color-picker button.color-button');
    await colorBtn.click();

    // Click on a color swatch
    const colorSwatches = page.locator('.color-swatch');
    await colorSwatches.first().click();

    const colorPalette = page.locator('.color-palette');
    await expect(colorPalette).not.toBeVisible();
  });

  test('should open font size picker', async ({ page }) => {
    const fontSizeSelect = page.locator(
      'app-font-size-picker select.font-size-select',
    );
    await expect(fontSizeSelect).toBeVisible();
  });

  test('should change font size', async ({ page }) => {
    await page.keyboard.type('Large Text');
    await page.keyboard.press('Control+A');

    const fontSizeSelect = page.locator(
      'app-font-size-picker select.font-size-select',
    );
    await fontSizeSelect.selectOption('24px');

    // Verify option is selected
    await expect(fontSizeSelect).toHaveValue('24px');
  });
});
