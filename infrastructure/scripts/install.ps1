# AI Virtual Office - Windows local install
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$php = 'D:\Xampp\php\php.exe'
Write-Host "Root: $root"

$env:PATH = 'D:\Xampp\php;C:\Program Files\nodejs;' + $env:PATH

function Assert-Cmd($name) {
  if (-not (Get-Command $name -ErrorAction SilentlyContinue)) { throw "Required command not found: $name" }
}
function Read-EnvMap([string]$path) {
  $map = [ordered]@{}
  if (-not (Test-Path -LiteralPath $path)) { return $map }
  foreach ($line in [System.IO.File]::ReadAllLines($path)) {
    $t = $line.Trim()
    if ($t -eq '' -or $t.StartsWith('#')) { continue }
    $idx = $t.IndexOf('=')
    if ($idx -lt 1) { continue }
    $map[$t.Substring(0, $idx).Trim()] = $t.Substring($idx + 1).Trim()
  }
  return $map
}
function Unquote([string]$v) {
  if ($null -eq $v) { return '' }
  if (($v.StartsWith('"') -and $v.EndsWith('"')) -or ($v.StartsWith("'") -and $v.EndsWith("'"))) { return $v.Substring(1, $v.Length - 2) }
  return $v
}
function Write-EnvFile([string]$path, $map) {
  $lines = New-Object System.Collections.Generic.List[string]
  $seen = @{}
  foreach ($line in [System.IO.File]::ReadAllLines($path)) {
    $t = $line.Trim()
    if ($t -ne '' -and -not $t.StartsWith('#') -and $t.Contains('=')) {
      $k = $t.Substring(0, $t.IndexOf('=')).Trim()
      if ($map.Contains($k)) {
        $lines.Add("$k=$($map[$k])")
        $seen[$k] = $true
        continue
      }
    }
    if (-not [string]::IsNullOrEmpty($t)) { $lines.Add($line) }
  }
  foreach ($k in $map.Keys) {
    if (-not $seen.ContainsKey($k)) { $lines.Add("$k=$($map[$k])") }
  }
  [System.IO.File]::WriteAllText($path, (($lines -join "`r`n") + "`r`n"), (New-Object System.Text.UTF8Encoding($false)))
}

if (-not (Test-Path -LiteralPath $php)) { throw "PHP not found at $php (XAMPP expected at D:\Xampp)." }
Assert-Cmd node
Assert-Cmd python

$npmCmd = 'C:\Program Files\nodejs\npm.cmd'
if (-not (Test-Path -LiteralPath $npmCmd)) { $npmCmd = (Get-Command npm.cmd -ErrorAction Stop).Source }

if (-not (Test-Path -LiteralPath "$root\infrastructure\tools\composer.phar")) { throw "Composer phar missing at infrastructure/tools/composer.phar" }
if (-not (Test-Path -LiteralPath "$root\infrastructure\redis\bin\redis-server.exe")) { throw "Portable Redis missing at infrastructure/redis/bin/redis-server.exe" }

