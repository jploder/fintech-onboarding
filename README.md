# Fintech Onboarding Suite

A comprehensive web application with three main components for streamlining fintech operations and customer onboarding.

## Core Applications

### 1. Customer Onboarding Flow (`pages/onboarding.html`)
- Multi-step persona-based onboarding process
- Dynamic step configuration based on user persona (Buyer, Supplier, Funder, Reseller)
- Progress tracking with validation
- Configurable goals, industry selection, and COGS ranges

### 2. Working Capital Analysis Tool (`pages/working-capital.html`)
- Fetches real financial data using stock ticker symbols (SEC EDGAR data)
- Calculates cash conversion cycle metrics (DSO, DIO, DPO, CCC)
- Peer group benchmarking and industry comparisons
- Interactive charts and visualizations using Chart.js
- Manual data entry option for private companies

### 3. Admin Portal (`pages/admin.html`)
- Configuration interface for onboarding personas
- Customizable step flows and options
- Settings stored in localStorage

## Key Features

- **Modern UI/UX**: Responsive design with gradients, animations, and card-based layouts
- **Financial Analytics**: Real-time working capital calculations and benchmarking
- **Testing Suite**: Comprehensive test coverage with Jest and Playwright
- **Modular Architecture**: Shared components and styling across applications

## Technology Stack
- Vanilla JavaScript (ES6+)
- HTML5/CSS3 with modern styling
- Chart.js for data visualization
- Font Awesome icons
- SEC EDGAR API integration for financial data

## Getting Started

### Run the Application

**Option 1: Python HTTP Server (Recommended)**
```bash
cd /Users/jploder/fintech-onboarding
python3 -m http.server 5173
```
Then visit http://localhost:5173

**Option 2: Direct File Opening**
Open `index.html` directly in your web browser

### Testing
```bash
npm test                    # Run unit tests
npm run test:e2e           # Run end-to-end tests
npm run test:all           # Run all tests
```

## Purpose

The app serves as a prototype for fintech companies to streamline customer onboarding and provide working capital analysis tools for their clients.