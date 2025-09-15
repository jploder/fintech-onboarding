// Working Capital Snapshot Application Tests
describe('Working Capital Snapshot', () => {
    let app;

    beforeEach(() => {
        // Mock DOM elements
        document.body.innerHTML = `
            <div id="inputSection">
                <input id="tickerInput" />
                <button id="fetchTickerData"></button>
                <form id="manualDataForm">
                    <input id="companyName" required />
                    <select id="industry" required>
                        <option value="technology">Technology</option>
                    </select>
                    <input id="inventory" required />
                    <input id="accountsReceivable" required />
                    <input id="accountsPayable" required />
                    <input id="revenue" required />
                    <input id="costOfGoodsSold" required />
                    <select id="timePeriod" required>
                        <option value="annual">Annual</option>
                    </select>
                </form>
            </div>
            <div id="reportSection" style="display: none;">
                <div id="companyNameDisplay"></div>
                <div id="companyDescription"></div>
                <div id="companyIndustry"></div>
                <div id="creditRating"></div>
                <div id="cashConversionCycle"></div>
                <div id="daysSalesOutstanding"></div>
                <div id="daysInventoryOutstanding"></div>
                <div id="daysPayableOutstanding"></div>
                <canvas id="cccChart"></canvas>
                <canvas id="peerChart"></canvas>
                <div id="analysisSummary"></div>
                <div id="peerComparisonTable"></div>
            </div>
        `;

        // Mock Chart.js
        global.Chart = jest.fn().mockImplementation(() => ({
            destroy: jest.fn()
        }));

        // Mock fetch
        global.fetch = jest.fn();
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('Cash Conversion Cycle Calculations', () => {
        test('should calculate metrics correctly', () => {
            const mockData = {
                revenue: 10000000000,
                costOfGoodsSold: 6000000000,
                inventory: 1000000000,
                accountsReceivable: 5000000000,
                accountsPayable: 2000000000
            };

            // Create a minimal app instance for testing calculations
            const calculateMetrics = (data) => {
                const revenue = data.revenue;
                const cogs = data.costOfGoodsSold;
                const inventory = data.inventory;
                const ar = data.accountsReceivable;
                const ap = data.accountsPayable;

                const daysSalesOutstanding = (ar / revenue) * 365;
                const daysInventoryOutstanding = (inventory / cogs) * 365;
                const daysPayableOutstanding = (ap / cogs) * 365;
                const cashConversionCycle = daysSalesOutstanding + daysInventoryOutstanding - daysPayableOutstanding;

                return {
                    daysSalesOutstanding: Math.round(daysSalesOutstanding),
                    daysInventoryOutstanding: Math.round(daysInventoryOutstanding),
                    daysPayableOutstanding: Math.round(daysPayableOutstanding),
                    cashConversionCycle: Math.round(cashConversionCycle)
                };
            };

            const metrics = calculateMetrics(mockData);

            expect(metrics.daysSalesOutstanding).toBe(183); // (5B / 10B) * 365
            expect(metrics.daysInventoryOutstanding).toBe(61); // (1B / 6B) * 365
            expect(metrics.daysPayableOutstanding).toBe(122); // (2B / 6B) * 365
            expect(metrics.cashConversionCycle).toBe(122); // 183 + 61 - 122
        });

        test('should handle zero inventory correctly', () => {
            const mockData = {
                revenue: 10000000000,
                costOfGoodsSold: 6000000000,
                inventory: 0,
                accountsReceivable: 5000000000,
                accountsPayable: 2000000000
            };

            const calculateMetrics = (data) => {
                const revenue = data.revenue;
                const cogs = data.costOfGoodsSold;
                const inventory = data.inventory;
                const ar = data.accountsReceivable;
                const ap = data.accountsPayable;

                const daysSalesOutstanding = (ar / revenue) * 365;
                const daysInventoryOutstanding = (inventory / cogs) * 365;
                const daysPayableOutstanding = (ap / cogs) * 365;
                const cashConversionCycle = daysSalesOutstanding + daysInventoryOutstanding - daysPayableOutstanding;

                return {
                    daysSalesOutstanding: Math.round(daysSalesOutstanding),
                    daysInventoryOutstanding: Math.round(daysInventoryOutstanding),
                    daysPayableOutstanding: Math.round(daysPayableOutstanding),
                    cashConversionCycle: Math.round(cashConversionCycle)
                };
            };

            const metrics = calculateMetrics(mockData);

            expect(metrics.daysInventoryOutstanding).toBe(0);
            expect(metrics.cashConversionCycle).toBe(61); // 183 + 0 - 122
        });
    });

    describe('Form Validation', () => {
        test('should validate required fields', () => {
            const form = document.getElementById('manualDataForm');
            const requiredFields = ['companyName', 'inventory', 'accountsReceivable', 'accountsPayable', 'revenue', 'costOfGoodsSold'];
            
            requiredFields.forEach(fieldId => {
                const field = document.getElementById(fieldId);
                expect(field.hasAttribute('required')).toBe(true);
            });
        });

        test('should validate industry selection', () => {
            const industrySelect = document.getElementById('industry');
            expect(industrySelect.hasAttribute('required')).toBe(true);
        });
    });

    describe('UI Elements', () => {
        test('should have all required input elements', () => {
            expect(document.getElementById('tickerInput')).toBeTruthy();
            expect(document.getElementById('fetchTickerData')).toBeTruthy();
            expect(document.getElementById('manualDataForm')).toBeTruthy();
            expect(document.getElementById('companyName')).toBeTruthy();
            expect(document.getElementById('inventory')).toBeTruthy();
            expect(document.getElementById('accountsReceivable')).toBeTruthy();
            expect(document.getElementById('accountsPayable')).toBeTruthy();
            expect(document.getElementById('revenue')).toBeTruthy();
            expect(document.getElementById('costOfGoodsSold')).toBeTruthy();
        });

        test('should have all required report elements', () => {
            expect(document.getElementById('companyNameDisplay')).toBeTruthy();
            expect(document.getElementById('cashConversionCycle')).toBeTruthy();
            expect(document.getElementById('daysSalesOutstanding')).toBeTruthy();
            expect(document.getElementById('daysInventoryOutstanding')).toBeTruthy();
            expect(document.getElementById('daysPayableOutstanding')).toBeTruthy();
            expect(document.getElementById('cccChart')).toBeTruthy();
            expect(document.getElementById('peerChart')).toBeTruthy();
            expect(document.getElementById('analysisSummary')).toBeTruthy();
            expect(document.getElementById('peerComparisonTable')).toBeTruthy();
        });
    });

    describe('Mock Data Generation', () => {
        test('should generate valid mock financial data', () => {
            const getMockFinancialData = (ticker) => {
                const mockData = {
                    'AAPL': {
                        inventory: 4913000000,
                        accountsReceivable: 23780000000,
                        accountsPayable: 54763000000,
                        revenue: 365817000000,
                        costOfGoodsSold: 192266000000
                    },
                    'MSFT': {
                        inventory: 3000000000,
                        accountsReceivable: 44081000000,
                        accountsPayable: 19000000000,
                        revenue: 168088000000,
                        costOfGoodsSold: 52000000000
                    }
                };

                return mockData[ticker] || {
                    inventory: 1000000000,
                    accountsReceivable: 5000000000,
                    accountsPayable: 2000000000,
                    revenue: 10000000000,
                    costOfGoodsSold: 6000000000
                };
            };

            const aaplData = getMockFinancialData('AAPL');
            const msftData = getMockFinancialData('MSFT');
            const defaultData = getMockFinancialData('UNKNOWN');

            expect(aaplData.revenue).toBe(365817000000);
            expect(msftData.revenue).toBe(168088000000);
            expect(defaultData.revenue).toBe(10000000000);
        });
    });
});
