@echo off
title InteEdge ESIC - React Frontend
echo =====================================================================
echo Starting InteEdge ESIC React Frontend on http://localhost:5173
echo Proxying /api requests to http://localhost:8080
echo =====================================================================

cd /d "%~dp0frontend"
if not exist "node_modules" (
    echo Installing frontend dependencies...
    call npm.cmd install
)

node dev-server.mjs
pause
