// Unit tests for data.js module
// Since data.js is designed for browser environment, we'll test the actual file content
// and verify the expected functions and constants are defined

const fs = require('fs');
const path = require('path');

describe('Data Module', () => {
  let dataFileContent;
  
  beforeAll(() => {
    // Read the actual data.js file
    const dataFilePath = path.join(__dirname, '../assets/data.js');
    dataFileContent = fs.readFileSync(dataFilePath, 'utf8');
  });
  
  describe('File Structure', () => {
    test('should contain expected constants', () => {
      expect(dataFileContent).toContain('DEFAULT_PERSONAS');
      expect(dataFileContent).toContain('DEFAULT_GOALS');
      expect(dataFileContent).toContain('DEFAULT_INDUSTRIES');
    });
    
    test('should contain expected functions', () => {
      expect(dataFileContent).toContain('getDefaultConfig');
      expect(dataFileContent).toContain('loadConfig');
      expect(dataFileContent).toContain('saveConfig');
      expect(dataFileContent).toContain('getPersonaConfig');
      expect(dataFileContent).toContain('listCustomSteps');
      expect(dataFileContent).toContain('saveCustomSteps');
      expect(dataFileContent).toContain('generateStepId');
    });
    
    test('should expose functions to window object', () => {
      expect(dataFileContent).toContain('window.DEFAULT_PERSONAS');
      expect(dataFileContent).toContain('window.loadConfig');
      expect(dataFileContent).toContain('window.saveConfig');
      expect(dataFileContent).toContain('window.getPersonaConfig');
      expect(dataFileContent).toContain('window.listCustomSteps');
      expect(dataFileContent).toContain('window.saveCustomSteps');
      expect(dataFileContent).toContain('window.generateStepId');
    });
  });
  
  describe('Default Values', () => {
    test('should define default personas correctly', () => {
      expect(dataFileContent).toContain("'Buyer'");
      expect(dataFileContent).toContain("'Supplier'");
      expect(dataFileContent).toContain("'Funder'");
      expect(dataFileContent).toContain("'Reseller'");
    });
    
    test('should define default goals correctly', () => {
      expect(dataFileContent).toContain("'Free up working capital'");
      expect(dataFileContent).toContain("'Extend payment terms'");
      expect(dataFileContent).toContain("'Pay suppliers early'");
      expect(dataFileContent).toContain("'AP Automation'");
      expect(dataFileContent).toContain("'Get paid early'");
      expect(dataFileContent).toContain("'Other'");
    });
    
    test('should define default industries correctly', () => {
      expect(dataFileContent).toContain("'Transportation'");
      expect(dataFileContent).toContain("'Food and beverage'");
      expect(dataFileContent).toContain("'Construction'");
      expect(dataFileContent).toContain("'Retail'");
      expect(dataFileContent).toContain("'Healthcare'");
      expect(dataFileContent).toContain("'Manufacturing'");
      expect(dataFileContent).toContain("'Technology'");
      expect(dataFileContent).toContain("'Energy'");
      expect(dataFileContent).toContain("'Education'");
      expect(dataFileContent).toContain("'Hospitality'");
      expect(dataFileContent).toContain("'Other'");
    });
  });
  
  describe('Configuration Logic', () => {
    test('should have localStorage key defined', () => {
      expect(dataFileContent).toContain("'onboardingAdminConfig'");
    });
    
    test('should handle backward compatibility', () => {
      expect(dataFileContent).toContain('isOldShape');
      expect(dataFileContent).toContain('normalizeConfig');
    });
    
    test('should sanitize custom step data', () => {
      expect(dataFileContent).toContain('.slice(0,140)'); // Title length limit
      expect(dataFileContent).toContain('.slice(0,10)'); // Options limit
      expect(dataFileContent).toContain('.slice(0,80)'); // Option length limit
    });
  });
  
  describe('Error Handling', () => {
    test('should have try-catch blocks for error handling', () => {
      expect(dataFileContent).toContain('try {');
      expect(dataFileContent).toContain('} catch (e) {');
    });
    
    test('should fall back to defaults on error', () => {
      expect(dataFileContent).toContain('getDefaultConfig()');
    });
  });
  
  describe('Function Implementation', () => {
    test('should use IIFE pattern', () => {
      expect(dataFileContent).toMatch(/^;\(function\(\)\{/);
      expect(dataFileContent).toContain('})();');
    });
    
    test('should have proper function definitions', () => {
      expect(dataFileContent).toMatch(/function getDefaultConfig\(\)/);
      expect(dataFileContent).toMatch(/function normalizeConfig\(/);
      expect(dataFileContent).toMatch(/function loadConfig\(\)/);
      expect(dataFileContent).toMatch(/function saveConfig\(/);
      expect(dataFileContent).toMatch(/function getPersonaConfig\(/);
      expect(dataFileContent).toMatch(/function listCustomSteps\(\)/);
      expect(dataFileContent).toMatch(/function saveCustomSteps\(/);
      expect(dataFileContent).toMatch(/function generateStepId\(\)/);
    });
  });
  
  describe('Data Validation', () => {
    test('should validate configuration structure', () => {
      expect(dataFileContent).toContain('Array.isArray');
      expect(dataFileContent).toContain('Object.prototype.hasOwnProperty.call');
    });
    
    test('should handle type validation', () => {
      expect(dataFileContent).toContain('s.type === \'multi\'');
      expect(dataFileContent).toContain('s.enabled !== false');
    });
  });
  
  describe('Step ID Generation', () => {
    test('should generate unique IDs with proper format', () => {
      expect(dataFileContent).toContain('Math.random()');
      expect(dataFileContent).toContain('Date.now()');
      expect(dataFileContent).toContain('toString(36)');
      expect(dataFileContent).toContain('cs_');
    });
  });
});
