# Testing Guide for Fintech Onboarding Application

This document provides comprehensive information about the automated testing setup for the fintech onboarding application.

## Overview

The application uses a multi-layered testing approach to ensure reliability and catch regressions:

- **Unit Tests**: Test individual functions and modules in isolation
- **Integration Tests**: Test how modules work together
- **End-to-End Tests**: Test complete user workflows across browsers
- **Performance Tests**: Monitor application performance and loading times

## Testing Stack

- **Jest**: Unit testing framework with JSDOM environment
- **Playwright**: End-to-end testing across multiple browsers
- **GitHub Actions**: Continuous Integration and automated testing
- **Code Coverage**: Track test coverage and identify untested code

## Quick Start

### Prerequisites

- Node.js 18.x or higher
- npm or yarn package manager

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Install Playwright browsers:
   ```bash
   npm run install:playwright
   ```

### Running Tests

#### Unit Tests
```bash
# Run all unit tests
npm test

# Run tests in watch mode (development)
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

#### End-to-End Tests
```bash
# Run all E2E tests
npm run test:e2e

# Run E2E tests with UI (interactive)
npm run test:e2e:ui

# Run E2E tests in headed mode (see browser)
npm run test:e2e:headed
```

#### All Tests
```bash
# Run both unit and E2E tests
npm run test:all
```

## Test Structure

### Unit Tests

Located in `tests/` directory:

- `data.test.js` - Tests for data management and configuration
- `onboarding.test.js` - Tests for onboarding flow logic
- `admin.test.js` - Tests for admin interface functionality

### End-to-End Tests

Located in `tests/e2e/` directory:

- `onboarding-flow.spec.js` - Complete onboarding user journeys
- `admin-management.spec.js` - Admin configuration workflows

### Test Setup

- `tests/setup.js` - Jest configuration and helper functions
- `playwright.config.js` - Playwright configuration and browser setup

## What Gets Tested

### Core Functionality

#### Onboarding Flow
- ✅ Persona selection (Buyer, Supplier, Funder, Reseller)
- ✅ Goals selection (single/multiple choice)
- ✅ Industry selection
- ✅ Progress tracking and navigation
- ✅ Form validation and error handling
- ✅ State persistence during navigation
- ✅ Completion summary display

#### Admin Management
- ✅ Persona-specific configuration
- ✅ Custom step creation and management
- ✅ Step option management (add/remove)
- ✅ Configuration persistence and loading
- ✅ Form validation and sanitization
- ✅ Real-time configuration preview

#### Data Management
- ✅ Configuration loading and saving
- ✅ Default configuration fallbacks
- ✅ Data sanitization and validation
- ✅ Backward compatibility handling
- ✅ Error handling for corrupted data

### User Experience

#### Accessibility
- ✅ ARIA attributes on interactive elements
- ✅ Keyboard navigation support
- ✅ Screen reader compatibility
- ✅ Focus management

#### Responsive Design
- ✅ Mobile viewport testing
- ✅ Cross-browser compatibility
- ✅ Touch interaction support

#### Performance
- ✅ Page load times
- ✅ Interaction responsiveness
- ✅ Memory usage optimization

## Continuous Integration

### GitHub Actions Workflow

The `.github/workflows/test.yml` file automatically runs tests on:

- **Push to main/develop branches**
- **Pull requests to main/develop branches**

### CI Pipeline Stages

1. **Unit Tests**: Run Jest tests on Node.js 18.x and 20.x
2. **Coverage Analysis**: Generate and upload coverage reports
3. **E2E Tests**: Run Playwright tests across browsers
4. **Mobile Testing**: Test mobile viewports and touch interactions
5. **Browser Testing**: Test on Chromium, Firefox, and WebKit
6. **Security Audit**: Check dependencies for vulnerabilities
7. **Performance Testing**: Monitor application performance metrics

### Test Results

- **Coverage Reports**: Available in Codecov
- **Test Artifacts**: Playwright reports and screenshots
- **Performance Metrics**: Lighthouse reports and timing data

## Writing Tests

### Unit Test Guidelines

```javascript
describe('Feature Name', () => {
  beforeEach(() => {
    // Setup test environment
  });
  
  test('should do something specific', () => {
    // Arrange
    const input = 'test data';
    
    // Act
    const result = functionUnderTest(input);
    
    // Assert
    expect(result).toBe('expected output');
  });
});
```

### E2E Test Guidelines

```javascript
test('should complete user workflow', async ({ page }) => {
  // Navigate to page
  await page.goto('/onboarding.html');
  
  // Perform actions
  await page.locator('.button').click();
  
  // Verify results
  await expect(page.locator('.result')).toBeVisible();
});
```

### Test Data Management

- Use `beforeEach` to reset state between tests
- Clear localStorage before each test
- Use descriptive test names that explain the scenario
- Group related tests using `describe` blocks

## Debugging Tests

### Jest Debugging

```bash
# Run specific test file
npm test -- tests/data.test.js

