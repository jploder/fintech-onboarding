#!/usr/bin/env python3.11
"""
Test EDGAR Integration
Simple test to verify the backend service works
"""

import requests
import json
import time

def test_edgar_backend():
    """Test the EDGAR backend service"""
    print("🧪 Testing EDGAR Backend Integration")
    print("=" * 50)
    
    base_url = "http://localhost:5000"
    
    # Test health endpoint
    print("1. Testing health endpoint...")
    try:
        response = requests.get(f"{base_url}/api/health", timeout=5)
        if response.status_code == 200:
            print("✅ Health check passed")
            print(f"   Response: {response.json()}")
        else:
            print(f"❌ Health check failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Health check error: {e}")
        return False
    
    # Test company data endpoint
    print("\n2. Testing company data endpoint...")
    test_tickers = ['CVNA', 'AAPL', 'MSFT']
    
    for ticker in test_tickers:
        print(f"   Testing {ticker}...")
        try:
            response = requests.get(f"{base_url}/api/company/{ticker}", timeout=10)
            if response.status_code == 200:
                data = response.json()
                print(f"   ✅ {ticker}: {data.get('companyName', 'Unknown')}")
                metrics = data.get('metrics', {})
                if metrics:
                    print(f"      Revenue: ${metrics.get('revenue', 0):,}")
                    print(f"      Inventory: ${metrics.get('inventory', 0):,}")
                else:
                    print(f"      ⚠️ No metrics data")
            else:
                print(f"   ❌ {ticker}: HTTP {response.status_code}")
        except Exception as e:
            print(f"   ❌ {ticker}: {e}")
    
    print("\n3. Testing multiple companies endpoint...")
    try:
        response = requests.get(f"{base_url}/api/companies?tickers=CVNA,AAPL", timeout=15)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Multiple companies: {len(data)} companies returned")
            for ticker, company_data in data.items():
                if 'error' not in company_data:
                    print(f"   {ticker}: {company_data.get('companyName', 'Unknown')}")
                else:
                    print(f"   {ticker}: Error - {company_data['error']}")
        else:
            print(f"❌ Multiple companies failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Multiple companies error: {e}")
    
    print("\n" + "=" * 50)
    print("🎯 EDGAR Backend Test Complete!")
    print("=" * 50)
    return True

def show_integration_instructions():
    """Show instructions for testing the full integration"""
    print("\n🔗 Full Integration Test Instructions:")
    print("=" * 50)
    print("1. Start the EDGAR backend:")
    print("   python3.11 edgar_backend.py")
    print("")
    print("2. Start the frontend server:")
    print("   python3 -m http.server 8000")
    print("")
    print("3. Open the Working Capital app:")
    print("   http://localhost:8000/working-capital.html")
    print("")
    print("4. Test with these tickers:")
    print("   - CVNA (Carvana)")
    print("   - AAPL (Apple)")
    print("   - MSFT (Microsoft)")
    print("   - GOOGL (Google)")
    print("")
    print("5. Look for these indicators:")
    print("   - 'Real EDGAR Data' badge (green)")
    print("   - 'Mock Data' badge (orange)")
    print("   - Console logs showing data source")
    print("")
    print("6. Or use the startup script:")
    print("   ./start_edgar_integration.sh")

if __name__ == "__main__":
    print("🚀 EDGAR Integration Test Suite")
    print("=" * 50)
    
    # Test the backend
    backend_working = test_edgar_backend()
    
    # Show integration instructions
    show_integration_instructions()
    
    if backend_working:
        print("\n✅ Backend is working! Ready for full integration test.")
    else:
        print("\n❌ Backend has issues. Check the EDGAR backend service.")
