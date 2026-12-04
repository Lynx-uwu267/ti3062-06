@echo off
setlocal
cd /d "%~dp0"
set "TI3062_ENTRY=scripts/serve.mjs"
set "TI3062_FLAGS=--open"
if "%~1"=="prestamos" (
    set "TI3062_ENTRY=portal/server.mjs"
    set "TI3062_FLAGS=--local --open"
    if not exist "node_modules\@electric-sql\pglite\package.json" (
        echo Instala las dependencias del portal con pnpm install.
        pause
        exit /b 1
    )
)
where node.exe >nul 2>&1
if not errorlevel 1 (
    node.exe "%TI3062_ENTRY%" %TI3062_FLAGS%
) else (
    powershell.exe -NoProfile -Command "$runtime = Get-AppxPackage -Name 'OpenAI.CodexPrimaryRuntime*' | Sort-Object Version -Descending | Select-Object -First 1; if ($runtime) { $node = Join-Path $runtime.InstallLocation 'dependencies\node\bin\node.exe'; if (Test-Path -LiteralPath $node) { $flags = $env:TI3062_FLAGS -split ' '; & $node $env:TI3062_ENTRY @flags; exit $LASTEXITCODE } }; Write-Error 'Se requiere Node.js para iniciar el sitio.'; exit 1"
)
if errorlevel 1 pause
