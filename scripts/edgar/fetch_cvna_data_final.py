#!/usr/bin/env python3.11
"""
Fetch financial information for CVNA (Carvana) from EDGAR - Final Working Version
This script uses the correct EDGAR API methods
"""

import edgar
from edgar import Edgar
import json
from datetime import datetime
import requests

def find_cvna_cik():
    """Find CVNA's CIK using the correct EDGAR API"""
    print("🔍 Searching for CVNA (Carvana) in EDGAR database...")
    
    edgar_client = Edgar()
    
    # Use the correct method to find company
    companies = edgar_client.find_company_name("Carvana")
    print(f"Found {len(companies)} companies matching 'Carvana'")
    
    # Look for the main Carvana company
    cvna_cik = None
    for company in companies:
        print(f"  - {company}")
        if "CARVANA CO" in company.upper():
            # Extract CIK from the company string
            if "CIK:" in company:
                cvna_cik = company.split("CIK:")[1].strip().rstrip(")")
                print(f"✅ Found CVNA: {company}")
                print(f"📊 CIK: {cvna_cik}")
                return cvna_cik
    
    # If not found in search, use known CIK
    print("\n🔍 Using known CVNA CIK...")
    known_cvna_cik = "0001690820"  # Carvana's known CIK
    print(f"📊 CVNA CIK: {known_cvna_cik}")
    return known_cvna_cik

def get_company_name_by_cik(cik):
    """Get company name using CIK"""
    print(f"\n🏢 Getting company name for CIK: {cik}")
    
    try:
        edgar_client = Edgar()
        company_name = edgar_client.get_company_name_by_cik(cik)
        print(f"✅ Company Name: {company_name}")
        return company_name
    except Exception as e:
        print(f"❌ Error getting company name: {e}")
        return "Unknown"

def fetch_sec_filings_direct(cik):
    """Fetch SEC filings directly from SEC API"""
    print(f"\n📋 Fetching SEC filings for CIK: {cik}")
    
    try:
        # SEC API endpoint for company filings
        url = f"https://data.sec.gov/api/xbrl/companyfacts/CIK{cik}.json"
        
        headers = {
            'User-Agent': 'Working Capital Analysis Tool (contact@example.com)',
            'Accept': 'application/json'
        }
        
        print("⏳ Fetching from SEC API...")
        response = requests.get(url, headers=headers)
        
        if response.status_code == 200:
            data = response.json()
            company_name = data.get('entityName', 'Unknown')
            print(f"✅ Successfully fetched data for: {company_name}")
            
            # Get recent filings
            recent_filings = data.get('filings', {}).get('recent', {})
            
            if recent_filings:
                forms = recent_filings.get('form', [])
                filing_dates = recent_filings.get('filingDate', [])
                accession_numbers = recent_filings.get('accessionNumber', [])
                
                print(f"📊 Found {len(forms)} recent filings")
                
                # Show recent 10-K and 10-Q filings
                relevant_filings = []
                for i, form in enumerate(forms):
                    if form in ['10-K', '10-Q', '8-K'] and i < 20:  # Limit to first 20
                        relevant_filings.append({
                            'form': form,
                            'filing_date': filing_dates[i] if i < len(filing_dates) else 'Unknown',
                            'accession_number': accession_numbers[i] if i < len(accession_numbers) else 'Unknown'
                        })
                
                print(f"\n📊 Recent relevant filings ({len(relevant_filings)}):")
                for i, filing in enumerate(relevant_filings[:10]):
                    print(f"  {i+1}. {filing['form']} filed on {filing['filing_date']}")
                    print(f"     Accession: {filing['accession_number']}")
                
                return {
                    'company_name': company_name,
                    'filings': relevant_filings,
                    'raw_data': data
                }
            else:
                print("❌ No recent filings found")
                return None
        else:
            print(f"❌ Error fetching from SEC API: {response.status_code}")
            return None
            
    except Exception as e:
        print(f"❌ Error fetching SEC filings: {e}")
        return None

def extract_financial_metrics(sec_data):
    """Extract financial metrics from SEC data"""
    print(f"\n💰 Extracting financial metrics...")
    
    if not sec_data or 'raw_data' not in sec_data:
        print("❌ No SEC data available for extraction")
        return None
    
    try:
        raw_data = sec_data['raw_data']
        facts = raw_data.get('facts', {})
        
        # Look for financial data in different sections
        financial_sections = ['us-gaap', 'dei']
        
        extracted_metrics = {}
        
        for section in financial_sections:
            if section in facts:
                section_data = facts[section]
                print(f"📊 Found {section.upper()} data with {len(section_data)} metrics")
                
                # Look for key financial metrics
                key_metrics = {
                    'Assets': ['Assets', 'AssetsCurrent'],
                    'Inventory': ['InventoryNet', 'Inventory'],
                    'Receivables': ['AccountsReceivableNetCurrent', 'AccountsReceivableNet'],
                    'Payables': ['AccountsPayableCurrent', 'AccountsPayable'],
                    'Revenue': ['Revenues', 'RevenueFromContractWithCustomerExcludingAssessedTax'],
                    'CostOfGoodsSold': ['CostOfGoodsAndServicesSold', 'CostOfRevenue']
                }
                
                for metric_type, metric_names in key_metrics.items():
                    for metric_name in metric_names:
                        if metric_name in section_data:
                            metric_data = section_data[metric_name]
                            units = metric_data.get('units', {})
                            
                            # Get the most recent value
                            if 'USD' in units:
                                usd_data = units['USD']
                                if isinstance(usd_data, list) and len(usd_data) > 0:
                                    latest_value = usd_data[-1]  # Most recent
                                    extracted_metrics[metric_type] = {
                                        'value': latest_value.get('val', 0),
                                        'date': latest_value.get('end', 'Unknown'),
                                        'form': latest_value.get('form', 'Unknown')
                                    }
                                    print(f"  ✅ {metric_type}: ${latest_value.get('val', 0):,}")
                                    break
        
        return extracted_metrics
        
    except Exception as e:
        print(f"❌ Error extracting financial metrics: {e}")
        return None