# Run tests matching pattern
npm test -- --testNamePattern="should save configuration"

# Debug with Node.js debugger
node --inspect-brk node_modules/.bin/jest --runInBand
```

### Playwright Debugging

```bash
# Run tests with UI for debugging
npm run test:e2e:ui

# Run specific test with headed browser
npx playwright test onboarding-flow.spec.js --headed

# Generate trace for debugging
npx playwright test --trace on
```

### Common Issues

1. **Timing Issues**: Use `waitFor` or proper assertions
2. **State Pollution**: Clear localStorage and reset DOM in `beforeEach`
3. **Async Operations**: Use proper async/await patterns
4. **Browser Differences**: Test across multiple browsers

## Performance Testing

### Lighthouse Integration

```bash
# Install Lighthouse
npm install -g lighthouse

# Run performance audit
lighthouse http://localhost:3000 --output=json --output-path=./lighthouse-report.json
```

### Performance Metrics

- **First Contentful Paint (FCP)**
- **Largest Contentful Paint (LCP)**
- **Cumulative Layout Shift (CLS)**
- **Time to Interactive (TTI)**

## Coverage Goals

### Current Coverage Targets

- **Statements**: 90%+
- **Branches**: 85%+
- **Functions**: 90%+
- **Lines**: 90%+

### Coverage Reports

```bash
# Generate coverage report
npm run test:coverage

# View HTML coverage report
open coverage/lcov-report/index.html
```

## Best Practices

### Test Organization

1. **Group related tests** using `describe` blocks
2. **Use descriptive test names** that explain the scenario
3. **Follow AAA pattern**: Arrange, Act, Assert
4. **Keep tests independent** and isolated
5. **Use meaningful assertions** with clear error messages

### Test Maintenance

1. **Update tests when features change**
2. **Refactor tests to match code changes**
3. **Remove obsolete tests**
4. **Keep test data minimal and focused**
5. **Use test utilities for common operations**

### Continuous Improvement

1. **Monitor test execution times**
2. **Identify flaky tests and fix them**
3. **Add tests for new features**
4. **Improve test coverage gradually**
5. **Use test results to guide development**

## Troubleshooting

### Common Test Failures

#### Jest Issues
- **Module not found**: Check import paths and file extensions
- **Timeout errors**: Increase timeout values for slow operations
- **Mock issues**: Verify mock setup and cleanup

#### Playwright Issues
- **Element not found**: Check selectors and timing
- **Browser crashes**: Update Playwright and browser versions
- **Network errors**: Verify local server is running

### Getting Help

1. **Check test logs** for detailed error messages
2. **Review test configuration** files
3. **Consult Playwright documentation** for E2E issues
4. **Check Jest documentation** for unit test issues
5. **Review CI logs** for environment-specific problems

## Future Enhancements

### Planned Testing Improvements

- **Visual regression testing** with Playwright
- **API testing** for backend integration
- **Load testing** for performance validation
- **Accessibility testing** with axe-core
- **Cross-device testing** with device farms

### Testing Tools Evaluation

- **Vitest** for faster unit testing
- **Cypress** as alternative to Playwright
- **Storybook** for component testing
- **Testing Library** for better user-centric tests

---

For questions or issues with testing, please refer to the project documentation or create an issue in the repository.



