@echo off
title Push InteEdge ESIC to GitHub
echo =====================================================================
echo Push InteEdge - ESIC Insurance Management System to GitHub
echo =====================================================================
echo.
set /p REPO_URL="Paste your GitHub Repository URL (e.g. https://github.com/username/inteedge-esic-insurance.git): "
if "%REPO_URL%"=="" (
    echo No URL entered. Aborting.
    pause
    exit /b 1
)

cd /d "%~dp0"
if not exist ".git" (
    git init
    git branch -M main
)
git add .
git commit -m "Complete InteEdge ESIC Insurance Management System (React + Spring Boot + MySQL)"
git remote remove origin 2>nul
git remote add origin "%REPO_URL%"
git push -u origin main
echo.
echo Done!
pause
