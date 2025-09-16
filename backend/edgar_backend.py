#!/usr/bin/env python3.11
"""
EDGAR Backend Service for Working Capital Application
Provides real financial data from SEC EDGAR database
"""

import json
import os
import requests
from datetime import datetime, timedelta
from flask import Flask, jsonify, request
from flask_cors import CORS
import time

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend integration

# Cache for storing financial data
financial_data_cache = {}
cache_duration = 3600  # 1 hour in seconds

class EdgarDataFetcher:
    def __init__(self):
        self.headers = {
            'User-Agent': 'Working Capital Analysis Tool (contact@example.com)',
            'Accept': 'application/json'
        }

        # Logo cache to avoid repeated API calls
        self.logo_cache = {}

    def get_company_logo(self, ticker, company_name=None):
        """Fetch company logo from multiple sources"""
        cache_key = ticker.upper()
        if cache_key in self.logo_cache:
            return self.logo_cache[cache_key]

        logo_url = None

        try:
            # Method 1: Try Clearbit Logo API (free, no auth required)
            clearbit_url = f"https://logo.clearbit.com/{self._get_company_domain(ticker)}"
            logo_url = self._test_logo_url(clearbit_url)

            if not logo_url:
                # Method 2: Try Logo.dev API
                logodev_url = f"https://img.logo.dev/{ticker.lower()}.com?token=pk_demo"
                logo_url = self._test_logo_url(logodev_url)

            if not logo_url:
                # Method 3: Try a generic approach with common patterns
                common_domains = [
                    f"{ticker.lower()}.com",
                    f"{company_name.lower().replace(' ', '').replace(',', '').replace('.', '')}.com" if company_name else None
                ]

                for domain in common_domains:
                    if domain:
                        test_url = f"https://logo.clearbit.com/{domain}"
                        logo_url = self._test_logo_url(test_url)
                        if logo_url:
                            break

            # Cache the result (even if None)
            self.logo_cache[cache_key] = logo_url
            return logo_url

        except Exception as e:
            print(f"Error fetching logo for {ticker}: {e}")
            self.logo_cache[cache_key] = None
            return None

    def _get_company_domain(self, ticker):
        """Map ticker symbols to known company domains"""
        domain_map = {
            'AAPL': 'apple.com',
            'MSFT': 'microsoft.com',
            'GOOGL': 'google.com',
            'AMZN': 'amazon.com',
            'TSLA': 'tesla.com',
            'META': 'meta.com',
            'NVDA': 'nvidia.com',
            'JELD': 'jeld-wen.com',
            'WMT': 'walmart.com',
            'F': 'ford.com',
            'CVNA': 'carvana.com'
        }

        return domain_map.get(ticker.upper(), f"{ticker.lower()}.com")

    def _test_logo_url(self, url):
        """Test if a logo URL is valid and accessible"""
        try:
            response = requests.head(url, timeout=3)
            if response.status_code == 200:
                content_type = response.headers.get('content-type', '')
                if content_type.startswith('image/'):
                    return url
        except Exception:
            pass
        return None
    
    def get_company_cik(self, ticker):
        """Get company CIK from ticker symbol"""
        # Known ticker to CIK mappings
        ticker_cik_map = {
            'AAPL': '0000320193',
            'MSFT': '0000789019',
            'GOOGL': '0001652044',
            'CVNA': '0001690820',
            'TSLA': '0001318605',
            'AMZN': '0001018724',
            'META': '0001326801',
            'NVDA': '0001045810',
            'JELD': '0001674335'
        }
        
        return ticker_cik_map.get(ticker.upper())
    
    def fetch_company_financials(self, ticker):
        """Fetch company financial data from SEC API"""
        cik = self.get_company_cik(ticker)
        if not cik:
            return None
        
        try:
            # Fetch company facts (financial data)
            url = f"https://data.sec.gov/api/xbrl/companyfacts/CIK{cik}.json"
            response = requests.get(url, headers=self.headers)
            
            if response.status_code == 200:
                data = response.json()
                return self.extract_financial_metrics(data, ticker)
            else:
                print(f"Error fetching data for {ticker}: {response.status_code}")
                return None
                
        except Exception as e:
            print(f"Error fetching financials for {ticker}: {e}")
            return None
    
    def extract_financial_metrics(self, data, ticker):
        """Extract working capital metrics from SEC data with enhanced tag mapping"""
        try:
            facts = data.get('facts', {})
            us_gaap = facts.get('us-gaap', {})

            # Extract key financial metrics with multiple tag variations
            metrics = {}

            # Revenue - try multiple tags
            revenue_tags = [
                'Revenues', 'RevenueFromContractWithCustomerExcludingAssessedTax',
                'SalesRevenueNet', 'TotalRevenues', 'NetSales', 'SalesRevenueGross'
            ]
            metrics['revenue'] = self._extract_metric_with_fallback(us_gaap, revenue_tags)

            # Cost of Goods Sold - try multiple tags
            cogs_tags = [
                'CostOfGoodsAndServicesSold', 'CostOfRevenue', 'CostOfSales',
                'CostOfGoodsSold', 'CostOfProductsSold', 'CostOfGoodsAndServicesSoldExcludingAcquisitionCosts'
            ]
            metrics['costOfGoodsSold'] = self._extract_metric_with_fallback(us_gaap, cogs_tags)

            # Inventory - try multiple tags
            inventory_tags = [
                'InventoryNet', 'Inventory', 'InventoryFinishedGoods',
                'InventoryRawMaterialsAndSupplies', 'InventoryWorkInProcess'
            ]
            metrics['inventory'] = self._extract_metric_with_fallback(us_gaap, inventory_tags)

            # Accounts Receivable - try multiple tags
            ar_tags = [
                'AccountsReceivableNetCurrent', 'AccountsReceivableNet',
                'AccountsAndNotesReceivableNet', 'AccountsReceivableGross'
            ]
            metrics['accountsReceivable'] = self._extract_metric_with_fallback(us_gaap, ar_tags)

            # Accounts Payable - try multiple tags
            ap_tags = [
                'AccountsPayableCurrent', 'AccountsPayable',
                'AccountsPayableAndAccruedLiabilitiesCurrent', 'AccountsPayableTradeCurrent'
            ]
            metrics['accountsPayable'] = self._extract_metric_with_fallback(us_gaap, ap_tags)

            # Calculate working capital metrics if we have the data
            calculated_metrics = self._calculate_working_capital_metrics(metrics)
            metrics.update(calculated_metrics)

            # Get company name
            company_name = data.get('entityName', ticker)

            # Fetch company logo
            logo_url = self.get_company_logo(ticker, company_name)

            return {
                'ticker': ticker,
                'companyName': company_name,
                'cik': data.get('cik', ''),
                'logoUrl': logo_url,
                'metrics': metrics,
                'calculatedMetrics': calculated_metrics,
                'lastUpdated': datetime.now().isoformat(),
                'dataQuality': self._assess_data_quality(metrics)
            }

        except Exception as e:
            print(f"Error extracting metrics for {ticker}: {e}")
            return None

    def _extract_metric_with_fallback(self, us_gaap, tag_list):
        """Try multiple XBRL tags to extract a financial metric"""
        for tag in tag_list:
            data = us_gaap.get(tag, {}).get('units', {}).get('USD', [])
            if data:
                # Get the most recent annual data (12-month period)
                annual_data = [item for item in data if item.get('fp') == 'FY']
                if annual_data:
                    return annual_data[-1].get('val', 0)
                # Fallback to any available data
                return data[-1].get('val', 0)
        return 0

    def _calculate_working_capital_metrics(self, metrics):
        """Calculate cash conversion cycle and related metrics"""
        calculated = {}

        try:
            revenue = metrics.get('revenue', 0)
            cogs = metrics.get('costOfGoodsSold', 0)
            inventory = metrics.get('inventory', 0)
            ar = metrics.get('accountsReceivable', 0)
            ap = metrics.get('accountsPayable', 0)

            if revenue > 0 and cogs > 0:
                # Days Sales Outstanding (DSO)
                calculated['dso'] = round((ar / revenue) * 365, 1) if revenue > 0 else 0

                # Days Inventory Outstanding (DIO)
                calculated['dio'] = round((inventory / cogs) * 365, 1) if cogs > 0 else 0

                # Days Payable Outstanding (DPO)
                calculated['dpo'] = round((ap / cogs) * 365, 1) if cogs > 0 else 0

                # Cash Conversion Cycle (CCC)
                calculated['cashConversionCycle'] = round(
                    calculated['dso'] + calculated['dio'] - calculated['dpo'], 1
                )

                # Additional metrics
                calculated['workingCapital'] = ar + inventory - ap
                calculated['inventoryTurnover'] = round(cogs / inventory, 2) if inventory > 0 else 0
                calculated['receivablesTurnover'] = round(revenue / ar, 2) if ar > 0 else 0
                calculated['payablesTurnover'] = round(cogs / ap, 2) if ap > 0 else 0

                # Performance indicators
                calculated['cccStatus'] = self._get_ccc_status(calculated['cashConversionCycle'])

            else:
                print(f"Insufficient data for calculations: Revenue={revenue}, COGS={cogs}")

        except Exception as e:
            print(f"Error calculating metrics: {e}")

        return calculated

    def _get_ccc_status(self, ccc):
        """Determine CCC performance status"""
        if ccc < 30:
            return 'excellent'
        elif ccc < 60:
            return 'good'
        elif ccc < 90:
            return 'average'
        else:
            return 'poor'

    def _assess_data_quality(self, metrics):
        """Assess the quality and completeness of extracted data"""
        required_fields = ['revenue', 'costOfGoodsSold', 'inventory', 'accountsReceivable', 'accountsPayable']
        available_fields = sum(1 for field in required_fields if metrics.get(field, 0) > 0)

        quality_score = (available_fields / len(required_fields)) * 100

        if quality_score >= 80:
            return {'score': quality_score, 'status': 'high', 'message': 'All key metrics available'}
        elif quality_score >= 60:
            return {'score': quality_score, 'status': 'medium', 'message': 'Most metrics available'}
        else:
            return {'score': quality_score, 'status': 'low', 'message': 'Limited data available'}
    
    def get_fallback_data(self, ticker):
        """Get fallback data when SEC API fails"""
        fallback_data = {
            'AAPL': {
                'inventory': 4913000000,
                'accountsReceivable': 23780000000,
                'accountsPayable': 54763000000,
                'revenue': 365817000000,
                'costOfGoodsSold': 192266000000
            },
            'MSFT': {
                'inventory': 3000000000,
                'accountsReceivable': 44081000000,
                'accountsPayable': 19000000000,
                'revenue': 168088000000,
                'costOfGoodsSold': 52000000000
            },
            'GOOGL': {
                'inventory': 0,
                'accountsReceivable': 40000000000,
                'accountsPayable': 12000000000,
                'revenue': 282836000000,
                'costOfGoodsSold': 126203000000
            },
            'CVNA': {
                'inventory': 1150000000,
                'accountsReceivable': 350000000,
                'accountsPayable': 180000000,
                'revenue': 12000000000,
                'costOfGoodsSold': 9500000000
            }
        }
        
        data = fallback_data.get(ticker.upper())
        if data:
            # Try to get logo even for fallback data
            logo_url = self.get_company_logo(ticker)

            return {
                'ticker': ticker,
                'companyName': f"{ticker} Company",
                'cik': '',
                'logoUrl': logo_url,
                'metrics': data,
                'lastUpdated': datetime.now().isoformat(),
                'source': 'fallback'
            }
        return None

