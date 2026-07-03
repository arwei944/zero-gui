# Build all components for Zero GUI distribution

Write-Host "=== Building Zero GUI ===" -ForegroundColor Cyan

# 1. Build frontend
Write-Host "`n[1/3] Building frontend..." -ForegroundColor Yellow
Set-Location "$PSScriptRoot\..\web"
pnpm install
pnpm run build
if ($LASTEXITCODE -ne 0) { Write-Host "Frontend build failed!" -ForegroundColor Red; exit 1 }
Write-Host "Frontend build OK" -ForegroundColor Green

# 2. Build API
Write-Host "`n[2/3] Building API server..." -ForegroundColor Yellow
Set-Location "$PSScriptRoot\..\api"
go build -o zero-gui-api.exe ./cmd/server
if ($LASTEXITCODE -ne 0) { Write-Host "API build failed!" -ForegroundColor Red; exit 1 }
Write-Host "API build OK" -ForegroundColor Green

# 3. Create dist package
Write-Host "`n[3/3] Creating distribution package..." -ForegroundColor Yellow
Set-Location "$PSScriptRoot\.."
$distDir = "dist\zero-gui"
if (Test-Path $distDir) { Remove-Item -Recurse -Force $distDir }
New-Item -ItemType Directory -Path "$distDir\api" -Force | Out-Null
New-Item -ItemType Directory -Path "$distDir\web" -Force | Out-Null

Copy-Item "api\zero-gui-api.exe" "$distDir\api\"
Copy-Item "web\dist\*" "$distDir\web\" -Recurse
Copy-Item ".env.example" "$distDir\.env"
Copy-Item "docker-compose.yml" "$distDir\"
Copy-Item "docker-compose.prod.yml" "$distDir\"
New-Item -ItemType Directory -Path "$distDir\docker" -Force | Out-Null
Copy-Item "docker\*" "$distDir\docker\" -Recurse

Write-Host "`n=== Build Complete ===" -ForegroundColor Cyan
Write-Host "Distribution package at: $distDir" -ForegroundColor Green
Write-Host "`nTo run: cd $distDir && .\api\zero-gui-api.exe" -ForegroundColor Yellow
