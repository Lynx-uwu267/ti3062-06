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
set "TI3062_NODE="
where node.exe >nul 2>&1 && set "TI3062_NODE=node.exe"
if not defined TI3062_NODE if exist ".local\node-path.txt" set /p "TI3062_NODE="<".local\node-path.txt"
if not defined TI3062_NODE (
    echo Se requiere Node.js en PATH o su ruta en .local\node-path.txt.
    pause
    exit /b 1
)
"%TI3062_NODE%" "%TI3062_ENTRY%" %TI3062_FLAGS%
set "TI3062_RESULT=%errorlevel%"
if not "%TI3062_RESULT%"=="0" pause
exit /b %TI3062_RESULT%
