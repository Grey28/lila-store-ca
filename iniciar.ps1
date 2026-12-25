# Levanta Lila Store CA en segundo plano y comprueba que responda.
# Uso: .\iniciar.cmd  (o doble clic en iniciar.cmd)

$ErrorActionPreference = 'Continue'
$dir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $dir

$env:Path = [System.Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' +
  [System.Environment]::GetEnvironmentVariable('Path', 'User')

function Test-Port([int]$port) {
  return [bool](Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)
}

function Test-Url([string]$url) {
  try {
    $r = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 8
    return ($r.StatusCode -eq 200)
  } catch {
    return $false
  }
}

if (-not (Test-Port 5173)) {
  Start-Process -FilePath 'cmd.exe' `
    -ArgumentList '/c', 'npm.cmd run dev -- --host 127.0.0.1 > dev-server.log 2>&1' `
    -WorkingDirectory $dir -WindowStyle Hidden
}

if (-not (Test-Port 4173)) {
  if (-not (Test-Path (Join-Path $dir 'dist\index.html'))) {
    cmd.exe /c 'npm.cmd run build > build.log 2>&1'
  }
  Start-Process -FilePath 'python.exe' -ArgumentList 'serve.py' `
    -WorkingDirectory $dir -WindowStyle Hidden
}

Start-Sleep -Seconds 3

$dev = Test-Url 'http://127.0.0.1:5173/'
$prod = Test-Url 'http://127.0.0.1:4173/'

Write-Host ''
Write-Host ("Desarrollo:  http://localhost:5173/   -> " + $(if ($dev) { 'OK' } else { 'sin respuesta' }))
Write-Host ("Produccion:  http://127.0.0.1:4173/   -> " + $(if ($prod) { 'OK' } else { 'sin respuesta' }))
Write-Host ''

if (-not ($dev -or $prod)) {
  Write-Host 'No se pudo iniciar ningun servidor. Ejecuta manualmente: npm run dev'
  exit 1
}
exit 0
