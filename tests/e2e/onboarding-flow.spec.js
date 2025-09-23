// End-to-end tests for onboarding flow
const { test, expect } = require('@playwright/test');

test.describe('Onboarding Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage before each test
    await page.goto('/pages/onboarding.html');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('should complete onboarding flow for Buyer persona', async ({ page }) => {
    // Navigate to onboarding
    await page.goto('/pages/onboarding.html');
    
    // Step 1: Select persona
    await expect(page.locator('h2')).toContainText('How would you describe yourself?');
    await page.locator('.card-option').filter({ hasText: 'Buyer' }).click();
    await expect(page.locator('#nextBtn')).toBeEnabled();
    
    // Step 2: Select goals
    await page.locator('#nextBtn').click();
    await expect(page.locator('h2')).toContainText('What are you looking to achieve?');
    
    // Select multiple goals
    await page.locator('.card-option').filter({ hasText: 'Free up working capital' }).click();
    await page.locator('.card-option').filter({ hasText: 'Extend payment terms' }).click();
    await expect(page.locator('#nextBtn')).toBeEnabled();
    
    // Step 3: Select industry
    await page.locator('#nextBtn').click();
    await expect(page.locator('h2')).toContainText('What is your industry?');
    
    await page.locator('.card-option').filter({ hasText: 'Technology' }).click();
    await expect(page.locator('#nextBtn')).toBeEnabled();
    
    // Complete onboarding
    await page.locator('#nextBtn').click();
    await expect(page.locator('h2')).toContainText("You're all set!");
    
    // Verify progress is complete
    await expect(page.locator('#progressBar')).toHaveCSS('width', '100%');
    await expect(page.locator('#progressLabel')).toContainText('Completed');
  });

  test('should complete onboarding flow for Supplier persona', async ({ page }) => {
    await page.goto('/pages/onboarding.html');
    
    // Select Supplier persona
    await page.locator('.card-option').filter({ hasText: 'Supplier' }).click();
    await page.locator('#nextBtn').click();
    
    // Select goals
    await page.locator('.card-option').filter({ hasText: 'Get paid early' }).click();
    await page.locator('#nextBtn').click();
    
    // Select industry
    await page.locator('.card-option').filter({ hasText: 'Manufacturing' }).click();
    await page.locator('#nextBtn').click();
    
    // Verify completion
    await expect(page.locator('h2')).toContainText("You're all set!");
  });

  test('should handle navigation between steps', async ({ page }) => {
    await page.goto('/pages/onboarding.html');
    
    // Select persona and go to next step
    await page.locator('.card-option').filter({ hasText: 'Buyer' }).click();
    await page.locator('#nextBtn').click();
    
    // Go back to persona step
    await page.locator('#backBtn').click();
    await expect(page.locator('h2')).toContainText('How would you describe yourself?');
    
    // Verify persona selection is maintained
    await expect(page.locator('.card-option').filter({ hasText: 'Buyer' })).toHaveClass(/selected/);
    
    // Go forward again
    await page.locator('#nextBtn').click();
    await expect(page.locator('h2')).toContainText('What are you looking to achieve?');
  });

  test('should update progress indicators correctly', async ({ page }) => {
    await page.goto('/pages/onboarding.html');
    
    // Initial state
    await expect(page.locator('#progressLabel')).toContainText('Step 1 of 3');
    await expect(page.locator('#progressRemaining')).toContainText('2 steps remaining');
    await expect(page.locator('#progressBar')).toHaveCSS('width', '33%');
    
    // After persona selection
    await page.locator('.card-option').filter({ hasText: 'Buyer' }).click();
    await page.locator('#nextBtn').click();
    
    await expect(page.locator('#progressLabel')).toContainText('Step 2 of 3');
    await expect(page.locator('#progressRemaining')).toContainText('1 step remaining');
    await expect(page.locator('#progressBar')).toHaveCSS('width', '67%');
    
    // After goals selection
    await page.locator('.card-option').filter({ hasText: 'Free up working capital' }).click();
    await page.locator('#nextBtn').click();
    
    await expect(page.locator('#progressLabel')).toContainText('Step 3 of 3');
    await expect(page.locator('#progressRemaining')).toContainText('0 steps remaining');
    await expect(page.locator('#progressBar')).toHaveCSS('width', '100%');
  });

  test('should handle keyboard navigation', async ({ page }) => {
    await page.goto('/pages/onboarding.html');
    
    // Focus first persona card
    await page.locator('.card-option').first().focus();
    
    // Navigate with arrow keys
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    
    // Should select the second persona
    await expect(page.locator('#nextBtn')).toBeEnabled();
  });

  test('should validate required selections', async ({ page }) => {
    await page.goto('/pages/onboarding.html');
    
    // Try to proceed without selecting persona
    await expect(page.locator('#nextBtn')).toBeDisabled();
    
    // Select persona
    await page.locator('.card-option').filter({ hasText: 'Buyer' }).click();
    await page.locator('#nextBtn').click();
    
    // Try to proceed without selecting goals
    await expect(page.locator('#nextBtn')).toBeDisabled();
    
    // Select goal
    await page.locator('.card-option').filter({ hasText: 'Free up working capital' }).click();
    await expect(page.locator('#nextBtn')).toBeEnabled();
  });

  test('should maintain state during navigation', async ({ page }) => {
    await page.goto('/onboarding.html');
    
    // Select persona
    await page.locator('.card-option').filter({ hasText: 'Buyer' }).click();
    await page.locator('#nextBtn').click();
    
    // Select goals
    await page.locator('.card-option').filter({ hasText: 'Free up working capital' }).click();
    await page.locator('.card-option').filter({ hasText: 'Extend payment terms' }).click();
    await page.locator('#nextBtn').click();
    
    // Go back to goals
    await page.locator('#backBtn').click();
    
    // Verify goals are still selected
    await expect(page.locator('.card-option').filter({ hasText: 'Free up working capital' })).toHaveClass(/selected/);
    await expect(page.locator('.card-option').filter({ hasText: 'Extend payment terms' })).toHaveClass(/selected/);
  });

  test('should handle mobile viewport correctly', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/onboarding.html');
    
    // Verify responsive layout
    await expect(page.locator('.onboarding-card')).toBeVisible();
    await expect(page.locator('.cards')).toBeVisible();
    
    // Complete flow on mobile
    await page.locator('.card-option').filter({ hasText: 'Buyer' }).click();
    await page.locator('#nextBtn').click();
    
    await page.locator('.card-option').filter({ hasText: 'Free up working capital' }).click();
    await page.locator('#nextBtn').click();
    
    await page.locator('.card-option').filter({ hasText: 'Technology' }).click();
    await page.locator('#nextBtn').click();
    
    await expect(page.locator('h2')).toContainText("You're all set!");
  });

  test('should display completion summary with answers', async ({ page }) => {
    await page.goto('/onboarding.html');
    
    // Complete onboarding
    await page.locator('.card-option').filter({ hasText: 'Supplier' }).click();
    await page.locator('#nextBtn').click();
    
    await page.locator('.card-option').filter({ hasText: 'Get paid early' }).click();
    await page.locator('#nextBtn').click();
    
    await page.locator('.card-option').filter({ hasText: 'Healthcare' }).click();
    await page.locator('#nextBtn').click();
    
    // Verify completion summary
    await expect(page.locator('h2')).toContainText("You're all set!");
    await expect(page.locator('p')).toContainText('Thanks for sharing');
    
    // Verify answers are displayed
    const summaryText = await page.locator('.code-block').textContent();
    expect(summaryText).toContain('Supplier');
    expect(summaryText).toContain('Get paid early');
    expect(summaryText).toContain('Healthcare');
  });
});



