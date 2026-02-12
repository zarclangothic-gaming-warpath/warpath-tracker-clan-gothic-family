#!/bin/bash

# Warpath Conquest Tracker - Start Script
# Usage: bash start.sh [port]

PORT=${1:-8080}

echo "========================================="
echo "Warpath Conquest Tracker"
echo "========================================="
echo ""
echo "Starting development server on port $PORT..."
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "node_modules not found. Installing dependencies..."
    npm install
fi

# Start the server
node server.js $PORT

echo ""
echo "Server stopped."
