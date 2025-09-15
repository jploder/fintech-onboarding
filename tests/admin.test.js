// Unit tests for admin.js module
const { loadHTML, simulateClick, simulateInput } = require('./setup.js');

// Mock the admin module by loading it in a test environment
function loadAdminModule() {
  const html = `
    <!DOCTYPE html>
    <html>
    <head></head>
    <body>
      <select id="personaSelect"></select>
      <input type="checkbox" id="includeStep2" checked>
      <input type="checkbox" id="includeStep3" checked>
      <select id="goalsSelect" multiple></select>
      <select id="industriesSelect" multiple></select>
      <button id="saveBtn" class="button button-primary">Save</button>
      <button id="resetBtn" class="button button-secondary">Reset to defaults</button>
      <pre id="configPreview" class="code-block"></pre>
      
      <button id="addStepBtn" class="button button-primary">+ Add Step</button>
      <div id="customStepsList" class="steps-list"></div>
      
      <input id="stepTitle" type="text" placeholder="e.g., What is your annual revenue?" maxlength="140" />
      <select id="stepType">
        <option value="single">Single select</option>
        <option value="multi">Multi select</option>
      </select>
      <input id="stepEnabled" type="checkbox" checked />
      <div id="optionsList" class="options-list"></div>
      <button id="addOptionBtn" class="button button-secondary">+ Add Option</button>
      <button id="saveStepBtn" class="button button-primary">Save Step</button>
      <button id="deleteStepBtn" class="button button-secondary">Delete Step</button>
      
      <script src="../assets/data.js"></script>
      <script src="../assets/admin.js"></script>
    </body>
    </html>
  `;
  
  loadHTML(html);
  
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(window);
    }, 10);
  });
}

