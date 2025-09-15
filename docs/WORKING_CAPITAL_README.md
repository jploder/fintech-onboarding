# Working Capital Snapshot Application

A comprehensive financial analysis tool that helps companies analyze their working capital position and cash conversion cycle metrics.

## 🚀 Features

### Core Functionality
- **Public Company Analysis**: Fetch financial data using stock ticker symbols
- **Manual Data Entry**: Input balance sheet data directly for private companies
- **Cash Conversion Cycle Calculations**: Automated calculation of key working capital metrics
- **Interactive Visualizations**: Charts and graphs for better data understanding
- **Peer Group Comparison**: Benchmark against industry averages and best-in-class companies
- **Company Profiles**: Display company information, industry classification, and credit ratings
- **Export Functionality**: Download reports in JSON format

### Key Metrics Calculated
1. **Days Sales Outstanding (DSO)**: Time to collect accounts receivable
2. **Days Inventory Outstanding (DIO)**: Time inventory sits before being sold
3. **Days Payable Outstanding (DPO)**: Time to pay suppliers
4. **Cash Conversion Cycle (CCC)**: Total time to convert investments to cash (DSO + DIO - DPO)

## 📊 How It Works

### Cash Conversion Cycle Formula
```
DSO = (Accounts Receivable / Revenue) × 365
DIO = (Inventory / Cost of Goods Sold) × 365
DPO = (Accounts Payable / Cost of Goods Sold) × 365
CCC = DSO + DIO - DPO
```

### Example Calculation
For a company with:
- Revenue: $10B
- COGS: $6B
- Inventory: $1B
- Accounts Receivable: $5B
- Accounts Payable: $2B

**Results:**
- DSO = ($5B / $10B) × 365 = 183 days
- DIO = ($1B / $6B) × 365 = 61 days
- DPO = ($2B / $6B) × 365 = 122 days
- CCC = 183 + 61 - 122 = 122 days

## 🎯 Usage

### Method 1: Public Company Analysis
1. Enter a stock ticker symbol (e.g., AAPL, MSFT, GOOGL)
2. Click "Fetch Data" to retrieve balance sheet information
3. View the generated analysis report

### Method 2: Manual Data Entry
1. Fill in company information (name, industry)
2. Enter balance sheet data:
   - Inventory
   - Accounts Receivable
   - Accounts Payable
   - Annual Revenue
   - Cost of Goods Sold
3. Select analysis period (monthly, quarterly, semi-annual, annual)
4. Click "Generate Analysis"

## 📈 Report Features

### Company Header
- Company logo and name
- Business description
- Industry classification
- Credit rating

### Key Metrics Dashboard
- Color-coded metric cards with status indicators
- Good (green), Warning (yellow), Poor (red) status colors

### Visualizations
- **Doughnut Chart**: CCC breakdown showing DSO, DIO, and DPO components
- **Bar Chart**: Peer group comparison with industry averages

### Analysis Summary
- Detailed interpretation of results
- Actionable insights and recommendations
- Industry-specific guidance

### Peer Comparison Table
- Side-by-side comparison with industry benchmarks
- Status indicators for each metric
- Best-in-class targets

## 🛠️ Technical Implementation

### Architecture
- **Frontend**: Vanilla JavaScript (ES6+)
- **Styling**: Modern CSS with responsive design
- **Charts**: Chart.js for interactive visualizations
- **Data**: Mock financial data for demonstration

### File Structure
```
working-capital.html          # Main application page
assets/
├── working-capital.css       # Styling and responsive design
└── working-capital.js        # Application logic and calculations
tests/
└── working-capital.test.js   # Unit tests for calculations
demo.html                     # Demo and documentation page
```

### Key Classes and Methods
- `WorkingCapitalApp`: Main application class
- `calculateMetrics()`: Core calculation engine
- `createCharts()`: Chart generation and visualization
- `generateAnalysisSummary()`: Report content generation
- `updatePeerComparison()`: Benchmark analysis

## 🎨 Design Features

### Visual Design
- Modern gradient backgrounds
- Card-based layout with shadows
- Smooth animations and transitions
- Color-coded status indicators
- Responsive grid system

### User Experience
- Intuitive form design
- Clear error messaging
- Loading indicators
- Smooth page transitions
- Mobile-friendly interface

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones
- Various screen sizes

## 🔧 Development Notes

### Mock Data
Currently uses mock financial data for demonstration. In production, integrate with:
- Yahoo Finance API
- Alpha Vantage
- IEX Cloud
- Financial Modeling Prep

### CORS Considerations
The demo uses a CORS proxy for Yahoo Finance data. For production:
- Use a backend API to fetch financial data
- Implement proper API key management
- Add rate limiting and error handling

### Testing
Run tests with:
```bash
npm test tests/working-capital.test.js
```

## 🚀 Getting Started

1. Open `working-capital.html` in a web browser
2. Try the demo with sample ticker symbols (AAPL, MSFT, GOOGL)
3. Or use manual entry with sample data provided in the demo
4. Explore the generated reports and visualizations

## 📋 Sample Data for Testing

### Ticker Symbols
- **AAPL**: Apple Inc. (Technology)
- **MSFT**: Microsoft Corporation (Technology)
- **GOOGL**: Alphabet Inc. (Technology)

### Manual Entry Sample
```
Company Name: Sample Corporation
Industry: Technology
Inventory: $1,000,000,000
Accounts Receivable: $5,000,000,000
Accounts Payable: $2,000,000,000
Annual Revenue: $10,000,000,000
Cost of Goods Sold: $6,000,000,000
```

## 🎯 Future Enhancements

- Real-time financial data integration
- Historical trend analysis
- Industry-specific benchmarks
- Advanced forecasting models
- PDF report generation
- User authentication and data persistence
- API endpoints for integration
- Advanced visualizations (trend charts, heat maps)

## 📄 License

This project is part of the fintech-onboarding platform and follows the same licensing terms.

---

**Note**: This is a demonstration application. For production use, integrate with real financial data APIs and implement proper security measures.
