#!/usr/bin/env python3.11
"""
Fetch financial information for CVNA (Carvana) from EDGAR
This script demonstrates how to get SEC filing data for a specific ticker
"""

import edgar
from edgar import Edgar
import json
from datetime import datetime

def find_cvna_cik():
    """Find CVNA's CIK (Central Index Key) from EDGAR"""
    print("🔍 Searching for CVNA (Carvana) in EDGAR database...")
    
    edgar_client = Edgar()
    
    # Search for Carvana
    companies = edgar_client.find_company_name("Carvana")
    print(f"Found {len(companies)} companies matching 'Carvana'")
    
    cvna_company = None
    cvna_cik = None
    
    for company in companies:
        print(f"  - {company}")
        if "CARVANA" in company.upper() and "CO" in company.upper():
            cvna_company = company
            # Extract CIK from the company string
            # Format is usually: "COMPANY NAME (CIK: 0001234567)"
            if "CIK:" in company:
                cvna_cik = company.split("CIK:")[1].strip().rstrip(")")
                break
    
    if cvna_cik:
        print(f"✅ Found CVNA: {cvna_company}")
        print(f"📊 CIK: {cvna_cik}")
        return cvna_cik
    else:
        print("❌ Could not find CVNA in search results")
        return None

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
        for filing in filings[:20]:  # Check first 20 filings
            if filing.form_type in ['10-K', '10-Q', '8-K']:
                relevant_filings.append({
                    'form_type': filing.form_type,
                    'filing_date': filing.filing_date,
                    'accession_number': filing.accession_number,
                    'document_url': filing.document_url
                })
        
        print(f"\n📊 Recent relevant filings ({len(relevant_filings)}):")
        for filing in relevant_filings[:5]:  # Show first 5
            print(f"  - {filing['form_type']} filed on {filing['filing_date']}")
            print(f"    Accession: {filing['accession_number']}")
        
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
        print(f"  - Name: {company_info.get('name', 'N/A')}")
        print(f"  - CIK: {company_info.get('cik', 'N/A')}")
        print(f"  - SIC: {company_info.get('sic', 'N/A')}")
        print(f"  - State: {company_info.get('state', 'N/A')}")
        print(f"  - Business Address: {company_info.get('business_address', 'N/A')}")
        
        return company_info
        
    except Exception as e:
        print(f"❌ Error getting company info: {e}")
        return {}

def fetch_balance_sheet_data(cik):
    """Attempt to fetch balance sheet data from recent 10-K/10-Q"""
    print(f"\n💰 Attempting to fetch balance sheet data for CVNA...")
    
    try:
        edgar_client = Edgar()
        
        # Get recent 10-K filing
        filings = edgar_client.get_company_filings(cik)
        
        # Find the most recent 10-K
        latest_10k = None
        for filing in filings:
            if filing.form_type == '10-K':
                latest_10k = filing
                break
        
        if latest_10k:
            print(f"📄 Found latest 10-K: {latest_10k.filing_date}")
            print(f"🔗 Document URL: {latest_10k.document_url}")
            
            # Note: Parsing the actual financial data from the filing document
            # would require additional parsing logic to extract specific line items
            print("📊 To extract specific financial data, you would need to:")
            print("  1. Download the filing document")
            print("  2. Parse the XBRL/HTML content")
            print("  3. Extract specific line items (inventory, receivables, etc.)")
            
            return {
                'filing_date': latest_10k.filing_date,
                'document_url': latest_10k.document_url,
                'accession_number': latest_10k.accession_number
            }
        else:
            print("❌ No 10-K filing found")
            return None
            
    except Exception as e:
        print(f"❌ Error fetching balance sheet data: {e}")
        return None

def main():
    """Main function to fetch CVNA financial information"""
    print("🚀 CVNA (Carvana) Financial Data Fetcher")
    print("=" * 60)
    
    # Step 1: Find CVNA's CIK
    cvna_cik = find_cvna_cik()
    
    if not cvna_cik:
        print("❌ Cannot proceed without CVNA's CIK")
        return
    
    # Step 2: Get company information
    company_info = get_cvna_company_info(cvna_cik)
    
    # Step 3: Fetch recent filings
    filings = fetch_cvna_filings(cvna_cik)
    
    # Step 4: Attempt to get balance sheet data
    balance_sheet_info = fetch_balance_sheet_data(cvna_cik)
    
    # Summary
    print("\n" + "=" * 60)
    print("📋 SUMMARY")
    print("=" * 60)
    print(f"✅ CVNA CIK: {cvna_cik}")
    print(f"✅ Company Info: Retrieved")
    print(f"✅ Recent Filings: {len(filings)} found")
    print(f"✅ Balance Sheet Data: {'Available' if balance_sheet_info else 'Not found'}")
    
    print("\n🎯 Next Steps:")
    print("1. Use the document URLs to download full filings")
    print("2. Parse XBRL data to extract specific financial metrics")
    print("3. Integrate with Working Capital application")
    print("4. Replace mock data with real CVNA financial data")

if __name__ == "__main__":
    main()
