// End-to-end tests for admin management
const { test, expect } = require('@playwright/test');

test.describe('Admin Management', () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage and navigate to admin
    await page.goto('/pages/admin.html');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('should load admin interface with default configuration', async ({ page }) => {
    await page.goto('/pages/admin.html');
    
    // Verify admin interface loads
    await expect(page.locator('h1')).toContainText('Admin: Onboarding Paths');
    
    // Verify persona selector is populated
    const personaOptions = await page.locator('#personaSelect option').allTextContents();
    expect(personaOptions).toEqual(['Buyer', 'Supplier', 'Funder', 'Reseller']);
    
    // Verify default persona is selected
    await expect(page.locator('#personaSelect')).toHaveValue('Buyer');
    
    // Verify default settings are checked
    await expect(page.locator('#includeStep2')).toBeChecked();
    await expect(page.locator('#includeStep3')).toBeChecked();
    
    // Verify configuration preview is displayed
    await expect(page.locator('#configPreview')).toBeVisible();
    const configText = await page.locator('#configPreview').textContent();
    expect(configText).toContain('Buyer');
    expect(configText).toContain('includeStep2');
  });

  test('should configure persona-specific settings', async ({ page }) => {
    await page.goto('/pages/admin.html');
    
    // Select Supplier persona
    await page.locator('#personaSelect').selectOption('Supplier');
    
    // Modify settings
    await page.locator('#includeStep2').uncheck();
    await page.locator('#includeStep3').check();
    
    // Select specific goals
    await page.locator('#goalsSelect option').filter({ hasText: 'Get paid early' }).click();
    await page.locator('#goalsSelect option').filter({ hasText: 'AP Automation' }).click();
    
    // Select specific industries
    await page.locator('#industriesSelect option').filter({ hasText: 'Healthcare' }).click();
    await page.locator('#industriesSelect option').filter({ hasText: 'Manufacturing' }).click();
    
    // Save changes
    await page.locator('#saveBtn').click();
    
    // Verify save feedback
    await expect(page.locator('#saveBtn')).toContainText('Saved');
    
    // Verify configuration was saved
    const configText = await page.locator('#configPreview').textContent();
    const config = JSON.parse(configText);
    expect(config.personas.Supplier.includeStep2).toBe(false);
    expect(config.personas.Supplier.includeStep3).toBe(true);
    expect(config.personas.Supplier.goals).toContain('Get paid early');
    expect(config.personas.Supplier.goals).toContain('AP Automation');
    expect(config.personas.Supplier.industries).toContain('Healthcare');
    expect(config.personas.Supplier.industries).toContain('Manufacturing');
  });

  test('should reset configuration to defaults', async ({ page }) => {
    await page.goto('/pages/admin.html');
    
    // Modify some settings first
    await page.locator('#includeStep2').uncheck();
    await page.locator('#includeStep3').uncheck();
    
    // Reset to defaults
    await page.locator('#resetBtn').click();
    
    // Verify settings are restored
    await expect(page.locator('#includeStep2')).toBeChecked();
    await expect(page.locator('#includeStep3')).toBeChecked();
    
    // Verify configuration was reset
    const configText = await page.locator('#configPreview').textContent();
    const config = JSON.parse(configText);
    expect(config.personas.Buyer.includeStep2).toBe(true);
    expect(config.personas.Buyer.includeStep3).toBe(true);
  });

  test('should add custom step', async ({ page }) => {
    await page.goto('/pages/admin.html');
    
    // Add new custom step
    await page.locator('#addStepBtn').click();
    
    // Verify step was added to list
    await expect(page.locator('.step-row')).toHaveCount(1);
    
    // Verify step is selected by default
    await expect(page.locator('.step-row').first()).toHaveClass(/selected/);
    
    // Fill in step details
    await page.locator('#stepTitle').fill('What is your annual revenue?');
    await page.locator('#stepType').selectOption('single');
    await page.locator('#stepEnabled').check();
    
    // Save step
    await page.locator('#saveStepBtn').click();
    
    // Verify save feedback
    await expect(page.locator('#saveStepBtn')).toContainText('Saved');
    
    // Verify step was saved
    const configText = await page.locator('#configPreview').textContent();
    const config = JSON.parse(configText);
    expect(config.customSteps).toHaveLength(1);
    expect(config.customSteps[0].title).toBe('What is your annual revenue?');
    expect(config.customSteps[0].type).toBe('single');
    expect(config.customSteps[0].enabled).toBe(true);
  });

  test('should edit custom step', async ({ page }) => {
    await page.goto('/pages/admin.html');
    
    // Add custom step
    await page.locator('#addStepBtn').click();
    await page.locator('#stepTitle').fill('Original Title');
    await page.locator('#saveStepBtn').click();
    
    // Edit the step
    await page.locator('#stepTitle').fill('Updated Title');
    await page.locator('#stepType').selectOption('multi');
    await page.locator('#stepEnabled').uncheck();
    
    // Save changes
    await page.locator('#saveStepBtn').click();
    
    // Verify changes were saved
    const configText = await page.locator('#configPreview').textContent();
    const config = JSON.parse(configText);
    expect(config.customSteps[0].title).toBe('Updated Title');
    expect(config.customSteps[0].type).toBe('multi');
    expect(config.customSteps[0].enabled).toBe(false);
  });

  test('should add options to custom step', async ({ page }) => {
    await page.goto('/pages/admin.html');
    
    // Add custom step
    await page.locator('#addStepBtn').click();
    await page.locator('#stepTitle').fill('Revenue Question');
    
    // Add options
    await page.locator('#addOptionBtn').click();
    await page.locator('#addOptionBtn').click();
    await page.locator('#addOptionBtn').click();
    
    // Verify 3 option inputs were created
    const optionInputs = page.locator('#optionsList input');
    await expect(optionInputs).toHaveCount(3);
    
    // Fill in option values
    await optionInputs.nth(0).fill('Under $1M');
    await optionInputs.nth(1).fill('$1M-$10M');
    await optionInputs.nth(2).fill('Over $10M');
    
    // Save step
    await page.locator('#saveStepBtn').click();
    
    // Verify options were saved
    const configText = await page.locator('#configPreview').textContent();
    const config = JSON.parse(configText);
    expect(config.customSteps[0].options).toEqual(['Under $1M', '$1M-$10M', 'Over $10M']);
  });

  test('should remove options from custom step', async ({ page }) => {
    await page.goto('/pages/admin.html');
    
    // Add custom step with options
    await page.locator('#addStepBtn').click();
    await page.locator('#stepTitle').fill('Test Step');
    
    await page.locator('#addOptionBtn').click();
    await page.locator('#addOptionBtn').click();
    
    const optionInputs = page.locator('#optionsList input');
    await optionInputs.nth(0).fill('Option 1');
    await optionInputs.nth(1).fill('Option 2');
    
    // Remove first option
    const removeButtons = page.locator('#optionsList .button-secondary');
    await removeButtons.first().click();
    
    // Verify option was removed
    await expect(optionInputs).toHaveCount(1);
    await expect(optionInputs.first()).toHaveValue('Option 2');
  });

  test('should delete custom step', async ({ page }) => {
    await page.goto('/pages/admin.html');
    
    // Add custom step
    await page.locator('#addStepBtn').click();
    await page.locator('#stepTitle').fill('Step to Delete');
    await page.locator('#saveStepBtn').click();
    
    // Verify step exists
    await expect(page.locator('.step-row')).toHaveCount(1);
    
    // Delete step
    await page.locator('#deleteStepBtn').click();
    
    // Verify step was deleted
    await expect(page.locator('.step-row')).toHaveCount(0);
    
    // Verify form was cleared
    await expect(page.locator('#stepTitle')).toHaveValue('');
    await expect(page.locator('#stepEnabled')).toBeChecked();
    
    // Verify configuration was updated
    const configText = await page.locator('#configPreview').textContent();
    const config = JSON.parse(configText);
    expect(config.customSteps).toHaveLength(0);
  });

  test('should limit custom step options to maximum of 10', async ({ page }) => {
    await page.goto('/pages/admin.html');
    
    // Add custom step
    await page.locator('#addStepBtn').click();
    
    // Try to add more than 10 options
    for (let i = 0; i < 12; i++) {
      await page.locator('#addOptionBtn').click();
    }
    
    // Should only have 10 options
    const optionInputs = page.locator('#optionsList input');
    await expect(optionInputs).toHaveCount(10);
  });

  test('should handle step selection and navigation', async ({ page }) => {
    await page.goto('/pages/admin.html');
    
    // Add multiple steps
    await page.locator('#addStepBtn').click();
    await page.locator('#stepTitle').fill('Step 1');
    await page.locator('#saveStepBtn').click();
    
    await page.locator('#addStepBtn').click();
    await page.locator('#stepTitle').fill('Step 2');
    await page.locator('#saveStepBtn').click();
    
    // Click on first step
    const stepRows = page.locator('.step-row');
    await stepRows.first().click();
    
    // Verify first step is selected
    await expect(stepRows.first()).toHaveClass(/selected/);
    await expect(stepRows.nth(1)).not.toHaveClass(/selected/);
    
    // Verify form shows first step's data
    await expect(page.locator('#stepTitle')).toHaveValue('Step 1');
    
    // Click on second step
    await stepRows.nth(1).click();
    
    // Verify second step is selected
    await expect(stepRows.first()).not.toHaveClass(/selected/);
    await expect(stepRows.nth(1)).toHaveClass(/selected/);
    
    // Verify form shows second step's data
    await expect(page.locator('#stepTitle')).toHaveValue('Step 2');
  });

  test('should handle keyboard navigation for step selection', async ({ page }) => {
    await page.goto('/pages/admin.html');
    
    // Add custom step
    await page.locator('#addStepBtn').click();
    await page.locator('#stepTitle').fill('Keyboard Test Step');
    await page.locator('#saveStepBtn').click();
    
    const stepRow = page.locator('.step-row').first();
    
    // Test Enter key
    await stepRow.focus();
    await page.keyboard.press('Enter');
    await expect(stepRow).toHaveClass(/selected/);
    
    // Test Space key
    await page.keyboard.press(' ');
    await expect(stepRow).toHaveClass(/selected/);
  });

  test('should sanitize step data before saving', async ({ page }) => {
    await page.goto('/pages/admin.html');
    
    // Add custom step
    await page.locator('#addStepBtn').click();
    
    // Set invalid data
    await page.locator('#stepTitle').fill('A'.repeat(200)); // Too long
    await page.locator('#stepType').selectOption('invalid');
    
    // Add empty options
    await page.locator('#addOptionBtn').click();
    await page.locator('#addOptionBtn').click();
    
    const optionInputs = page.locator('#optionsList input');
    await optionInputs.nth(0).fill(''); // Empty option
    await optionInputs.nth(1).fill('Valid Option');
    
    // Save step
    await page.locator('#saveStepBtn').click();
    
    // Verify data was sanitized
    const configText = await page.locator('#configPreview').textContent();
    const config = JSON.parse(configText);
    expect(config.customSteps[0].title).toHaveLength(140); // Truncated
    expect(config.customSteps[0].type).toBe('single'); // Defaulted
    expect(config.customSteps[0].options).toEqual(['Valid Option']); // Empty removed
  });

  test('should update configuration preview in real-time', async ({ page }) => {
    await page.goto('/pages/admin.html');
    
    // Modify persona settings
    await page.locator('#includeStep2').uncheck();
    await page.locator('#saveBtn').click();
    
    // Add custom step
    await page.locator('#addStepBtn').click();
    await page.locator('#stepTitle').fill('Real-time Test');
    await page.locator('#saveStepBtn').click();
    
    // Configuration preview should be updated
    const configText = await page.locator('#configPreview').textContent();
    const config = JSON.parse(configText);
    expect(config.personas.Buyer.includeStep2).toBe(false);
    expect(config.customSteps).toHaveLength(1);
    expect(config.customSteps[0].title).toBe('Real-time Test');
  });

  test('should handle configuration loading errors gracefully', async ({ page }) => {
    // Simulate corrupted localStorage
    await page.goto('/pages/admin.html');
    await page.evaluate(() => {
      localStorage.setItem('onboardingAdminConfig', 'invalid json');
    });
    await page.reload();
    
    // Should still render with default configuration
    await expect(page.locator('#configPreview')).toBeVisible();
    const configText = await page.locator('#configPreview').textContent();
    const config = JSON.parse(configText);
    expect(config.personas).toBeDefined();
    expect(config.customSteps).toEqual([]);
  });
});



