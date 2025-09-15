#!/bin/bash

echo "🚀 Starting EDGAR Integration for Working Capital Application"
echo "============================================================"

# Check if Python 3.11 is available
if ! command -v python3.11 &> /dev/null; then
    echo "❌ Python 3.11 not found. Please install Python 3.11 first."
    exit 1
fi

# Check if Flask is installed
if ! python3.11 -c "import flask" &> /dev/null; then
    echo "❌ Flask not found. Installing Flask..."
    pip3.11 install flask flask-cors
fi

echo "✅ Python 3.11 and Flask are ready"

# Start the EDGAR backend service
echo "🔧 Starting EDGAR Backend Service on port 5000..."
cd ../../backend
python3.11 edgar_backend.py &
BACKEND_PID=$!
cd ..

# Wait a moment for the backend to start
sleep 3

# Check if backend is running
if curl -s http://localhost:5000/api/health > /dev/null; then
    echo "✅ EDGAR Backend Service is running"
else
    echo "⚠️ EDGAR Backend Service may not be ready yet"
fi

# Start the frontend server
echo "🌐 Starting Frontend Server on port 8000..."
python3 -m http.server 8000 &
FRONTEND_PID=$!

echo ""
echo "🎯 Services Started Successfully!"
echo "=================================="
echo "📊 EDGAR Backend: http://localhost:5000"
echo "🌐 Frontend App: http://localhost:8000"
echo "📈 Working Capital App: http://localhost:8000/pages/working-capital.html"
echo ""
echo "🔍 Test the integration:"
echo "  - Try ticker: CVNA, AAPL, MSFT, GOOGL"
echo "  - Check browser console for EDGAR data logs"
echo "  - Look for 'Real EDGAR Data' vs 'Mock Data' indicators"
echo ""
echo "🛑 To stop services:"
echo "  - Press Ctrl+C"
echo "  - Or run: kill $BACKEND_PID $FRONTEND_PID"
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping services..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    echo "✅ Services stopped"
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Wait for user to stop
wait
