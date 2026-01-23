#!/bin/bash

# Setup script for MCP servers

echo "Setting up MCP servers for British Property UK databases..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "Error: npm is not installed. Please install npm first."
    exit 1
fi

# Install dependencies
echo "Installing dependencies..."
npm install

# Check if .env file exists in parent directory
if [ ! -f "../.env" ]; then
    echo "Warning: .env file not found in project root."
    echo "Please ensure DATABASE_URL and SOLD_DB_URL are set in your .env file."
fi

echo ""
echo "Setup complete!"
echo ""
echo "To test the servers:"
echo "  npm run railway-db"
echo "  npm run ovh-db"
echo ""
echo "See README.md for Cursor configuration instructions."

