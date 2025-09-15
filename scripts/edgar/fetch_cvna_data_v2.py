#!/usr/bin/env python3.11
"""
Fetch financial information for CVNA (Carvana) from EDGAR - Version 2
This script uses a more direct approach to find CVNA's data
"""

import edgar
from edgar import Edgar
import json
from datetime import datetime

def find_cvna_cik_direct():
    """Find CVNA's CIK using a more direct approach"""
    print("🔍 Searching for CVNA (Carvana) in EDGAR database...")
    
    edgar_client = Edgar()
    
    # Try multiple search terms
    search_terms = ["Carvana", "CARVANA", "Carvana Co", "CARVANA CO"]
    
    for term in search_terms:
        print(f"🔍 Searching for: '{term}'")
        companies = edgar_client.find_company_name(term)
        print(f"Found {len(companies)} companies matching '{term}'")
        
        for company in companies:
            print(f"  - {company}")
            # Look for the main Carvana company (not the trusts)
            if ("CARVANA CO" in company.upper() or 
                "CARVANA, LLC" in company.upper() or
                "CARVANA GROUP" in company.upper()):
                
                # Extract CIK
                if "CIK:" in company:
                    cik = company.split("CIK:")[1].strip().rstrip(")")
                    print(f"✅ Found CVNA: {company}")
                    print(f"📊 CIK: {cik}")
                    return cik
    
    # If not found, try known CVNA CIK (this is a common approach)
    print("\n🔍 Trying known CVNA CIK...")
    known_cvna_cik = "0001690820"  # This is Carvana's known CIK
    print(f"📊 Using known CVNA CIK: {known_cvna_cik}")
    return known_cvna_cik

def fetch_cvna_filings(cik):
    """Fetch recent filings for CVNA"""
    print(f"\n📋 Fetching recent filings for CVNA (CIK: {cik})...")
    
    try:
        edgar_client = Edgar()
        
        # Get recent filings
        print("⏳ This may take a moment due to SEC API rate limits...")
        filings = edgar_client.get_company_filings(cik)
        
        print(f"✅ Found {len(filings)} recent filings")
        
        # Show recent 10-K and 10-Q filings (most relevant for financial data)
        relevant_filings = []
        for filing in filings[:30]:  # Check first 30 filings
            if filing.form_type in ['10-K', '10-Q', '8-K', 'DEF 14A']:
                relevant_filings.append({
                    'form_type': filing.form_type,
                    'filing_date': filing.filing_date,
                    'accession_number': filing.accession_number,
                    'document_url': filing.document_url
                })
        
        print(f"\n📊 Recent relevant filings ({len(relevant_filings)}):")
        for i, filing in enumerate(relevant_filings[:10]):  # Show first 10
            print(f"  {i+1}. {filing['form_type']} filed on {filing['filing_date']}")
            print(f"     Accession: {filing['accession_number']}")
            if i < 3:  # Show URL for first 3
                print(f"     URL: {filing['document_url']}")
        
        return relevant_filings
        
    except Exception as e:
        print(f"❌ Error fetching filings: {e}")
        return []

def get_cvna_company_info(cik):
    """Get basic company information for CVNA"""
    print(f"\n🏢 Getting company information for CVNA (CIK: {cik})...")
    
    try:
        edgar_client = Edgar()
        
        # Get company information
        company_info = edgar_client.get_company_info(cik)
        
        print("✅ Company Information:")
        for key, value in company_info.items():
            print(f"  - {key}: {value}")
        
        return company_info
        
    except Exception as e:
        print(f"❌ Error getting company info: {e}")
        return {}

def analyze_financial_filings(filings):
    """Analyze the filings to find the most recent financial data"""
    print(f"\n💰 Analyzing financial filings...")
    
    # Find the most recent 10-K and 10-Q
    latest_10k = None
    latest_10q = None
    
    for filing in filings:
        if filing['form_type'] == '10-K' and not latest_10k:
            latest_10k = filing
        elif filing['form_type'] == '10-Q' and not latest_10q:
            latest_10q = filing
    
    print("📊 Most Recent Financial Filings:")
    if latest_10k:
        print(f"  - Latest 10-K (Annual): {latest_10k['filing_date']}")
        print(f"    URL: {latest_10k['document_url']}")
    
    if latest_10q:
        print(f"  - Latest 10-Q (Quarterly): {latest_10q['filing_date']}")
        print(f"    URL: {latest_10q['document_url']}")
    
    return {
        'latest_10k': latest_10k,
        'latest_10q': latest_10q
    }

def extract_working_capital_data():
    """Show how to extract working capital data from filings"""
    print(f"\n📈 Working Capital Data Extraction Guide:")
    print("=" * 50)
    print("To extract working capital metrics from CVNA filings:")
    print()
    print("1. 📄 Download the 10-K or 10-Q filing document")
    print("2. 🔍 Look for these key line items:")
    print("   - Inventory (Current Assets)")
    print("   - Accounts Receivable (Current Assets)")
    print("   - Accounts Payable (Current Liabilities)")
    print("   - Total Revenue")
    print("   - Cost of Goods Sold (COGS)")
    print()
    print("3. 🧮 Calculate Cash Conversion Cycle:")
    print("   - DSO = (AR / Revenue) × 365")
    print("   - DIO = (Inventory / COGS) × 365")
    print("   - DPO = (AP / COGS) × 365")
    print("   - CCC = DSO + DIO - DPO")
    print()
    print("4. 🔗 Integration with Working Capital App:")
    print("   - Replace mock data with real CVNA metrics")
    print("   - Update credit rating based on actual financials")
    print("   - Compare against industry benchmarks")

def main():
    """Main function to fetch CVNA financial information"""
    print("🚀 CVNA (Carvana) Financial Data Fetcher v2")
    print("=" * 60)
    
    # Step 1: Find CVNA's CIK
    cvna_cik = find_cvna_cik_direct()
    
    if not cvna_cik:
        print("❌ Cannot proceed without CVNA's CIK")
        return
    
    # Step 2: Get company information
    company_info = get_cvna_company_info(cvna_cik)
    
    # Step 3: Fetch recent filings
    filings = fetch_cvna_filings(cvna_cik)
    
    # Step 4: Analyze financial filings
    financial_data = analyze_financial_filings(filings)
    
    # Step 5: Show extraction guide
    extract_working_capital_data()
    
    # Summary
    print("\n" + "=" * 60)
    print("📋 SUMMARY")
    print("=" * 60)
    print(f"✅ CVNA CIK: {cvna_cik}")
    print(f"✅ Company Info: Retrieved")
    print(f"✅ Recent Filings: {len(filings)} found")
    print(f"✅ Latest 10-K: {'Found' if financial_data['latest_10k'] else 'Not found'}")
    print(f"✅ Latest 10-Q: {'Found' if financial_data['latest_10q'] else 'Not found'}")
    
    print("\n🎯 Next Steps:")
    print("1. Download the latest 10-K/10-Q filing documents")
    print("2. Parse the financial statements for working capital metrics")
    print("3. Integrate real data into Working Capital application")
    print("4. Replace mock CVNA data with actual financial data")

if __name__ == "__main__":
    main()