New-Item -ItemType Directory -Force -Path "$root\storage\project-files", "$root\storage\agent-workspaces" | Out-Null
$wsRoot = ("$root\storage").Replace('\', '/')

if (-not (Test-Path -LiteralPath "$root\backend\.env")) {
  Copy-Item "$root\backend\.env.example" "$root\backend\.env"
  Write-Host "Created backend/.env from example."
}
if (-not (Test-Path -LiteralPath "$root\agent-engine\.env.example")) { throw "Missing agent-engine/.env.example" }
if (-not (Test-Path -LiteralPath "$root\agent-engine\.env")) {
  Copy-Item "$root\agent-engine\.env.example" "$root\agent-engine\.env"
  Write-Host "Created agent-engine/.env from example."
}

# Sync shared internal token and workspace root (BOM-free writes).
$beMap = Read-EnvMap "$root\backend\.env"
$aeMap = Read-EnvMap "$root\agent-engine\.env"
$token = Unquote $beMap['INTERNAL_API_TOKEN']
$aeToken = Unquote $aeMap['INTERNAL_API_TOKEN']
if ($token.Length -lt 32 -and $aeToken.Length -ge 32) { $token = $aeToken }
if ($token.Length -lt 32 -or $token -eq 'replace-with-shared-internal-token') {
  $bytes = New-Object byte[] 32
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  $token = (($bytes | ForEach-Object { $_.ToString('x2') }) -join '')
}
$beUpdates = [ordered]@{
  'INTERNAL_API_TOKEN' = $token
  'WORKSPACE_ROOT' = ('"' + $wsRoot + '"')
  'BROADCAST_CONNECTION' = 'reverb'
  'QUEUE_CONNECTION' = 'redis'
  'REDIS_CLIENT' = 'predis'
  'CACHE_STORE' = 'database'
  'REVERB_HOST' = '127.0.0.1'
  'REVERB_PORT' = '8080'
  'REVERB_SCHEME' = 'http'
  'REVERB_SERVER_HOST' = '0.0.0.0'
  'REVERB_SERVER_PORT' = '8080'
  'REVERB_SCALING_ENABLED' = 'false'
}
if ([string]::IsNullOrWhiteSpace((Unquote $beMap['REVERB_APP_ID']))) { $beUpdates['REVERB_APP_ID'] = [string](Get-Random -Minimum 100000 -Maximum 999999) }
if ([string]::IsNullOrWhiteSpace((Unquote $beMap['REVERB_APP_KEY']))) {
  $b = New-Object byte[] 16; [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
  $beUpdates['REVERB_APP_KEY'] = (($b | ForEach-Object { $_.ToString('x2') }) -join '')
}
if ([string]::IsNullOrWhiteSpace((Unquote $beMap['REVERB_APP_SECRET']))) {
  $b = New-Object byte[] 32; [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
  $beUpdates['REVERB_APP_SECRET'] = (($b | ForEach-Object { $_.ToString('x2') }) -join '')
}
Write-EnvFile "$root\backend\.env" $beUpdates

$aeTokenVal = $token
$aeWsVal = $wsRoot
$aeUpdates = [ordered]@{
  'INTERNAL_API_TOKEN' = $aeTokenVal
  'WORKSPACE_ROOT' = $aeWsVal
}
Write-EnvFile "$root\agent-engine\.env" $aeUpdates
Write-Host "Synced INTERNAL_API_TOKEN and WORKSPACE_ROOT across backend and agent-engine .env files." -ForegroundColor Green

Push-Location "$root\backend"
try {
  & $php "$root\infrastructure\tools\composer.phar" install --no-interaction
  if ($LASTEXITCODE -ne 0) { throw "composer install failed." }
  $envMapNow = Read-EnvMap "$root\backend\.env"
  if ((Unquote $envMapNow['APP_KEY']) -notlike 'base64:*') { & $php artisan key:generate --force }

  # Database preflight (TCP + credentials + database existence) before migrations.
  $envMapNow = Read-EnvMap "$root\backend\.env"
  $dbHost = if ($envMapNow['DB_HOST']) { Unquote $envMapNow['DB_HOST'] } else { '127.0.0.1' }
  $dbPort = if ($envMapNow['DB_PORT']) { [int](Unquote $envMapNow['DB_PORT']) } else { 3306 }
  $dbName = Unquote $envMapNow['DB_DATABASE']
  $dbUser = Unquote $envMapNow['DB_USERNAME']
  try {
    $client = New-Object System.Net.Sockets.TcpClient
    $client.Connect($dbHost, $dbPort)
    $client.Close()
  } catch {
    throw "Cannot reach MariaDB/MySQL at ${dbHost}:${dbPort}. Start MariaDB in XAMPP, create database '$dbName' and user '$dbUser', and update backend/.env DB_* values."
  }
  & $php artisan db:show --no-interaction 2>&1 | Out-Null
  if ($LASTEXITCODE -ne 0) {
    throw "Database connection/credentials check failed for '$dbName' at ${dbHost}:${dbPort} as '$dbUser'. Create the database and user (GRANT ALL ON ``$dbName``.* TO '$dbUser'@'localhost' IDENTIFIED BY '<password>') or fix backend/.env DB_* settings, then re-run install.ps1."
  }

  & $php artisan migrate --force
  if ($LASTEXITCODE -ne 0) { throw "php artisan migrate failed." }
  & $php artisan db:seed --force
  if ($LASTEXITCODE -ne 0) { throw "php artisan db:seed failed." }
  if (-not (Test-Path -LiteralPath "public\storage")) { & $php artisan storage:link }
} finally { Pop-Location }

Push-Location "$root\frontend"
try {
  & $npmCmd install
  if ($LASTEXITCODE -ne 0) { throw "npm install failed." }
  & $npmCmd run build
  if ($LASTEXITCODE -ne 0) { throw "npm run build failed." }
} finally { Pop-Location }
if (-not (Test-Path -LiteralPath "$root\backend\public\assets\office\app.js")) { throw "Frontend build did not produce backend/public/assets/office/app.js" }

Push-Location "$root\agent-engine"
try {
  if (-not (Test-Path -LiteralPath '.venv')) { python -m venv .venv }
  & ".\.venv\Scripts\python.exe" -m pip install -r requirements.txt
  if ($LASTEXITCODE -ne 0) { throw "pip install failed." }
} finally { Pop-Location }

Write-Host "Install complete. Start MariaDB (already verified) and Ollama (ollama serve), then run infrastructure/scripts/start-dev.ps1" -ForegroundColor Cyan
