// Working Capital Snapshot Application
class WorkingCapitalApp {
    constructor() {
        this.currentData = null;
        this.peerData = null;
        this.charts = {};
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadPeerData();
        this.lazyLoadFontAwesome();
    }

    bindEvents() {
        // Ticker input
        document.getElementById('fetchTickerData').addEventListener('click', () => {
            this.fetchTickerData();
        });

        // Manual form submission
        document.getElementById('manualDataForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.processManualData();
        });

        // New analysis button
        document.getElementById('newAnalysis').addEventListener('click', () => {
            this.resetToInput();
        });

        // Export report button
        document.getElementById('exportReport').addEventListener('click', () => {
            this.exportReport();
        });

        // Enter key for ticker input
        document.getElementById('tickerInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.fetchTickerData();
            }
        });
    }

    async fetchTickerData() {
        const ticker = document.getElementById('tickerInput').value.trim().toUpperCase();
        if (!ticker) {
            this.showError('Please enter a valid ticker symbol');
            return;
        }

        const loading = document.getElementById('tickerLoading');
        loading.style.display = 'block';

        try {
            // New flow: skip Yahoo. Use EDGAR backend first, then mock, and immediately run LLM enhancement.
            const financialData = await this.fetchFinancialData(ticker);

            this.currentData = {
                ticker: ticker,
                name: ticker,
                industry: this.determineIndustry('Other'),
                description: this.generateCompanyDescription('other', ticker),
                creditRating: this.generateCreditRating(),
                dataSource: financialData.source || 'edgar',
                inventory: financialData.inventory,
                accountsReceivable: financialData.accountsReceivable,
                accountsPayable: financialData.accountsPayable,
                revenue: financialData.revenue,
                costOfGoodsSold: financialData.costOfGoodsSold
            };

            this.generateReport();

        } catch (error) {
            console.error('Error fetching ticker data:', error);
            this.showError(`Failed to prepare data for ${ticker}. Try manual entry or another ticker.`);
        } finally {
            loading.style.display = 'none';
        }
    }

    async fetchFinancialData(ticker) {
        try {
            // Try to fetch real data from EDGAR backend first
            const edgarData = await this.fetchEdgarData(ticker);
            if (edgarData && edgarData.metrics) {
                console.log(`✅ Fetched real EDGAR data for ${ticker}`);

                // Store additional metadata for enhanced display
                this.currentCompanyData = {
                    calculatedMetrics: edgarData.calculatedMetrics || {},
                    dataQuality: edgarData.dataQuality || {},
                    companyName: edgarData.companyName || ticker,
                    logoUrl: edgarData.logoUrl || null
                };

                return { ...edgarData.metrics, source: 'edgar' };
            }

            // Fallback to mock data if EDGAR fails
            console.log(`⚠️ EDGAR data not available for ${ticker}, using mock data`);
            return { ...this.getMockFinancialData(ticker), source: 'mock' };
        } catch (error) {
            console.error('Error fetching financial data:', error);
            return { ...this.getMockFinancialData(ticker), source: 'mock' };
        }
    }

    async fetchEdgarData(ticker) {
        try {
            const response = await fetch(`http://localhost:5050/api/company/${ticker}`);
            if (response.ok) {
                const data = await response.json();
                return data;
            } else {
                console.warn(`EDGAR API returned ${response.status} for ${ticker}`);
                return null;
            }
        } catch (error) {
            console.warn(`EDGAR API not available for ${ticker}:`, error.message);
            return null;
        }
    }

    getMockFinancialData(ticker) {
        // Enhanced mock data with more companies including CVNA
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
            },
            'GOOGL': {
                inventory: 0,
                accountsReceivable: 40000000000,
                accountsPayable: 12000000000,
                revenue: 282836000000,
                costOfGoodsSold: 126203000000
            },
            'CVNA': {
                inventory: 1150000000,
                accountsReceivable: 350000000,
                accountsPayable: 180000000,
                revenue: 12000000000,
                costOfGoodsSold: 9500000000
            },
            'TSLA': {
                inventory: 15000000000,
                accountsReceivable: 3000000000,
                accountsPayable: 15000000000,
                revenue: 96000000000,
                costOfGoodsSold: 75000000000
            },
            'AMZN': {
                inventory: 35000000000,
                accountsReceivable: 50000000000,
                accountsPayable: 80000000000,
                revenue: 570000000000,
                costOfGoodsSold: 350000000000
            }
        };

        return mockData[ticker] || {
            inventory: 1000000000,
            accountsReceivable: 5000000000,
            accountsPayable: 2000000000,
            revenue: 10000000000,
            costOfGoodsSold: 6000000000
        };
    }

    processManualData() {
        const formData = {
            name: document.getElementById('companyName').value,
            industry: document.getElementById('industry').value,
            inventory: parseFloat(document.getElementById('inventory').value),
            accountsReceivable: parseFloat(document.getElementById('accountsReceivable').value),
            accountsPayable: parseFloat(document.getElementById('accountsPayable').value),
            revenue: parseFloat(document.getElementById('revenue').value),
            costOfGoodsSold: parseFloat(document.getElementById('costOfGoodsSold').value),
            timePeriod: document.getElementById('timePeriod').value
        };

        this.currentData = {
            ...formData,
            ticker: 'MANUAL',
            description: this.generateCompanyDescription(formData.industry, formData.name),
            creditRating: this.generateCreditRating()
        };

        this.generateReport();
    }

    generateReport() {
        if (!this.currentData) return;

        // Calculate metrics
        const metrics = this.calculateMetrics(this.currentData);
        
        // Update UI
        this.updateCompanyHeader();
        this.updateMetrics(metrics);
        this.createCharts(metrics);
        this.generateAnalysisSummary(metrics);
        this.updatePeerComparison(metrics);
        
        // Show report section
        document.getElementById('inputSection').style.display = 'none';
        document.getElementById('reportSection').style.display = 'block';
        document.getElementById('reportSection').classList.add('fade-in');
        
        // Add tooltips after DOM is updated
        setTimeout(() => this.addTooltips(), 100);
        
        // Scroll to report
        document.getElementById('reportSection').scrollIntoView({ behavior: 'smooth' });

        // Try to enhance with LLM in the background (non-blocking)
        this.tryLLMEnhancement(metrics).catch(() => {
            /* no-op fallback */
        });
    }

    calculateMetrics(data) {
        const revenue = data.revenue;
        const cogs = data.costOfGoodsSold;
        const inventory = data.inventory;
        const ar = data.accountsReceivable;
        const ap = data.accountsPayable;

        // Calculate days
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
    }

    updateCompanyHeader() {
        // Update company name - use enhanced data if available
        const displayName = this.currentCompanyData?.companyName || this.currentData.name;
        document.getElementById('companyNameDisplay').textContent = displayName;
        document.getElementById('companyDescription').textContent = this.currentData.description;
        document.getElementById('companyIndustry').textContent = this.currentData.industry;

        // Build labeled meta items for cleaner layout
        const isEdgar = this.currentData.dataSource === 'edgar';
        const dataSourceText = isEdgar ? 'Real EDGAR Data' : 'Mock Data';
        const creditRating = this.currentData.creditRating;
        const quality = this.currentCompanyData?.dataQuality;
        const dataQualityText = quality
            ? `${quality.status.toUpperCase()} (${quality.score}%)`
            : (isEdgar ? 'HIGH (100%)' : 'MEDIUM (70%)');

        const metaHtml = `
            <div class="company-meta">
                <div class="meta-item">
                    <div class="meta-label">Company Category</div>
                    <div class="meta-value pill">${this.currentData.industry || 'other'}</div>
                </div>
                <div class="meta-item">
                    <div class="meta-label">Data Source</div>
                    <div class="meta-value pill data-source ${isEdgar ? 'real-data' : 'mock-data'}">${dataSourceText}</div>
                </div>
                <div class="meta-item">
                    <div class="meta-label">Credit Rating</div>
                    <div class="meta-value pill">${creditRating}</div>
                </div>
                <div class="meta-item">
                    <div class="meta-label">Data Quality</div>
                    <div class="meta-value pill ${quality ? quality.status : (isEdgar ? 'quality-high' : 'quality-medium')}">
                        ${dataQualityText}
                    </div>
                </div>
            </div>`;

        document.getElementById('creditRating').innerHTML = metaHtml;

        // Update logo - use real company logo if available
        const logo = document.getElementById('companyLogo');
        if (this.currentCompanyData?.logoUrl) {
            logo.innerHTML = `
                <img src="${this.currentCompanyData.logoUrl}"
                     alt="${displayName} logo"
                     class="company-logo-img"
                     onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                <div class="logo-fallback" style="display: none;">
                    <i class="fas fa-building"></i>
                </div>
            `;
        } else {
            logo.innerHTML = `<i class="fas fa-building"></i>`;
        }
    }

    updateMetrics(metrics) {
        // Use enhanced metrics from backend if available
        if (this.currentCompanyData && this.currentCompanyData.calculatedMetrics) {
            const calc = this.currentCompanyData.calculatedMetrics;
            document.getElementById('cashConversionCycle').textContent = `${calc.cashConversionCycle || 0} days`;
            document.getElementById('daysSalesOutstanding').textContent = `${calc.dso || 0} days`;
            document.getElementById('daysInventoryOutstanding').textContent = `${calc.dio || 0} days`;
            document.getElementById('daysPayableOutstanding').textContent = `${calc.dpo || 0} days`;

            // Display additional metrics if elements exist
            this.displayEnhancedMetrics(calc);
        } else {
            // Fallback to provided metrics
            document.getElementById('cashConversionCycle').textContent = metrics.cashConversionCycle;
            document.getElementById('daysSalesOutstanding').textContent = metrics.daysSalesOutstanding;
            document.getElementById('daysInventoryOutstanding').textContent = metrics.daysInventoryOutstanding;
            document.getElementById('daysPayableOutstanding').textContent = metrics.daysPayableOutstanding;
        }

        // Metrics updated - no status styling needed
    }

    displayEnhancedMetrics(calculatedMetrics) {
        // Display working capital if element exists
        const wcElement = document.getElementById('workingCapital');
        if (wcElement && calculatedMetrics.workingCapital) {
            const formatted = new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).format(calculatedMetrics.workingCapital);
            wcElement.textContent = formatted;
        }

        // Display turnover ratios
        const ratios = {
            'inventoryTurnover': calculatedMetrics.inventoryTurnover,
            'receivablesTurnover': calculatedMetrics.receivablesTurnover,
            'payablesTurnover': calculatedMetrics.payablesTurnover
        };

        Object.entries(ratios).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element && value > 0) {
                element.textContent = `${value.toFixed(2)}x`;
            }
        });

        // No status badges - clean display only
    }

    // Status functions removed - clean display without status styling

    // addStatusClass function removed - no status styling needed

    createCharts(metrics) {
        this.ensureChartJs().then(() => {
            this.createCCCChart(metrics);
            this.createTrendChart(metrics);
            this.createPeerChart(metrics);
        }).catch(() => {
            // no-op if Chart.js fails to load
        });
    }

    createCCCChart(metrics) {
        const ctx = document.getElementById('cccChart').getContext('2d');

        if (this.charts.cccChart) {
            this.charts.cccChart.destroy();
        }

        this.charts.cccChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [
                    'Days Sales Outstanding',
                    'Days Inventory Outstanding',
                    'Days Payable Outstanding',
                    'Cash Conversion Cycle'
                ],
                datasets: [{
                    label: 'Days',
                    data: [
                        metrics.daysSalesOutstanding,
                        metrics.daysInventoryOutstanding,
                        metrics.daysPayableOutstanding,
                        metrics.cashConversionCycle
                    ],
                    backgroundColor: [
                        '#0081BC',
                        '#ef4444',
                        '#00C18C',
                        '#5d676f'
                    ],
                    borderColor: [
                        '#006699',
                        '#b91c1c',
                        '#00A070',
                        '#2b3246'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Days'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.parsed.y} days`;
                            }
                        }
                    }
                }
            }
        });
    }

    createTrendChart(metrics) {
        const el = document.getElementById('trendChart');
        if (!el) return;
        const ctx = el.getContext('2d');

        if (this.charts.trendChart) {
            this.charts.trendChart.destroy();
        }

        // Mock recent periods: show current metric plus prior 3 periods smoothed
        const recent = this.generateRecentCccSeries(metrics.cashConversionCycle);
        this.charts.trendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: recent.labels,
                datasets: [{
                    label: 'CCC (days)',
                    data: recent.values,
                    borderColor: '#0081BC',
                    backgroundColor: 'rgba(0,129,188,0.15)',
                    tension: 0.3,
                    fill: true,
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'Days' }
                    }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });
    }

    generateRecentCccSeries(currentCcc) {
        const labels = ['T-3', 'T-2', 'T-1', 'T'];
        const noise = [0.15, -0.1, 0.05];
        const base = Math.max(-30, currentCcc); // clamp lower bound for visuals
        const prev = noise.map((n, i) => Math.round(base * (1 + n)));
        return { labels, values: [...prev, Math.round(currentCcc)] };
    }

    ensureChartJs() {
        return new Promise((resolve, reject) => {
            if (window.Chart) return resolve();
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
            script.async = true;
            script.onload = () => resolve();
            script.onerror = () => reject();
            document.head.appendChild(script);
        });
    }

    lazyLoadFontAwesome() {
        // Only load Font Awesome if not already loaded
        if (document.querySelector('link[href*="font-awesome"]')) return;
        
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css';
        link.media = 'print';
        link.onload = () => {
            link.media = 'all';
        };
        document.head.appendChild(link);
    }

    addTooltips() {
        // Add tooltips to metric cards
        const metricCards = document.querySelectorAll('.metric-card');
        metricCards.forEach(card => {
            const metricValue = card.querySelector('.metric-value');
            const metricLabel = card.querySelector('.metric-label');
            if (metricValue && metricLabel) {
                const tooltip = this.createTooltip(this.getMetricTooltip(metricLabel.textContent));
                card.style.position = 'relative';
                card.appendChild(tooltip);
                
                // Add hover events
                card.addEventListener('mouseenter', () => {
                    tooltip.style.opacity = '1';
                });
                card.addEventListener('mouseleave', () => {
                    tooltip.style.opacity = '0';
                });
            }
        });

        // Add tooltips to data source badges
        const dataSources = document.querySelectorAll('.data-source');
        dataSources.forEach(badge => {
            const tooltip = this.createTooltip(this.getDataSourceTooltip(badge.textContent));
            badge.style.position = 'relative';
            badge.appendChild(tooltip);
            
            // Add hover events
            badge.addEventListener('mouseenter', () => {
                tooltip.style.opacity = '1';
            });
            badge.addEventListener('mouseleave', () => {
                tooltip.style.opacity = '0';
            });
        });
    }

    createTooltip(text) {
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = text;
        tooltip.style.cssText = `
            position: absolute;
            background: rgba(0,0,0,0.9);
            color: white;
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 0.85rem;
            white-space: nowrap;
            z-index: 1000;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.2s;
            top: -40px;
            left: 50%;
            transform: translateX(-50%);
        `;
        return tooltip;
    }

    getMetricTooltip(metricName) {
        const tooltips = {
            'Days': 'Cash Conversion Cycle: Time from paying suppliers to collecting from customers. Lower is better.',
            'Days Sales Outstanding': 'How long it takes to collect payment from customers. Lower is better.',
            'Days Inventory Outstanding': 'How long inventory sits before being sold. Lower is better.',
            'Days Payable Outstanding': 'How long you take to pay suppliers. Higher is better (free financing).'
        };
        return tooltips[metricName] || 'Financial metric for working capital analysis';
    }

    getDataSourceTooltip(sourceText) {
        if (sourceText.includes('Real EDGAR')) {
            return 'Data sourced from SEC EDGAR filings - official company financial statements';
        } else if (sourceText.includes('Mock')) {
            return 'Sample data for demonstration purposes';
        }
        return 'Financial data source information';
    }

    createPeerChart(metrics) {
        const ctx = document.getElementById('peerChart').getContext('2d');
        
        if (this.charts.peerChart) {
            this.charts.peerChart.destroy();
        }

        const peerMetrics = this.getPeerMetrics();
        const companies = ['Your Company', 'Industry Avg', 'Best in Class'];
        const cccValues = [metrics.cashConversionCycle, peerMetrics.average, peerMetrics.best];

        this.charts.peerChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: companies,
                datasets: [{
                    label: 'Cash Conversion Cycle (Days)',
                    data: cccValues,
                    backgroundColor: [
                        '#0081BC',
                        '#5d676f',
                        '#00C18C'
                    ],
                    borderColor: [
                        '#006699',
                        '#232a42',
                        '#00A070'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Days'
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.parsed.y} days`;
                            }
                        }
                    }
                }
            }
        });
    }

    generateAnalysisSummary(metrics) {
        const summary = document.getElementById('analysisSummary');
        const analysis = this.generateAnalysisText(metrics);
        summary.innerHTML = analysis;
    }

    generateAnalysisText(metrics) {
        const ccc = metrics.cashConversionCycle;
        const dso = metrics.daysSalesOutstanding;
        const dio = metrics.daysInventoryOutstanding;
        const dpo = metrics.daysPayableOutstanding;

        let analysis = `<p><strong>Cash Conversion Cycle Analysis:</strong></p>`;
        
        if (ccc < 30) {
            analysis += `<p>Your company has an excellent cash conversion cycle of ${ccc} days, indicating very efficient working capital management. This means you're converting investments in inventory and receivables into cash quickly.</p>`;
        } else if (ccc < 60) {
            analysis += `<p>Your cash conversion cycle of ${ccc} days is good and shows efficient working capital management. There may be room for improvement in specific areas.</p>`;
        } else {
            analysis += `<p>Your cash conversion cycle of ${ccc} days indicates potential working capital inefficiencies. Consider strategies to improve cash flow management.</p>`;
        }

        analysis += `<p><strong>Key Insights:</strong></p>`;
        analysis += `<ul>`;
        
        if (dso > 45) {
            analysis += `<li>Days Sales Outstanding (${dso} days) is high - consider improving collection processes or offering early payment discounts.</li>`;
        } else {
            analysis += `<li>Days Sales Outstanding (${dso} days) is well managed.</li>`;
        }

        if (dio > 60) {
            analysis += `<li>Days Inventory Outstanding (${dio} days) suggests slow inventory turnover - consider inventory optimization strategies.</li>`;
        } else {
            analysis += `<li>Days Inventory Outstanding (${dio} days) shows good inventory management.</li>`;
        }

        if (dpo < 30) {
            analysis += `<li>Days Payable Outstanding (${dpo} days) is low - you may be paying suppliers too quickly, missing out on free financing.</li>`;
        } else {
            analysis += `<li>Days Payable Outstanding (${dpo} days) shows good use of supplier credit.</li>`;
        }

        analysis += `</ul>`;

        return analysis;
    }

    updatePeerComparison(metrics) {
        const table = document.getElementById('peerComparisonTable');
        const peerMetrics = this.getPeerMetrics();
        
        const tableHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Metric</th>
                        <th>Your Company</th>
                        <th>Industry Average</th>
                        <th>Best in Class</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Cash Conversion Cycle</td>
                        <td>${metrics.cashConversionCycle} days</td>
                        <td>${peerMetrics.average} days</td>
                        <td>${peerMetrics.best} days</td>
                        <td>${this.getStatusIcon(metrics.cashConversionCycle, peerMetrics.average, peerMetrics.best, true)}</td>
                    </tr>
                    <tr>
                        <td>Days Sales Outstanding</td>
                        <td>${metrics.daysSalesOutstanding} days</td>
                        <td>${peerMetrics.dsoAvg} days</td>
                        <td>${peerMetrics.dsoBest} days</td>
                        <td>${this.getStatusIcon(metrics.daysSalesOutstanding, peerMetrics.dsoAvg, peerMetrics.dsoBest, true)}</td>
                    </tr>
                    <tr>
                        <td>Days Inventory Outstanding</td>
                        <td>${metrics.daysInventoryOutstanding} days</td>
                        <td>${peerMetrics.dioAvg} days</td>
                        <td>${peerMetrics.dioBest} days</td>
                        <td>${this.getStatusIcon(metrics.daysInventoryOutstanding, peerMetrics.dioAvg, peerMetrics.dioBest, true)}</td>
                    </tr>
                    <tr>
                        <td>Days Payable Outstanding</td>
                        <td>${metrics.daysPayableOutstanding} days</td>
                        <td>${peerMetrics.dpoAvg} days</td>
                        <td>${peerMetrics.dpoBest} days</td>
                        <td>${this.getStatusIcon(metrics.daysPayableOutstanding, peerMetrics.dpoAvg, peerMetrics.dpoBest, false)}</td>
                    </tr>
                </tbody>
            </table>
        `;
        
        table.innerHTML = tableHTML;
    }

    getStatusIcon(value, average, best, lowerIsBetter) {
        // Determine better-than comparisons
        const betterThanAvg = lowerIsBetter ? value <= average : value >= average;
        const betterThanBest = lowerIsBetter ? value <= best : value >= best;

        if (betterThanBest) {
            return '<i class="fas fa-check-circle status-good"></i> Excellent';
        }
        if (betterThanAvg) {
            return '<i class="fas fa-check-circle status-good"></i> Good';
        }

        // Compute relative gap from average to decide Fair vs Needs Improvement
        const safeAvg = average === 0 ? 1 : Math.abs(average);
        const relativeGap = lowerIsBetter
            ? (value - average) / safeAvg
            : (average - value) / safeAvg;

        if (relativeGap <= 0.25) {
            return '<i class="fas fa-exclamation-triangle status-warning"></i> Fair';
        }
        return '<i class="fas fa-times-circle status-poor"></i> Needs Improvement';
    }

    getPeerMetrics() {
        // Mock peer data - in production, this would come from a database or API
        return {
            average: 45,
            best: 20,
            dsoAvg: 35,
            dsoBest: 15,
            dioAvg: 50,
            dioBest: 25,
            dpoAvg: 40,
            dpoBest: 60
        };
    }

    loadPeerData() {
        // In a real application, this would load peer data from an API
        this.peerData = this.getPeerMetrics();
    }

    generateCompanyDescription(industry, name) {
        const descriptions = {
            'technology': 'A technology company focused on innovation and digital transformation.',
            'retail': 'A retail company serving customers through various channels and platforms.',
            'manufacturing': 'A manufacturing company producing quality products for global markets.',
            'healthcare': 'A healthcare company dedicated to improving patient outcomes and care.',
            'financial': 'A financial services company providing comprehensive financial solutions.',
            'energy': 'An energy company focused on sustainable and efficient energy solutions.',
            'other': 'A diversified company operating across multiple business segments.'
        };
        
        return descriptions[industry] || 'A company focused on delivering value to customers and stakeholders.';
    }

    determineIndustry(sector) {
        const industryMap = {
            'Technology': 'technology',
            'Consumer Discretionary': 'retail',
            'Industrials': 'manufacturing',
            'Healthcare': 'healthcare',
            'Financial Services': 'financial',
            'Energy': 'energy'
        };
        
        return industryMap[sector] || 'other';
    }

    generateCreditRating() {
        const ratings = ['AAA', 'AA+', 'AA', 'AA-', 'A+', 'A', 'A-', 'BBB+', 'BBB', 'BBB-'];
        return ratings[Math.floor(Math.random() * ratings.length)];
    }

    resetToInput() {
        document.getElementById('inputSection').style.display = 'block';
        document.getElementById('reportSection').style.display = 'none';
        
        // Reset forms
        document.getElementById('tickerInput').value = '';
        document.getElementById('manualDataForm').reset();
        
        // Clear charts
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        this.charts = {};
        
        // Reset data
        this.currentData = null;
    }

    exportReport() {
        if (!this.currentData) return;
        
        const reportData = {
            company: this.currentData,
            metrics: this.calculateMetrics(this.currentData),
            generatedAt: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(reportData, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `${this.currentData.name.replace(/\s+/g, '_')}_working_capital_report.json`;
        link.click();
    }

    showError(message) {
        // Create a simple error notification
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-notification';
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #e74c3c;
            color: white;
            padding: 1rem 2rem;
            border-radius: 10px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.2);
            z-index: 1000;
            max-width: 400px;
        `;
        errorDiv.textContent = message;
        
        document.body.appendChild(errorDiv);
        
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }

    // =========================
    // LLM Integration (Optional)
    // =========================

    async tryLLMEnhancement(localMetrics) {
        const { provider, key } = this.getLLMConfig();
        if (!key) {
            console.debug('[WC-LLM] No API key found; skipping LLM');
            return; // LLM disabled if no key set
        }

        try {
            const payload = this.buildWorkingCapitalPayload(this.currentData, localMetrics);
            console.debug('[WC-LLM] Provider:', provider);
            const llmResult = provider === 'anthropic'
                ? await this.callAnthropicViaBackend(payload, key)
                : await this.callOpenAIAgent(payload, key);
            if (!llmResult) return;

            // Expecting llmResult.metrics with same shape as calculateMetrics output
            const metricsFromLLM = this.extractMetricsFromLLM(llmResult);
            if (!metricsFromLLM) return;

            // Update UI with LLM-enhanced metrics
            this.updateMetrics(metricsFromLLM);
            this.createCharts(metricsFromLLM);
            this.generateAnalysisSummary(metricsFromLLM);
            this.updatePeerComparison(metricsFromLLM);
            console.debug('[WC-LLM] Applied LLM-enhanced metrics');
        } catch (err) {
            console.warn('[WC-LLM] enhancement failed:', err);
        }
    }

    getLLMConfig() {
        try {
            const anthropicKey = localStorage.getItem('ANTHROPIC_API_KEY');
            if (anthropicKey) return { provider: 'anthropic', key: anthropicKey };
            const openaiKey = localStorage.getItem('OPENAI_API_KEY');
            if (openaiKey) return { provider: 'openai', key: openaiKey };
            return { provider: null, key: null };
        } catch (_) {
            return { provider: null, key: null };
        }
    }

    buildWorkingCapitalPayload(data, metrics) {
        const periodLabel = data.timePeriod || 'annual';
        return {
            company: {
                ticker: data.ticker || 'MANUAL',
                name: data.name || data.companyName || 'Unknown Company',
                industry: data.industry || 'other',
                description: data.description || ''
            },
            financial_data: {
                period: {
                    type: ['annual','quarterly','monthly'].includes(periodLabel) ? periodLabel : 'annual',
                    year: new Date().getFullYear(),
                    quarter: null,
                    month: null,
                    end_date: new Date().toISOString().slice(0,10)
                },
                balance_sheet: {
                    inventory: data.inventory,
                    accounts_receivable: data.accountsReceivable,
                    accounts_payable: data.accountsPayable,
                    cash_and_equivalents: data.cashAndEquivalents || null,
                    total_current_assets: data.totalCurrentAssets || null,
                    total_current_liabilities: data.totalCurrentLiabilities || null
                },
                income_statement: {
                    revenue: data.revenue,
                    cost_of_goods_sold: data.costOfGoodsSold
                },
                working_capital_metrics: {
                    days_sales_outstanding: metrics.daysSalesOutstanding,
                    days_inventory_outstanding: metrics.daysInventoryOutstanding,
                    days_payable_outstanding: metrics.daysPayableOutstanding,
                    cash_conversion_cycle: metrics.cashConversionCycle
                }
            },
            metadata: {
                data_source: data.dataSource || 'manual',
                last_updated: new Date().toISOString(),
                api_version: '1.0'
            }
        };
    }

    async callOpenAIAgent(payload, apiKey) {
        const prompt = `You are an agent that helps people understand working capital and cash conversion metrics.\n` +
            `You will receive a JSON payload from this application containing a company's inputs.\n` +
            `If the ticker is provided and you know the company, you may use general knowledge to sanity-check values, but do not fetch external data.\n` +
            `Always calculate the working capital metrics using the provided values.\n` +
            `Return ONLY a compact JSON object with this structure:\n` +
            `{"metrics":{"days_sales_outstanding":number,"days_inventory_outstanding":number,"days_payable_outstanding":number,"cash_conversion_cycle":number},"analysis":[string,string,string]}`;

        const body = {
            model: 'gpt-4o-mini',
            messages: [
                { role: 'system', content: 'You are a precise financial analysis agent. Respond with strict JSON only.' },
                { role: 'user', content: `${prompt}\n\nPayload:\n${JSON.stringify(payload)}` }
            ],
            temperature: 0.2
        };

        const resp = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify(body)
        });

        if (!resp.ok) {
            throw new Error(`LLM HTTP ${resp.status}`);
        }
        const json = await resp.json();
        const content = json?.choices?.[0]?.message?.content?.trim();
        if (!content) return null;
        // Ensure JSON
        try {
            const start = content.indexOf('{');
            const end = content.lastIndexOf('}');
            const jsonText = start >= 0 && end >= 0 ? content.slice(start, end + 1) : content;
            return JSON.parse(jsonText);
        } catch (_) {
            return null;
        }
    }

    async callAnthropicAgent(payload, apiKey) {
        const system = 'You are a precise financial analysis agent. Respond with strict JSON only.';
        const prompt = `You are an agent that helps people understand working capital and cash conversion metrics.\n` +
            `You will receive a JSON payload from this application containing a company's inputs.\n` +
            `If the ticker is provided and you know the company, you may use general knowledge to sanity-check values, but do not fetch external data.\n` +
            `Always calculate the working capital metrics using the provided values.\n` +
            `Return ONLY a compact JSON object with this structure:\n` +
            `{"metrics":{"days_sales_outstanding":number,"days_inventory_outstanding":number,"days_payable_outstanding":number,"cash_conversion_cycle":number},"analysis":[string,string,string]}` +
            `\n\nPayload:\n${JSON.stringify(payload)}`;

        const body = {
            model: 'claude-3-haiku-20240307',
            max_tokens: 512,
            system,
            messages: [
                { role: 'user', content: prompt }
            ]
        };

        const resp = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify(body)
        });

        if (!resp.ok) {
            throw new Error(`Anthropic HTTP ${resp.status}`);
        }
        const json = await resp.json();
        const content = Array.isArray(json?.content) && json.content[0]?.type === 'text' ? json.content[0].text?.trim() : null;
        if (!content) return null;
        try {
            const start = content.indexOf('{');
            const end = content.lastIndexOf('}');
            const jsonText = start >= 0 && end >= 0 ? content.slice(start, end + 1) : content;
            return JSON.parse(jsonText);
        } catch (_) {
            return null;
        }
    }

    async callAnthropicViaBackend(payload, apiKey) {
        // Build the same body as direct call
        const system = 'You are a precise financial analysis agent. Respond with strict JSON only.';
        const prompt = `You are an agent that helps people understand working capital and cash conversion metrics.\n` +
            `You will receive a JSON payload from this application containing a company's inputs.\n` +
            `If the ticker is provided and you know the company, you may use general knowledge to sanity-check values, but do not fetch external data.\n` +
            `Always calculate the working capital metrics using the provided values.\n` +
            `Return ONLY a compact JSON object with this structure:\n` +
            `{"metrics":{"days_sales_outstanding":number,"days_inventory_outstanding":number,"days_payable_outstanding":number,"cash_conversion_cycle":number},"analysis":[string,string,string]}` +
            `\n\nPayload:\n${JSON.stringify(payload)}`;

        const body = {
            model: 'claude-3-haiku-20240307',
            max_tokens: 512,
            system,
            messages: [
                { role: 'user', content: prompt }
            ]
        };

        const resp = await fetch('http://localhost:5050/api/llm/anthropic', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-API-Key': apiKey // backend will also accept env var
            },
            body: JSON.stringify(body)
        });
        if (!resp.ok) throw new Error(`Anthropic proxy HTTP ${resp.status}`);
        const json = await resp.json();
        const content = Array.isArray(json?.content) && json.content[0]?.type === 'text' ? json.content[0].text?.trim() : null;
        if (!content) return null;
        try {
            const start = content.indexOf('{');
            const end = content.lastIndexOf('}');
            const jsonText = start >= 0 && end >= 0 ? content.slice(start, end + 1) : content;
            return JSON.parse(jsonText);
        } catch (_) {
            return null;
        }
    }

    extractMetricsFromLLM(llm) {
        try {
            const m = llm.metrics || llm?.data?.metrics || null;
            if (!m) return null;
            const result = {
                daysSalesOutstanding: Math.round(Number(m.days_sales_outstanding)),
                daysInventoryOutstanding: Math.round(Number(m.days_inventory_outstanding)),
                daysPayableOutstanding: Math.round(Number(m.days_payable_outstanding)),
                cashConversionCycle: Math.round(Number(m.cash_conversion_cycle))
            };
            if (Object.values(result).some(v => Number.isNaN(v))) return null;
            return result;
        } catch (_) {
            return null;
        }
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new WorkingCapitalApp();
});
