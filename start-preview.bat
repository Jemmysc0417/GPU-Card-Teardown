@echo off
setlocal
cd /d "%~dp0"

echo.
echo  TEARDOWN / ATLAS
echo  Serving ROG MATRIX RTX 5090 teardown at:
echo  http://127.0.0.1:4173/
echo.
echo  Close this window or press Ctrl+C to stop the preview server.
echo.

where py >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:4173/"
  py -m http.server 4173 --bind 127.0.0.1
  goto :end
)

where python >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:4173/"
  python -m http.server 4173 --bind 127.0.0.1
  goto :end
)

echo Python 3 was not found on PATH.
echo Run a static server from this folder, then open http://127.0.0.1:4173/
pause

:end
endlocal
