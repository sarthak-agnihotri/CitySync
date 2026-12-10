<#
.SYNOPSIS
  Starts all 5 CitySync services in a single go:
  1. Python ML API        (http://127.0.0.1:5002)
  2. Staff Backend        (http://127.0.0.1:5000)
  3. Staff Frontend       (http://127.0.0.1:5173)
  4. Citizen Backend      (http://127.0.0.1:5001)
  5. Citizen Frontend     (http://127.0.0.1:5174)
#>

$Root = $PSScriptRoot

Write-Host "=== CitySync Single-Command Launcher ===" -ForegroundColor Cyan

# Check if MongoDB is reachable on 127.0.0.1:27017 (skip if using Atlas URI in .env)
$envContent = Get-Content (Join-Path $Root "backend\.env") -ErrorAction SilentlyContinue | Out-String
if ($envContent -match "127\.0\.0\.1:27017|localhost:27017") {
    $mongoCheck = Test-NetConnection -ComputerName 127.0.0.1 -Port 27017 -WarningAction SilentlyContinue
    if (-not $mongoCheck.TcpTestSucceeded) {
        Write-Host "MongoDB is not running on 127.0.0.1:27017. Attempting to start Docker container 'citysync-mongo'..." -ForegroundColor Yellow
        docker start citysync-mongo 2>$null | Out-Null
        Start-Sleep -Seconds 2
        $mongoCheck = Test-NetConnection -ComputerName 127.0.0.1 -Port 27017 -WarningAction SilentlyContinue
        if (-not $mongoCheck.TcpTestSucceeded) {
            Write-Host "ERROR: MongoDB is still not reachable on 127.0.0.1:27017." -ForegroundColor Red
            Write-Host "Open Docker Desktop and run: docker run -d -p 27017:27017 --name citysync-mongo mongo:7" -ForegroundColor Yellow
            Write-Host "Or set your MongoDB Atlas URI in backend/.env and CitySyncPublic/backend/.env." -ForegroundColor Yellow
            exit 1
        }
    }
}

function Start-ServiceWindow($Title, $WorkDir, $Command) {
    Start-Process powershell -WorkingDirectory $WorkDir -ArgumentList "-NoExit", "-Command", "`$Host.UI.RawUI.WindowTitle = '$Title'; $Command"
}

Write-Host "Starting 1/5: Python ML API (:5002)..." -ForegroundColor Green
Start-ServiceWindow "CitySync ML API (:5002)" "$Root\ml" "python api.py"

Write-Host "Starting 2/5: Staff Backend (:5000)..." -ForegroundColor Green
Start-ServiceWindow "CitySync Staff Backend (:5000)" "$Root\backend" "npm run dev"

Write-Host "Starting 3/5: Staff Frontend (:5173)..." -ForegroundColor Green
Start-ServiceWindow "CitySync Staff Frontend (:5173)" "$Root\frontend" "npm run dev"

Write-Host "Starting 4/5: Citizen Backend (:5001)..." -ForegroundColor Green
Start-ServiceWindow "CitySync Citizen Backend (:5001)" "$Root\CitySyncPublic\backend" "npm run dev"

Write-Host "Starting 5/5: Citizen Frontend (:5174)..." -ForegroundColor Green
Start-ServiceWindow "CitySync Citizen Frontend (:5174)" "$Root\CitySyncPublic\frontend" "npm run dev"

Write-Host ""
Write-Host "All 5 services launched!" -ForegroundColor Cyan
Write-Host "  Staff Portal   : http://127.0.0.1:5173"
Write-Host "  Citizen Portal : http://127.0.0.1:5174"
Write-Host "  ML Healthcheck : http://127.0.0.1:5002/health"
