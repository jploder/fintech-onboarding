/**
 * Treasury & Liquidity Management Application
 * Provides comprehensive treasury analysis and liquidity management tools
 */

class TreasuryApp {
    constructor() {
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadSavedData();
    }

    bindEvents() {
        const form = document.getElementById('treasuryForm');
        const newAnalysisBtn = document.getElementById('newAnalysis');
        const exportBtn = document.getElementById('exportReport');

        if (form) {
            form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        if (newAnalysisBtn) {
            newAnalysisBtn.addEventListener('click', () => this.resetAnalysis());
        }

        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportReport());
        }
    }

    handleFormSubmit(e) {
        e.preventDefault();
        
        const formData = this.getFormData();
        if (this.validateData(formData)) {
            this.performAnalysis(formData);
            this.saveData(formData);
        }
    }

    getFormData() {
        return {
            companyName: document.getElementById('companyName').value,
            cashAndEquivalents: parseFloat(document.getElementById('cashAndEquivalents').value) || 0,
            shortTermInvestments: parseFloat(document.getElementById('shortTermInvestments').value) || 0,
            totalCurrentAssets: parseFloat(document.getElementById('totalCurrentAssets').value) || 0,
            totalCurrentLiabilities: parseFloat(document.getElementById('totalCurrentLiabilities').value) || 0,
            totalDebt: parseFloat(document.getElementById('totalDebt').value) || 0,
            ebitda: parseFloat(document.getElementById('ebitda').value) || 0
        };
    }

    validateData(data) {
        const errors = [];

        if (!data.companyName.trim()) {
            errors.push('Company name is required');
        }

        if (data.totalCurrentAssets <= 0) {
            errors.push('Total current assets must be greater than 0');
        }

        if (data.totalCurrentLiabilities <= 0) {
            errors.push('Total current liabilities must be greater than 0');
        }

        if (errors.length > 0) {
            alert('Please fix the following errors:\n' + errors.join('\n'));
            return false;
        }

        return true;
    }

    performAnalysis(data) {
        const metrics = this.calculateMetrics(data);
        this.displayResults(metrics, data);
        this.showReportSection();
    }

    calculateMetrics(data) {
        const cashAndEquivalents = data.cashAndEquivalents;
        const shortTermInvestments = data.shortTermInvestments;
        const totalCurrentAssets = data.totalCurrentAssets;
        const totalCurrentLiabilities = data.totalCurrentLiabilities;
        const totalDebt = data.totalDebt;
        const ebitda = data.ebitda;

        // Calculate liquidity ratios
        const currentRatio = totalCurrentAssets / totalCurrentLiabilities;
        const quickAssets = cashAndEquivalents + shortTermInvestments;
        const quickRatio = quickAssets / totalCurrentLiabilities;
        const cashRatio = cashAndEquivalents / totalCurrentLiabilities;
        const debtToEbitda = ebitda > 0 ? totalDebt / ebitda : 0;

        return {
            currentRatio: currentRatio.toFixed(2),
            quickRatio: quickRatio.toFixed(2),
            cashRatio: cashRatio.toFixed(2),
            debtToEbitda: debtToEbitda.toFixed(2),
            cashAndEquivalents,
            shortTermInvestments,
            totalCurrentAssets,
            totalCurrentLiabilities,
            totalDebt,
            ebitda
        };
    }

    displayResults(metrics, data) {
        // Update metric displays
        document.getElementById('currentRatio').textContent = metrics.currentRatio;
        document.getElementById('quickRatio').textContent = metrics.quickRatio;
        document.getElementById('cashRatio').textContent = metrics.cashRatio;
        document.getElementById('debtToEbitda').textContent = metrics.debtToEbitda;

        // Generate analysis summary
        const summary = this.generateAnalysisSummary(metrics, data);
        document.getElementById('liquiditySummary').innerHTML = summary;
    }

    generateAnalysisSummary(metrics, data) {
        const currentRatio = parseFloat(metrics.currentRatio);
        const quickRatio = parseFloat(metrics.quickRatio);
        const cashRatio = parseFloat(metrics.cashRatio);
        const debtToEbitda = parseFloat(metrics.debtToEbitda);

        let summary = `<h4>Analysis for ${data.companyName}</h4>`;

        // Current Ratio Analysis
        if (currentRatio >= 2.0) {
            summary += `<p><strong>Current Ratio (${metrics.currentRatio}):</strong> Excellent liquidity position. The company has more than sufficient current assets to cover short-term obligations.</p>`;
        } else if (currentRatio >= 1.5) {
            summary += `<p><strong>Current Ratio (${metrics.currentRatio}):</strong> Good liquidity position. The company has adequate current assets to meet short-term obligations.</p>`;
        } else if (currentRatio >= 1.0) {
            summary += `<p><strong>Current Ratio (${metrics.currentRatio}):</strong> Acceptable liquidity position, but monitor closely. Current assets can cover current liabilities.</p>`;
        } else {
            summary += `<p><strong>Current Ratio (${metrics.currentRatio}):</strong> Poor liquidity position. The company may struggle to meet short-term obligations.</p>`;
        }

        // Quick Ratio Analysis
        if (quickRatio >= 1.0) {
            summary += `<p><strong>Quick Ratio (${metrics.quickRatio}):</strong> Strong ability to meet short-term obligations with liquid assets only.</p>`;
        } else if (quickRatio >= 0.5) {
            summary += `<p><strong>Quick Ratio (${metrics.quickRatio}):</strong> Moderate ability to meet short-term obligations with liquid assets.</p>`;
        } else {
            summary += `<p><strong>Quick Ratio (${metrics.quickRatio}):</strong> Limited ability to meet short-term obligations with liquid assets alone.</p>`;
        }

        // Cash Ratio Analysis
        if (cashRatio >= 0.5) {
            summary += `<p><strong>Cash Ratio (${metrics.cashRatio}):</strong> Excellent cash position. Significant cash reserves available for immediate needs.</p>`;
        } else if (cashRatio >= 0.2) {
            summary += `<p><strong>Cash Ratio (${metrics.cashRatio}):</strong> Adequate cash position for normal operations.</p>`;
        } else {
            summary += `<p><strong>Cash Ratio (${metrics.cashRatio}):</strong> Low cash position. Consider increasing cash reserves for better liquidity.</p>`;
        }

        // Debt to EBITDA Analysis
        if (debtToEbitda <= 2.0) {
            summary += `<p><strong>Debt to EBITDA (${metrics.debtToEbitda}):</strong> Low leverage. Strong ability to service debt obligations.</p>`;
        } else if (debtToEbitda <= 4.0) {
            summary += `<p><strong>Debt to EBITDA (${metrics.debtToEbitda}):</strong> Moderate leverage. Manageable debt service requirements.</p>`;
        } else {
            summary += `<p><strong>Debt to EBITDA (${metrics.debtToEbitda}):</strong> High leverage. Consider reducing debt or improving profitability.</p>`;
        }

        // Recommendations
        summary += `<h4>Recommendations:</h4><ul>`;
        
        if (currentRatio < 1.5) {
            summary += `<li>Consider increasing current assets or reducing current liabilities</li>`;
        }
        
        if (quickRatio < 0.5) {
            summary += `<li>Improve liquidity by increasing cash and short-term investments</li>`;
        }
        
        if (cashRatio < 0.2) {
            summary += `<li>Build cash reserves to improve financial flexibility</li>`;
        }
        
        if (debtToEbitda > 4.0) {
            summary += `<li>Focus on debt reduction or EBITDA improvement</li>`;
        }

        summary += `</ul>`;

        return summary;
    }

    showReportSection() {
        document.getElementById('inputSection').style.display = 'none';
        document.getElementById('reportSection').style.display = 'block';
    }

    resetAnalysis() {
        document.getElementById('inputSection').style.display = 'block';
        document.getElementById('reportSection').style.display = 'none';
        document.getElementById('treasuryForm').reset();
        this.clearSavedData();
    }

    exportReport() {
        const metrics = {
            currentRatio: document.getElementById('currentRatio').textContent,
            quickRatio: document.getElementById('quickRatio').textContent,
            cashRatio: document.getElementById('cashRatio').textContent,
            debtToEbitda: document.getElementById('debtToEbitda').textContent
        };

        const summary = document.getElementById('liquiditySummary').textContent;
        
        const report = {
            timestamp: new Date().toISOString(),
            metrics: metrics,
            summary: summary
        };

        const dataStr = JSON.stringify(report, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = 'treasury-analysis-report.json';
        link.click();
    }

    saveData(data) {
        try {
            localStorage.setItem('treasuryData', JSON.stringify(data));
        } catch (e) {
            console.warn('Could not save data to localStorage:', e);
        }
    }

    loadSavedData() {
        try {
            const saved = localStorage.getItem('treasuryData');
            if (saved) {
                const data = JSON.parse(saved);
                this.populateForm(data);
            }
        } catch (e) {
            console.warn('Could not load saved data:', e);
        }
    }

    populateForm(data) {
        Object.keys(data).forEach(key => {
            const element = document.getElementById(key);
            if (element && data[key]) {
                element.value = data[key];
            }
        });
    }

    clearSavedData() {
        try {
            localStorage.removeItem('treasuryData');
        } catch (e) {
            console.warn('Could not clear saved data:', e);
        }
    }
}

// Initialize the application when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TreasuryApp();
});
