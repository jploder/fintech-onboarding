#!/usr/bin/env node

/**
 * Development testing helper script
 * Provides convenient commands for testing during development
 */

const { spawn, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const command = args[0];

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logHeader(message) {
  log(`\n${'='.repeat(50)}`, 'cyan');
  log(`  ${message}`, 'bright');
  log(`${'='.repeat(50)}`, 'cyan');
}

function runCommand(cmd, args = [], options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      stdio: 'inherit',
      shell: true,
      ...options
    });

    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Command failed with exit code ${code}`));
      }
    });

    child.on('error', (err) => {
      reject(err);
    });
  });
}

function checkDependencies() {
  logHeader('Checking Dependencies');
  
  try {
    // Check if package.json exists
    if (!fs.existsSync('package.json')) {
      throw new Error('package.json not found. Please run this script from the project root.');
    }

    // Check if node_modules exists
    if (!fs.existsSync('node_modules')) {
      log('Installing dependencies...', 'yellow');
      execSync('npm install', { stdio: 'inherit' });
    }

    // Check if Playwright is installed
    try {
      execSync('npx playwright --version', { stdio: 'ignore' });
    } catch (error) {
      log('Installing Playwright browsers...', 'yellow');
      execSync('npx playwright install --with-deps', { stdio: 'inherit' });
    }

    log('✓ All dependencies are ready', 'green');
  } catch (error) {
    log(`✗ Error checking dependencies: ${error.message}`, 'red');
    process.exit(1);
  }
}

function startDevServer() {
  logHeader('Starting Development Server');
  
  try {
    // Check if Python is available
    const pythonCmd = process.platform === 'win32' ? 'python' : 'python3';
    
    try {
      execSync(`${pythonCmd} --version`, { stdio: 'ignore' });
    } catch (error) {
      log('Python not found. Please install Python 3.x', 'red');
      process.exit(1);
    }

    log('Starting HTTP server on port 3000...', 'blue');
    log('Server will be available at: http://localhost:3000', 'blue');
    
    return spawn(pythonCmd, ['-m', 'http.server', '3000'], {
      stdio: 'inherit',
      shell: true
    });
  } catch (error) {
    log(`✗ Error starting dev server: ${error.message}`, 'red');
    process.exit(1);
  }
}

async function runTests(testType = 'all') {
  logHeader(`Running ${testType} Tests`);
  
  try {
    switch (testType) {
      case 'unit':
        await runCommand('npm', ['test']);
        break;
      case 'e2e':
        await runCommand('npm', ['run', 'test:e2e']);
        break;
      case 'coverage':
        await runCommand('npm', ['run', 'test:coverage']);
        break;
      case 'all':
        await runCommand('npm', ['run', 'test:all']);
        break;
      default:
        throw new Error(`Unknown test type: ${testType}`);
    }
    
    log(`✓ ${testType} tests completed successfully`, 'green');
  } catch (error) {
    log(`✗ ${testType} tests failed: ${error.message}`, 'red');
    process.exit(1);
  }
}

function watchTests() {
  logHeader('Starting Test Watcher');
  
  try {
    log('Starting Jest in watch mode...', 'blue');
    log('Press Ctrl+C to stop watching', 'yellow');
    
    return spawn('npm', ['run', 'test:watch'], {
      stdio: 'inherit',
      shell: true
    });
  } catch (error) {
    log(`✗ Error starting test watcher: ${error.message}`, 'red');
    process.exit(1);
  }
}

function openCoverage() {
  logHeader('Opening Coverage Report');
  
  try {
    if (!fs.existsSync('coverage/lcov-report/index.html')) {
      log('Coverage report not found. Run tests with coverage first:', 'yellow');
      log('npm run test:coverage', 'blue');
      return;
    }
    
    const coveragePath = path.resolve('coverage/lcov-report/index.html');
    log(`Opening coverage report: ${coveragePath}`, 'blue');
    
    // Open in default browser
    const openCmd = process.platform === 'win32' ? 'start' : 
                   process.platform === 'darwin' ? 'open' : 'xdg-open';
    
    execSync(`${openCmd} "${coveragePath}"`, { stdio: 'ignore' });
    log('✓ Coverage report opened in browser', 'green');
  } catch (error) {
    log(`✗ Error opening coverage report: ${error.message}`, 'red');
  }
}

function showHelp() {
  logHeader('Test Development Helper');
  
  log('Available commands:', 'bright');
  log('');
  log('  setup          Check and install dependencies', 'cyan');
  log('  serve          Start development server', 'cyan');
  log('  test           Run all tests', 'cyan');
  log('  test:unit      Run unit tests only', 'cyan');
  log('  test:e2e       Run end-to-end tests only', 'cyan');
  log('  test:coverage  Run tests with coverage report', 'cyan');
  log('  watch          Start test watcher (development)', 'cyan');
  log('  coverage       Open coverage report in browser', 'cyan');
  log('  help           Show this help message', 'cyan');
  log('');
  log('Examples:', 'bright');
  log('  node scripts/test-dev.js setup', 'yellow');
  log('  node scripts/test-dev.js serve', 'yellow');
  log('  node scripts/test-dev.js test:unit', 'yellow');
  log('  node scripts/test-dev.js watch', 'yellow');
}

// Main execution
async function main() {
  try {
    switch (command) {
      case 'setup':
        checkDependencies();
        break;
        
      case 'serve':
        const server = startDevServer();
        log('Press Ctrl+C to stop the server', 'yellow');
        server.on('close', () => log('Server stopped', 'blue'));
        break;
        
      case 'test':
        await runTests('all');
        break;
        
      case 'test:unit':
        await runTests('unit');
        break;
        
      case 'test:e2e':
        await runTests('e2e');
        break;
        
      case 'test:coverage':
        await runTests('coverage');
        break;
        
      case 'watch':
        watchTests();
        break;
        
      case 'coverage':
        openCoverage();
        break;
        
      case 'help':
      case '--help':
      case '-h':
        showHelp();
        break;
        
      default:
        if (command) {
          log(`Unknown command: ${command}`, 'red');
        }
        showHelp();
        break;
    }
  } catch (error) {
    log(`✗ Error: ${error.message}`, 'red');
    process.exit(1);
  }
}

// Handle process termination
process.on('SIGINT', () => {
  log('\n\nShutting down...', 'yellow');
  process.exit(0);
});

process.on('SIGTERM', () => {
  log('\n\nShutting down...', 'yellow');
  process.exit(0);
});

// Run main function
if (require.main === module) {
  main();
}

module.exports = {
  checkDependencies,
  startDevServer,
  runTests,
  watchTests,
  openCoverage
};



