@echo off
setlocal
cd /d "%~dp0" || exit /b 1
where php.exe >nul 2>nul || (
    echo PHP CLI 8.3+ was not found on PATH. See README.md.
    pause
    exit /b 1
)
echo Open http://127.0.0.1:8008/ in your browser. Press Ctrl+C to stop.
php.exe -S 127.0.0.1:8008 -t public public/router.php
if errorlevel 1 (
    echo The server could not start. See README.md for help with the port and PHP setup.
    pause
    exit /b 1
)
endlocal