# Initialize the EDGAR fetcher
edgar_fetcher = EdgarDataFetcher()

@app.route('/api/llm/anthropic', methods=['POST'])
def anthropic_proxy():
    """Proxy Anthropic Messages API to avoid exposing keys and CORS issues."""
    try:
        # Prefer server env var; allow header-based override for local dev
        api_key = os.environ.get('ANTHROPIC_API_KEY') or request.headers.get('X-API-Key')
        if not api_key:
            return jsonify({'error': 'Anthropic API key not provided'}), 400

        body = request.get_json(force=True) or {}

        headers = {
            'Content-Type': 'application/json',
            'x-api-key': api_key,
            'anthropic-version': '2023-06-01',
        }
        resp = requests.post('https://api.anthropic.com/v1/messages', headers=headers, json=body, timeout=30)
        return (resp.text, resp.status_code, {'Content-Type': 'application/json'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/company/<ticker>', methods=['GET'])
def get_company_data(ticker):
    """Get financial data for a specific company ticker"""
    ticker = ticker.upper()
    
    # Check cache first
    cache_key = f"company_{ticker}"
    if cache_key in financial_data_cache:
        cached_data = financial_data_cache[cache_key]
        cache_time = datetime.fromisoformat(cached_data['lastUpdated'])
        if datetime.now() - cache_time < timedelta(seconds=cache_duration):
            return jsonify(cached_data)
    
    # Fetch fresh data
    print(f"Fetching fresh data for {ticker}")
    company_data = edgar_fetcher.fetch_company_financials(ticker)
    
    # If SEC API fails, use fallback data
    if not company_data:
        print(f"SEC API failed for {ticker}, using fallback data")
        company_data = edgar_fetcher.get_fallback_data(ticker)
    
    if company_data:
        # Cache the data
        financial_data_cache[cache_key] = company_data
        return jsonify(company_data)
    else:
        return jsonify({'error': f'No data available for ticker {ticker}'}), 404

@app.route('/api/companies', methods=['GET'])
def get_multiple_companies():
    """Get financial data for multiple companies"""
    tickers = request.args.get('tickers', '').split(',')
    if not tickers or tickers == ['']:
        return jsonify({'error': 'No tickers provided'}), 400
    
    results = {}
    for ticker in tickers:
        ticker = ticker.strip().upper()
        if ticker:
            try:
                response = get_company_data(ticker)
                if response.status_code == 200:
                    results[ticker] = response.get_json()
                else:
                    results[ticker] = {'error': 'Data not available'}
            except Exception as e:
                results[ticker] = {'error': str(e)}
    
    return jsonify(results)

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'cached_companies': len(financial_data_cache)
    })

