# Fintech Onboarding Suite - Project Structure

## 📁 **Organized Folder Structure**

```
fintech-onboarding/
├── 📄 index.html                    # Main landing page
├── 📁 assets/                       # Frontend assets
│   ├── 📄 styles.css               # Main stylesheet
│   ├── 📄 shared-header.css        # Shared header styles
│   ├── 📄 shared-header.js         # Shared header component
│   ├── 📄 onboarding.js            # Onboarding flow logic
│   ├── 📄 admin.js                 # Admin portal logic
│   ├── 📄 data.js                  # Application data
│   ├── 📄 working-capital.js       # Working capital analysis
│   └── 📄 working-capital.css      # Working capital styles
├── 📁 pages/                        # HTML pages
│   ├── 📄 onboarding.html          # Onboarding flow page
│   ├── 📄 admin.html               # Admin portal page
│   ├── 📄 treasury.html           # Treasury & Liquidity Management
│   ├── 📄 working-capital.html     # Working capital analysis page
│   └── (demo pages removed)
├── 📁 backend/                      # Backend services
│   └── 📄 edgar_backend.py         # EDGAR data service
├── 📁 scripts/                      # Utility scripts
│   ├── 📁 edgar/                   # EDGAR-related scripts
│   │   ├── 📄 start_edgar_integration.sh
│   │   ├── 📄 test_edgar_integration.py
│   │   ├── 📄 cvna_simple_fetch.py
│   │   └── 📄 fetch_cvna_data*.py
│   └── 📁 testing/                 # Testing scripts
│       └── 📄 test-dev.js
├── 📁 tests/                        # Test files
│   ├── 📄 admin.test.js
│   ├── 📄 data.test.js
│   ├── 📄 onboarding.test.js
│   ├── 📄 working-capital.test.js
│   ├── 📄 setup.js
│   └── 📁 e2e/                     # End-to-end tests
├── 📁 docs/                         # Documentation
│   ├── 📄 README.md
│   ├── 📄 PROJECT_STRUCTURE.md
│   ├── 📄 EDGAR_INTEGRATION_GUIDE.md
│   ├── 📄 WORKING_CAPITAL_README.md
│   └── 📄 TESTING.md
├── 📁 cleanup/                      # Old files (can be deleted)
│   ├── 📁 coverage/                # Test coverage reports
│   ├── 📁 test-results/            # Test results
│   └── 📁 playwright-report/       # Playwright reports
├── 📁 node_modules/                 # Node.js dependencies
├── 📄 package.json                  # Node.js package config
├── 📄 package-lock.json            # Node.js lock file
└── 📄 playwright.config.js         # Playwright configuration
```

## 🎯 **Key Applications**

### **1. Main Landing Page**
- **File:** `index.html`
- **Purpose:** Entry point for the entire suite
- **Features:** Navigation to all applications, feature overview

### **2. Onboarding Flow**
- **Files:** `pages/onboarding.html`, `assets/onboarding.js`
- **Purpose:** Customer onboarding process
- **Features:** Persona-based configuration, progress tracking

### **3. Working Capital Analysis**
- **Files:** `pages/working-capital.html`, `assets/working-capital.js`
- **Purpose:** Financial analysis using SEC EDGAR data
- **Features:** Real-time data fetching, cash conversion cycle calculations

### **4. Admin Portal**
- **Files:** `pages/admin.html`, `assets/admin.js`
- **Purpose:** Administrative interface
- **Features:** Configuration management, system settings

## 🔧 **Backend Services**

### **EDGAR Data Service**
- **File:** `backend/edgar_backend.py`
- **Purpose:** Fetches real financial data from SEC EDGAR
- **Endpoints:**
  - `GET /api/company/<ticker>` - Company financial data
  - `GET /api/companies?tickers=AAPL,MSFT` - Multiple companies
  - `GET /api/health` - Health check
  - `POST /api/cache/clear` - Clear cache

## 🚀 **Quick Start Commands**

### **Start All Services**
```bash
# From project root
./scripts/edgar/start_edgar_integration.sh
```

### **Start Individual Services**
```bash
# Backend only
cd backend && python3.11 edgar_backend.py

# Frontend only
python3 -m http.server 8000
```

### **Access Applications**
- **Main App:** http://localhost:8000
- **Onboarding:** http://localhost:8000/pages/onboarding.html
- **Working Capital:** http://localhost:8000/pages/working-capital.html
- **Admin Portal:** http://localhost:8000/pages/admin.html
- **Treasury Management:** http://localhost:8000/pages/treasury.html

## 🧹 **Cleanup Recommendations**

### **Files to Delete (in cleanup/ folder)**
- `coverage/` - Test coverage reports (regenerated on test runs)
- `test-results/` - Old test results (regenerated on test runs)
- `playwright-report/` - Old Playwright reports (regenerated on test runs)

### **Files to Keep**
- All files in `assets/`, `pages/`, `backend/`, `scripts/`, `tests/`, `docs/`
- `package.json`, `package-lock.json`, `playwright.config.js`
- `node_modules/` (if using Node.js features)

## 📊 **Development Workflow**

1. **Frontend Development:** Edit files in `assets/` and `pages/`
2. **Backend Development:** Edit files in `backend/`
3. **Testing:** Run tests from `tests/` folder
4. **Documentation:** Update files in `docs/`
5. **Scripts:** Use utilities in `scripts/` folder

## 🔗 **File Dependencies**

- All HTML pages depend on `assets/shared-header.js` and `assets/shared-header.css`
- Working Capital app depends on `backend/edgar_backend.py`
- All pages use the shared header component for navigation
- Test files reference the main application files

---

**This structure provides a clean, organized, and scalable foundation for the Fintech Onboarding Suite!**
