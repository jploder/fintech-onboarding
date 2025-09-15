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
        """Extract working capital metrics from SEC data"""
        try:
            facts = data.get('facts', {})
            us_gaap = facts.get('us-gaap', {})
            
            # Extract key financial metrics
            metrics = {}
            
            # Revenue
            revenue_data = us_gaap.get('Revenues', {}).get('units', {}).get('USD', [])
            if revenue_data:
                metrics['revenue'] = revenue_data[-1].get('val', 0)
            
            # Cost of Goods Sold
            cogs_data = us_gaap.get('CostOfGoodsAndServicesSold', {}).get('units', {}).get('USD', [])
            if cogs_data:
                metrics['costOfGoodsSold'] = cogs_data[-1].get('val', 0)
            
            # Inventory
            inventory_data = us_gaap.get('InventoryNet', {}).get('units', {}).get('USD', [])
            if inventory_data:
                metrics['inventory'] = inventory_data[-1].get('val', 0)
            
            # Accounts Receivable
            ar_data = us_gaap.get('AccountsReceivableNetCurrent', {}).get('units', {}).get('USD', [])
            if ar_data:
                metrics['accountsReceivable'] = ar_data[-1].get('val', 0)
            
            # Accounts Payable
            ap_data = us_gaap.get('AccountsPayableCurrent', {}).get('units', {}).get('USD', [])
            if ap_data:
                metrics['accountsPayable'] = ap_data[-1].get('val', 0)
            
            # Get company name
            company_name = data.get('entityName', ticker)
            
            return {
                'ticker': ticker,
                'companyName': company_name,
                'cik': data.get('cik', ''),
                'metrics': metrics,
                'lastUpdated': datetime.now().isoformat()
            }
            
        except Exception as e:
            print(f"Error extracting metrics for {ticker}: {e}")
            return None
    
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
            return {
                'ticker': ticker,
                'companyName': f"{ticker} Company",
                'cik': '',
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

@app.route('/api/cache/clear', methods=['POST'])
def clear_cache():
    """Clear the financial data cache"""
    global financial_data_cache
    financial_data_cache = {}
    return jsonify({'message': 'Cache cleared successfully'})

if __name__ == '__main__':
    print("🚀 Starting EDGAR Backend Service...")
    print("📊 Available endpoints:")
    print("  - GET /api/company/<ticker> - Get financial data for a company")
    print("  - GET /api/companies?tickers=AAPL,MSFT - Get data for multiple companies")
    print("  - GET /api/health - Health check")
    print("  - POST /api/cache/clear - Clear cache")
    print("\n🌐 Server starting on http://localhost:5050")
    
    app.run(debug=False, host='127.0.0.1', port=5050, threaded=True)
