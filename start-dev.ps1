$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$venvPython = Join-Path $root "ai-ai-service\venv\Scripts\python.exe"
$venvConfig = Join-Path $root "ai-ai-service\venv\pyvenv.cfg"
$aiPython = "python"

if ((Test-Path $venvPython) -and (Test-Path $venvConfig)) {
  $venvText = Get-Content $venvConfig -Raw
  $venvExecutable = [regex]::Match($venvText, "(?m)^executable = (.+)$").Groups[1].Value.Trim()

  if ($venvExecutable -and (Test-Path $venvExecutable)) {
    $aiPython = $venvPython
  }
  else {
    Write-Host "AI service venv is not usable on this machine; falling back to system Python."
  }
}

function Start-AppProcess {
  param(
    [Parameter(Mandatory = $true)] [string] $Name,
    [Parameter(Mandatory = $true)] [string] $FileName,
    [Parameter(Mandatory = $true)] [string] $Arguments,
    [Parameter(Mandatory = $true)] [string] $WorkingDirectory
  )

  $info = [System.Diagnostics.ProcessStartInfo]::new()
  $info.FileName = $FileName
  $info.Arguments = $Arguments
  $info.WorkingDirectory = $WorkingDirectory
  $info.UseShellExecute = $false
  $info.CreateNoWindow = $false

  $process = [System.Diagnostics.Process]::Start($info)
  Write-Host "$Name started with PID $($process.Id)"
  return $process
}

$processes = @()

try {
  $processes += Start-AppProcess `
    -Name "AI service" `
    -FileName $aiPython `
    -Arguments "-m uvicorn main:app --host 127.0.0.1 --port 8000" `
    -WorkingDirectory (Join-Path $root "ai-ai-service")

  $processes += Start-AppProcess `
    -Name "Backend" `
    -FileName "node" `
    -Arguments "server.js" `
    -WorkingDirectory (Join-Path $root "ai-support-backend")

  $processes += Start-AppProcess `
    -Name "Frontend" `
    -FileName "cmd.exe" `
    -Arguments "/c npm.cmd run dev -- --host 127.0.0.1" `
    -WorkingDirectory (Join-Path $root "ai-support-frontend")

  Write-Host ""
  Write-Host "Frontend:  http://127.0.0.1:5173"
  Write-Host "Backend:   http://127.0.0.1:5000"
  Write-Host "AI service: http://127.0.0.1:8000/docs"
  Write-Host ""
  Write-Host "Press Ctrl+C to stop all services."

  while ($true) {
    Start-Sleep -Seconds 2
    foreach ($process in $processes) {
      if ($process.HasExited) {
        throw "A service exited early. PID $($process.Id), exit code $($process.ExitCode)."
      }
    }
  }
}
finally {
  foreach ($process in $processes) {
    if ($process -and -not $process.HasExited) {
      Stop-Process -Id $process.Id -Force
    }
  }
}
