# Best-effort stop for local dev services started by start-dev.ps1
$ErrorActionPreference = 'SilentlyContinue'
$patterns = @('artisan serve','artisan reverb:start','artisan queue:work','uvicorn main:app','redis-server.exe')
Get-CimInstance Win32_Process | Where-Object {
  $cmd = [string]$_.CommandLine
  $name = [string]$_.Name
  ($name -match 'php|python|redis-server') -and (($patterns | Where-Object { $cmd -like "*$_*" }).Count -gt 0)
} | ForEach-Object {
  Write-Host "Stopping PID $($_.ProcessId): $($_.Name)"
  Stop-Process -Id $_.ProcessId -Force
}
Write-Host "Stop requested."
