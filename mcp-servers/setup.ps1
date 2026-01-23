# Setup script for MCP servers (PowerShell)

Write-Host "Setting up MCP servers for British Property UK databases..." -ForegroundColor Cyan

# Check if Node.js is installed
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "Error: Node.js is not installed. Please install Node.js first." -ForegroundColor Red
    exit 1
}

# Check if npm is installed
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "Error: npm is not installed. Please install npm first." -ForegroundColor Red
    exit 1
}

# Install dependencies
Write-Host "Installing dependencies..." -ForegroundColor Yellow
npm install

# Check if .env file exists in parent directory
if (-not (Test-Path "..\.env")) {
    Write-Host "Warning: .env file not found in project root." -ForegroundColor Yellow
    Write-Host "Please ensure DATABASE_URL and SOLD_DB_URL are set in your .env file." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "To test the servers:" -ForegroundColor Cyan
Write-Host "  npm run railway-db"
Write-Host "  npm run ovh-db"
Write-Host ""
Write-Host "See README.md for Cursor configuration instructions." -ForegroundColor Cyan