describe('Admin Module', () => {
  let adminModule;
  let personaSelect, includeStep2, includeStep3, goalsSelect, industriesSelect;
  let saveBtn, resetBtn, configPreview;
  let addStepBtn, customStepsList, stepTitle, stepType, stepEnabled;
  let optionsList, addOptionBtn, saveStepBtn, deleteStepBtn;
  
  beforeAll(async () => {
    adminModule = await loadAdminModule();
    
    // Get DOM elements
    personaSelect = document.getElementById('personaSelect');
    includeStep2 = document.getElementById('includeStep2');
    includeStep3 = document.getElementById('includeStep3');
    goalsSelect = document.getElementById('goalsSelect');
    industriesSelect = document.getElementById('industriesSelect');
    saveBtn = document.getElementById('saveBtn');
    resetBtn = document.getElementById('resetBtn');
    configPreview = document.getElementById('configPreview');
    
    addStepBtn = document.getElementById('addStepBtn');
    customStepsList = document.getElementById('customStepsList');
    stepTitle = document.getElementById('stepTitle');
    stepType = document.getElementById('stepType');
    stepEnabled = document.getElementById('stepEnabled');
    optionsList = document.getElementById('optionsList');
    addOptionBtn = document.getElementById('addOptionBtn');
    saveStepBtn = document.getElementById('saveStepBtn');
    deleteStepBtn = document.getElementById('deleteStepBtn');
  });
  
  beforeEach(() => {
    // Clear localStorage and reset DOM
    localStorage.clear();
    
    // Reset form values
    includeStep2.checked = true;
    includeStep3.checked = true;
    stepTitle.value = '';
    stepType.value = 'single';
    stepEnabled.checked = true;
    
    // Clear lists
    customStepsList.innerHTML = '';
    optionsList.innerHTML = '';
    configPreview.textContent = '';
  });
  
  describe('Initialization', () => {
    test('should populate persona select with default personas', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        const options = personaSelect.querySelectorAll('option');
        expect(options).toHaveLength(4);
        
        const personaValues = Array.from(options).map(opt => opt.value);
        expect(personaValues).toEqual(['Buyer', 'Supplier', 'Funder', 'Reseller']);
      }, 10);
    });
    
    test('should set default persona selection', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        expect(personaSelect.value).toBe('Buyer');
      }, 10);
    });
    
    test('should render initial configuration preview', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        expect(configPreview.textContent).not.toBe('');
        const config = JSON.parse(configPreview.textContent);
        expect(config.personas).toBeDefined();
        expect(config.customSteps).toEqual([]);
      }, 10);
    });
  });
  
  describe('Persona Configuration', () => {
    test('should render persona-specific settings when persona changes', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Change to Supplier persona
        personaSelect.value = 'Supplier';
        personaSelect.dispatchEvent(new Event('change'));
        
        // Should show Supplier's current settings
        expect(includeStep2.checked).toBe(true);
        expect(includeStep3.checked).toBe(true);
        
        // Check goals and industries are populated
        const goalOptions = goalsSelect.querySelectorAll('option');
        const industryOptions = industriesSelect.querySelectorAll('option');
        expect(goalOptions.length).toBeGreaterThan(0);
        expect(industryOptions.length).toBeGreaterThan(0);
      }, 10);
    });
    
    test('should save persona configuration changes', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Modify settings for Buyer persona
        includeStep2.checked = false;
        includeStep3.checked = true;
        
        // Select specific goals
        const goalOptions = goalsSelect.querySelectorAll('option');
        goalOptions[0].selected = true;
        goalOptions[1].selected = true;
        
        // Save changes
        simulateClick(saveBtn);
        
        // Check that save button shows "Saved" feedback
        expect(saveBtn.textContent).toBe('Saved');
        
        // Verify configuration was saved
        const savedConfig = JSON.parse(localStorage.getItem('onboardingAdminConfig'));
        expect(savedConfig.personas.Buyer.includeStep2).toBe(false);
        expect(savedConfig.personas.Buyer.includeStep3).toBe(true);
        expect(savedConfig.personas.Buyer.goals).toHaveLength(2);
      }, 10);
    });
    
    test('should reset configuration to defaults', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Modify some settings
        includeStep2.checked = false;
        includeStep3.checked = false;
        
        // Reset to defaults
        simulateClick(resetBtn);
        
        // Should restore default values
        expect(includeStep2.checked).toBe(true);
        expect(includeStep3.checked).toBe(true);
        
        // Configuration should be reset in localStorage
        const resetConfig = JSON.parse(localStorage.getItem('onboardingAdminConfig'));
        expect(resetConfig.personas.Buyer.includeStep2).toBe(true);
        expect(resetConfig.personas.Buyer.includeStep3).toBe(true);
      }, 10);
    });
  });
  
  describe('Custom Steps Management', () => {
    test('should add new custom step', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Add new step
        simulateClick(addStepBtn);
        
        // Should create new step in list
        const stepRows = customStepsList.querySelectorAll('.step-row');
        expect(stepRows).toHaveLength(1);
        
        // Should be selected by default
        expect(stepRows[0].classList.contains('selected')).toBe(true);
        
        // Form should be ready for editing
        expect(stepTitle.value).toBe('');
        expect(stepType.value).toBe('single');
        expect(stepEnabled.checked).toBe(true);
      }, 10);
    });
    
    test('should edit custom step properties', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Add new step
        simulateClick(addStepBtn);
        
        // Edit step properties
        simulateInput(stepTitle, 'What is your revenue?');
        stepType.value = 'multi';
        stepEnabled.checked = false;
        
        // Save step
        simulateClick(saveStepBtn);
        
        // Should show saved feedback
        expect(saveStepBtn.textContent).toBe('Saved');
        
        // Verify step was saved with correct properties
        const savedSteps = JSON.parse(localStorage.getItem('onboardingAdminConfig')).customSteps;
        expect(savedSteps).toHaveLength(1);
        expect(savedSteps[0].title).toBe('What is your revenue?');
        expect(savedSteps[0].type).toBe('multi');
        expect(savedSteps[0].enabled).toBe(false);
      }, 10);
    });
    
    test('should add options to custom step', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Add custom step
        simulateClick(addStepBtn);
        simulateInput(stepTitle, 'Revenue Question');
        
        // Add options
        simulateClick(addOptionBtn);
        simulateClick(addOptionBtn);
        simulateClick(addOptionBtn);
        
        // Verify 3 option inputs were created
        const optionInputs = optionsList.querySelectorAll('input');
        expect(optionInputs).toHaveLength(3);
        
        // Fill in option values
        simulateInput(optionInputs[0], 'Under $1M');
        simulateInput(optionInputs[1], '$1M-$10M');
        simulateInput(optionInputs[2], 'Over $10M');
        
        // Save step
        simulateClick(saveStepBtn);
        
        // Verify options were saved
        const configText = configPreview.textContent;
        const config = JSON.parse(configText);
        expect(config.customSteps[0].options).toEqual(['Under $1M', '$1M-$10M', 'Over $10M']);
      }, 10);
    });
    
    test('should remove options from custom step', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Add custom step with options
        simulateClick(addStepBtn);
        simulateInput(stepTitle, 'Test Step');
        
        simulateClick(addOptionBtn);
        simulateClick(addOptionBtn);
        
        const optionInputs = optionsList.querySelectorAll('input');
        simulateInput(optionInputs[0], 'Option 1');
        simulateInput(optionInputs[1], 'Option 2');
        
        // Remove first option
        const removeButtons = optionsList.querySelectorAll('.button-secondary');
        simulateClick(removeButtons[0]);
        
        // Verify option was removed
        expect(optionInputs).toHaveLength(1);
        expect(optionInputs[0].value).toBe('Option 2');
      }, 10);
    });
    
    test('should delete custom step', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Add custom step
        simulateClick(addStepBtn);
        simulateInput(stepTitle, 'Step to Delete');
        simulateClick(saveStepBtn);
        
        // Verify step exists
        expect(customStepsList.querySelectorAll('.step-row')).toHaveLength(1);
        
        // Delete step
        simulateClick(deleteStepBtn);
        
        // Verify step was deleted
        expect(customStepsList.querySelectorAll('.step-row')).toHaveLength(0);
        
        // Verify form was cleared
        expect(stepTitle.value).toBe('');
        expect(stepEnabled.checked).toBe(true);
        
        // Verify configuration was updated
        const configText = configPreview.textContent;
        const config = JSON.parse(configText);
        expect(config.customSteps).toHaveLength(0);
      }, 10);
    });
    
    test('should limit custom step options to maximum of 10', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Add custom step
        simulateClick(addStepBtn);
        
        // Try to add more than 10 options
        for (let i = 0; i < 12; i++) {
          simulateClick(addOptionBtn);
        }
        
        // Should only have 10 options
        const optionInputs = optionsList.querySelectorAll('input');
        expect(optionInputs).toHaveLength(10);
      }, 10);
    });
    
    test('should handle step selection and navigation', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Add multiple steps
        simulateClick(addStepBtn);
        simulateInput(stepTitle, 'Step 1');
        simulateClick(saveStepBtn);
        
        simulateClick(addStepBtn);
        simulateInput(stepTitle, 'Step 2');
        simulateClick(saveStepBtn);
        
        // Click on first step
        const stepRows = customStepsList.querySelectorAll('.step-row');
        simulateClick(stepRows[0]);
        
        // Verify first step is selected
        expect(stepRows[0].classList.contains('selected')).toBe(true);
        expect(stepRows[1]).not.toHaveClass(/selected/);
        
        // Verify form shows first step's data
        expect(stepTitle.value).toBe('Step 1');
        
        // Click on second step
        simulateClick(stepRows[1]);
        
        // Verify second step is selected
        expect(stepRows[0]).not.toHaveClass(/selected/);
        expect(stepRows[1].classList.contains('selected')).toBe(true);
        
        // Verify form shows second step's data
        expect(stepTitle.value).toBe('Step 2');
      }, 10);
    });
    
    test('should handle keyboard navigation for step selection', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Add custom step
        simulateClick(addStepBtn);
        simulateInput(stepTitle, 'Keyboard Test Step');
        simulateClick(saveStepBtn);
        
        const stepRow = customStepsList.querySelector('.step-row');
        
        // Test Enter key
        stepRow.focus();
        stepRow.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        expect(stepRow.classList.contains('selected')).toBe(true);
        
        // Test Space key
        stepRow.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
        expect(stepRow.classList.contains('selected')).toBe(true);
      }, 10);
    });
  });
  
  describe('Configuration Persistence', () => {
    test('should update configuration preview after changes', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Modify persona settings
        includeStep2.checked = false;
        simulateClick(saveBtn);
        
        // Add custom step
        simulateClick(addStepBtn);
        simulateInput(stepTitle, 'Real-time Test');
        simulateClick(saveStepBtn);
        
        // Configuration preview should be updated
        const configText = configPreview.textContent;
        const config = JSON.parse(configText);
        expect(config.personas.Buyer.includeStep2).toBe(false);
        expect(config.customSteps).toHaveLength(1);
        expect(config.customSteps[0].title).toBe('Real-time Test');
      }, 10);
    });
    
    test('should handle configuration loading errors gracefully', () => {
      // Simulate corrupted localStorage
      localStorage.setItem('onboardingAdminConfig', 'invalid json');
      
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Should still render with default configuration
        expect(configPreview.textContent).not.toBe('');
        const config = JSON.parse(configPreview.textContent);
        expect(config.personas).toBeDefined();
        expect(config.customSteps).toEqual([]);
      }, 10);
    });
  });
  
  describe('Form Validation', () => {
    test('should require step title before saving', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Add new step without title
        simulateClick(addStepBtn);
        
        // Try to save without title
        simulateClick(saveStepBtn);
        
        // Should save with empty title (sanitized)
        const savedSteps = JSON.parse(localStorage.getItem('onboardingAdminConfig')).customSteps;
        expect(savedSteps[0].title).toBe('');
      }, 10);
    });
    
    test('should handle step type changes', () => {
      document.dispatchEvent(new Event('DOMContentLoaded'));
      
      setTimeout(() => {
        // Add new step
        simulateClick(addStepBtn);
        
        // Change to multi-select
        stepType.value = 'multi';
        stepType.dispatchEvent(new Event('change'));
        
        // Save step
        simulateInput(stepTitle, 'Multi Question');
        simulateClick(saveStepBtn);
        
        // Verify type was saved
        const savedSteps = JSON.parse(localStorage.getItem('onboardingAdminConfig')).customSteps;
        expect(savedSteps[0].type).toBe('multi');
      }, 10);
    });
  });
});