@app.route('/api/company/<ticker>/metrics', methods=['GET'])
def get_company_metrics(ticker):
    """Get calculated working capital metrics for a company"""
    ticker = ticker.upper()

    # Get the full company data first
    company_data = edgar_fetcher.fetch_company_financials(ticker)
    if not company_data:
        company_data = edgar_fetcher.get_fallback_data(ticker)

    if company_data and 'calculatedMetrics' in company_data:
        return jsonify({
            'ticker': ticker,
            'companyName': company_data.get('companyName', ticker),
            'calculatedMetrics': company_data['calculatedMetrics'],
            'dataQuality': company_data.get('dataQuality', {}),
            'lastUpdated': company_data.get('lastUpdated')
        })
    else:
        return jsonify({'error': f'No calculated metrics available for {ticker}'}), 404

@app.route('/api/company/<ticker>/raw', methods=['GET'])
def get_company_raw_data(ticker):
    """Get raw financial data without calculations"""
    ticker = ticker.upper()

    company_data = edgar_fetcher.fetch_company_financials(ticker)
    if company_data:
        raw_metrics = {k: v for k, v in company_data['metrics'].items()
                      if k in ['revenue', 'costOfGoodsSold', 'inventory', 'accountsReceivable', 'accountsPayable']}
        return jsonify({
            'ticker': ticker,
            'companyName': company_data.get('companyName', ticker),
            'rawMetrics': raw_metrics,
            'dataQuality': company_data.get('dataQuality', {}),
            'lastUpdated': company_data.get('lastUpdated')
        })
    else:
        return jsonify({'error': f'No raw data available for {ticker}'}), 404

