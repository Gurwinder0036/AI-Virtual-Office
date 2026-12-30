# Starts all local services in separate PowerShell windows after preflight checks.
param(
  [switch]$SkipOllamaCheck
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$php = 'D:\Xampp\php\php.exe'

function Read-EnvFile([string]$path) {
  $map = @{}
  if (-not (Test-Path -LiteralPath $path)) { return $map }
  foreach ($line in [System.IO.File]::ReadAllLines($path)) {
    $t = $line.Trim()
    if ($t -eq '' -or $t.StartsWith('#')) { continue }
    $idx = $t.IndexOf('=')
    if ($idx -lt 1) { continue }
    $k = $t.Substring(0, $idx).Trim()
    $v = $t.Substring($idx + 1).Trim()
    if (($v.StartsWith('"') -and $v.EndsWith('"')) -or ($v.StartsWith("'") -and $v.EndsWith("'"))) {
      $v = $v.Substring(1, $v.Length - 2)
    }
    $map[$k] = $v
  }
  return $map
}

function Test-TcpPort([string]$hostName, [int]$port, [int]$timeoutMs = 1500) {
  try {
    $client = New-Object System.Net.Sockets.TcpClient
    $iar = $client.BeginConnect($hostName, $port, $null, $null)
    $ok = $iar.AsyncWaitHandle.WaitOne($timeoutMs, $false)
    if ($ok) { $client.EndConnect($iar); $client.Close(); return $true }
    $client.Close()
    return $false
  } catch { return $false }
}

Write-Host "Running preflight checks..." -ForegroundColor Cyan

if (-not (Test-Path -LiteralPath $php)) { throw "PHP binary not found at $php. Install XAMPP PHP or update `$php in start-dev.ps1." }
if (-not (Test-Path -LiteralPath "$root\backend\vendor\autoload.php")) { throw "Composer dependencies missing. Run infrastructure/scripts/install.ps1 first." }
if (-not (Test-Path -LiteralPath "$root\backend\.env")) { throw "Missing backend/.env. Run infrastructure/scripts/install.ps1 first." }

$backendEnv = Read-EnvFile "$root\backend\.env"
if ($backendEnv['APP_KEY'] -notlike 'base64:*') { throw "backend/.env APP_KEY is not set (expected base64:...). Run php artisan key:generate --force." }

$venvPy = "$root\agent-engine\.venv\Scripts\python.exe"
if (-not (Test-Path -LiteralPath $venvPy)) { throw "Python virtualenv missing at $venvPy. Run infrastructure/scripts/install.ps1 first." }
if (-not (Test-Path -LiteralPath "$root\agent-engine\.env")) { throw "Missing agent-engine/.env. Run infrastructure/scripts/install.ps1 first." }

$agentEnv = Read-EnvFile "$root\agent-engine\.env"
$tokenBackend = [string]$backendEnv['INTERNAL_API_TOKEN']
$tokenAgent = [string]$agentEnv['INTERNAL_API_TOKEN']
if ([string]::IsNullOrWhiteSpace($tokenBackend) -or $tokenBackend.Length -lt 16 -or $tokenBackend -eq 'replace-with-shared-internal-token') {
  throw "INTERNAL_API_TOKEN in backend/.env is missing or a placeholder. Run install.ps1 to generate a shared token."
}
if ($tokenBackend -ne $tokenAgent) {
  throw "INTERNAL_API_TOKEN mismatch between backend/.env and agent-engine/.env. Run install.ps1 to sync tokens."
}

if (-not (Test-Path -LiteralPath "$root\infrastructure\redis\bin\redis-server.exe")) { throw "Portable Redis missing at infrastructure/redis/bin/redis-server.exe" }
if (-not (Test-Path -LiteralPath "$root\infrastructure\redis\bin\redis.windows.conf")) { throw "Missing infrastructure/redis/bin/redis.windows.conf" }
if (-not (Test-Path -LiteralPath "$root\backend\public\assets\office\app.js")) { throw "Frontend bundle missing (backend/public/assets/office/app.js). Run npm run build in frontend/ or run install.ps1." }

$dbHost = if ($backendEnv['DB_HOST']) { $backendEnv['DB_HOST'] } else { '127.0.0.1' }
$dbPort = if ($backendEnv['DB_PORT']) { [int]$backendEnv['DB_PORT'] } else { 3306 }
if (-not (Test-TcpPort $dbHost $dbPort 2000)) {
  throw "Database TCP endpoint ${dbHost}:${dbPort} is not reachable. Start MariaDB in XAMPP Control Panel and verify DB_HOST/DB_PORT in backend/.env."
}
Write-Host "OK: Database reachable at ${dbHost}:${dbPort}" -ForegroundColor Green

# Port conflict checks before spawning any window.
foreach ($p in @(8000, 8080, 8765)) {
  if (Test-TcpPort '127.0.0.1' $p 800) {
    throw "Port $p is already in use on 127.0.0.1. Stop the existing process (or close its terminal) before running start-dev.ps1."
  }
}

$startRedis = $true
if (Test-TcpPort '127.0.0.1' 6379 800) {
  $pong = & "$root\infrastructure\redis\bin\redis-cli.exe" -h 127.0.0.1 -p 6379 ping 2>$null
  if ($pong -eq 'PONG') {
    Write-Host "Redis already running on 127.0.0.1:6379 (PONG) - skipping Redis terminal." -ForegroundColor Yellow
    $startRedis = $false
  } else {
    throw "Port 6379 is occupied by a non-Redis process. Free port 6379 before starting."
  }
}

if (-not $SkipOllamaCheck) {
  try {
    $ollamaBase = if ($agentEnv['OLLAMA_BASE_URL']) { $agentEnv['OLLAMA_BASE_URL'] } else { 'http://127.0.0.1:11434' }
    $tags = & curl.exe --noproxy '*' --max-time 3 -s "$ollamaBase/api/tags" 2>$null
    if ($LASTEXITCODE -eq 0 -and $tags) { Write-Host "OK: Ollama reachable at $ollamaBase" -ForegroundColor Green }
    else { Write-Warning "Ollama is not responding at $ollamaBase. Local AI execution will fail until Ollama is running (ollama serve)." }
  } catch { Write-Warning "Could not verify Ollama reachability. Ensure 'ollama serve' is running." }
}

function Start-Term([string]$title, [string]$workdir, [string]$cmd) {
  $full = "`$env:PATH='D:\Xampp\php;C:\Program Files\nodejs;'+`$env:PATH; `$Host.UI.RawUI.WindowTitle='$title'; $cmd"
  Start-Process powershell -ArgumentList @('-NoExit', '-ExecutionPolicy', 'Bypass', '-Command', $full) -WorkingDirectory $workdir -WindowStyle Normal | Out-Null
  Write-Host "Started: $title" -ForegroundColor Green
}

$phpQ = '"' + $php + '"'
if ($startRedis) {
  Start-Term 'Redis' "$root\infrastructure\redis\bin" '.\redis-server.exe redis.windows.conf --dir .'
}
Start-Term 'Laravel API' "$root\backend" "& $phpQ artisan serve --host=127.0.0.1 --port=8000"
Start-Term 'Reverb' "$root\backend" "& $phpQ artisan reverb:start --host=127.0.0.1 --port=8080"
Start-Term 'Queue Orchestration 1' "$root\backend" "& $phpQ artisan queue:work redis --queue=orchestration,meetings,default --tries=3 --timeout=300 --sleep=1"
Start-Term 'Queue Orchestration 2' "$root\backend" "& $phpQ artisan queue:work redis --queue=orchestration,meetings,default --tries=3 --timeout=300 --sleep=1"
Start-Term 'Queue Agent Execution' "$root\backend" "& $phpQ artisan queue:work redis --queue=agent-execution,default --tries=1 --timeout=1800 --sleep=1"
Start-Term 'Agent Engine' "$root\agent-engine" '.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8765'

Write-Host ""
Write-Host "All services launched in separate terminals." -ForegroundColor Cyan
Write-Host "  Office UI:  http://127.0.0.1:8000"
Write-Host "  Reverb WS:  ws://127.0.0.1:8080"
Write-Host "  AI Engine:  http://127.0.0.1:8765/docs"