def calculate_working_capital_metrics(metrics):
    """Calculate working capital metrics from extracted data"""
    print(f"\n🧮 Calculating working capital metrics...")
    
    if not metrics:
        print("❌ No metrics available for calculation")
        return None
    
    try:
        # Extract values (convert to millions if needed)
        inventory = metrics.get('Inventory', {}).get('value', 0)
        receivables = metrics.get('Receivables', {}).get('value', 0)
        payables = metrics.get('Payables', {}).get('value', 0)
        revenue = metrics.get('Revenue', {}).get('value', 0)
        cogs = metrics.get('CostOfGoodsSold', {}).get('value', 0)
        
        print(f"📊 Raw Values:")
        print(f"  - Inventory: ${inventory:,}")
        print(f"  - Receivables: ${receivables:,}")
        print(f"  - Payables: ${payables:,}")
        print(f"  - Revenue: ${revenue:,}")
        print(f"  - COGS: ${cogs:,}")
        
        # Calculate metrics (assuming values are in thousands)
        if revenue > 0 and cogs > 0:
            dso = (receivables / revenue) * 365
            dio = (inventory / cogs) * 365 if cogs > 0 else 0
            dpo = (payables / cogs) * 365 if cogs > 0 else 0
            ccc = dso + dio - dpo
            
            print(f"\n📈 Calculated Metrics:")
            print(f"  - Days Sales Outstanding (DSO): {dso:.1f} days")
            print(f"  - Days Inventory Outstanding (DIO): {dio:.1f} days")
            print(f"  - Days Payable Outstanding (DPO): {dpo:.1f} days")
            print(f"  - Cash Conversion Cycle (CCC): {ccc:.1f} days")
            
            return {
                'dso': dso,
                'dio': dio,
                'dpo': dpo,
                'ccc': ccc,
                'raw_data': {
                    'inventory': inventory,
                    'receivables': receivables,
                    'payables': payables,
                    'revenue': revenue,
                    'cogs': cogs
                }
            }
        else:
            print("❌ Insufficient data for calculations")
            return None
            
    except Exception as e:
        print(f"❌ Error calculating metrics: {e}")
        return None

def main():
    """Main function to fetch CVNA financial information"""
    print("🚀 CVNA (Carvana) Financial Data Fetcher - Final Version")
    print("=" * 70)
    
    # Step 1: Find CVNA's CIK
    cvna_cik = find_cvna_cik()
    
    if not cvna_cik:
        print("❌ Cannot proceed without CVNA's CIK")
        return
    
    # Step 2: Get company name
    company_name = get_company_name_by_cik(cvna_cik)
    
    # Step 3: Fetch SEC filings and financial data
    sec_data = fetch_sec_filings_direct(cvna_cik)
    
    # Step 4: Extract financial metrics
    metrics = extract_financial_metrics(sec_data) if sec_data else None
    
    # Step 5: Calculate working capital metrics
    working_capital_metrics = calculate_working_capital_metrics(metrics)
    
    # Summary
    print("\n" + "=" * 70)
    print("📋 SUMMARY")
    print("=" * 70)
    print(f"✅ CVNA CIK: {cvna_cik}")
    print(f"✅ Company Name: {company_name}")
    print(f"✅ SEC Data: {'Retrieved' if sec_data else 'Failed'}")
    print(f"✅ Financial Metrics: {'Extracted' if metrics else 'Failed'}")
    print(f"✅ Working Capital Metrics: {'Calculated' if working_capital_metrics else 'Failed'}")
    
    if working_capital_metrics:
        print(f"\n🎯 CVNA Working Capital Analysis:")
        print(f"  - Cash Conversion Cycle: {working_capital_metrics['ccc']:.1f} days")
        print(f"  - Days Sales Outstanding: {working_capital_metrics['dso']:.1f} days")
        print(f"  - Days Inventory Outstanding: {working_capital_metrics['dio']:.1f} days")
        print(f"  - Days Payable Outstanding: {working_capital_metrics['dpo']:.1f} days")
    
    print("\n🎯 Next Steps:")
    print("1. Integrate this data into the Working Capital application")
    print("2. Replace mock CVNA data with real financial metrics")
    print("3. Add real-time data fetching capability")
    print("4. Implement data caching for better performance")

if __name__ == "__main__":
    main()