@app.route('/api/company/<ticker>/logo', methods=['GET'])
def get_company_logo_endpoint(ticker):
    """Get company logo URL"""
    ticker = ticker.upper()

    try:
        # Try to get company name from cached data first
        cache_key = f"company_{ticker}"
        company_name = None
        if cache_key in financial_data_cache:
            company_name = financial_data_cache[cache_key].get('companyName')

        logo_url = edgar_fetcher.get_company_logo(ticker, company_name)

        if logo_url:
            return jsonify({
                'ticker': ticker,
                'logoUrl': logo_url,
                'cached': cache_key in edgar_fetcher.logo_cache
            })
        else:
            return jsonify({'error': f'No logo found for {ticker}'}), 404

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/cache/clear', methods=['POST'])
def clear_cache():
    """Clear the financial data cache"""
    global financial_data_cache
    financial_data_cache = {}
    edgar_fetcher.logo_cache = {}  # Also clear logo cache
    return jsonify({'message': 'Cache cleared successfully'})

if __name__ == '__main__':
    print("🚀 Starting Enhanced EDGAR Backend Service...")
    print("📊 Available endpoints:")
    print("  - GET /api/company/<ticker> - Get complete financial data for a company")
    print("  - GET /api/company/<ticker>/metrics - Get calculated CCC metrics")
    print("  - GET /api/company/<ticker>/raw - Get raw financial data only")
    print("  - GET /api/company/<ticker>/logo - Get company logo URL")
    print("  - GET /api/companies?tickers=AAPL,MSFT - Get data for multiple companies")
    print("  - GET /api/health - Health check")
    print("  - POST /api/cache/clear - Clear cache")
    print("\n🌐 Server starting on http://localhost:5050")
    print("✨ Enhanced features: Multi-tag XBRL extraction, CCC calculations, data quality assessment")
    
    app.run(debug=False, host='127.0.0.1', port=5050, threaded=True)
