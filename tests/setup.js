// Jest setup file for testing environment
require('@testing-library/jest-dom');

// Mock localStorage for tests
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock;

// Mock window.matchMedia for responsive design tests
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Reset mocks before each test
beforeEach(() => {
  localStorageMock.getItem.mockClear();
  localStorageMock.setItem.mockClear();
  localStorageMock.removeItem.mockClear();
  localStorageMock.clear.mockClear();
  
  // Clear DOM
  document.body.innerHTML = '';
  
  // Reset any global state
  if (window.onboardingAnswers) {
    delete window.onboardingAnswers;
  }
});

// Helper function to load HTML content for testing
function loadHTML(html) {
  document.body.innerHTML = html;
  return document.body;
}

// Helper function to simulate user interactions
function simulateClick(element) {
  element.click();
  return element;
}

// Helper function to simulate form input
function simulateInput(element, value) {
  element.value = value;
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
  return element;
}

module.exports = {
  loadHTML,
  simulateClick,
  simulateInput
};
