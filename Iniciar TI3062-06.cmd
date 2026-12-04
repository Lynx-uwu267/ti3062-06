@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if not errorlevel 1 (
    node.exe scripts\serve.mjs --open
) else (
    powershell.exe -NoProfile -Command "$runtime = Get-AppxPackage -Name 'OpenAI.CodexPrimaryRuntime*' | Sort-Object Version -Descending | Select-Object -First 1; if ($runtime) { $node = Join-Path $runtime.InstallLocation 'dependencies\node\bin\node.exe'; if (Test-Path -LiteralPath $node) { & $node 'scripts/serve.mjs' '--open'; exit $LASTEXITCODE } }; Write-Error 'Se requiere Node.js para iniciar el sitio.'; exit 1"
)
if errorlevel 1 pause
