@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
title Push - ProjectBeyond

cd /d "%~dp0"

set "REPO_URL=https://github.com/Jacobss23/ProjectBeyond.git"
set "BRANCH=main"

echo ==============================================
echo  Push projektu do GitHub: %REPO_URL%
echo ==============================================
echo.

where git >nul 2>&1
if errorlevel 1 (
  echo [BLAD] Nie znaleziono git. Zainstaluj Git for Windows.
  pause
  exit /b 1
)

if not exist ".git" (
  git init -b %BRANCH%
  if errorlevel 1 goto :fail
)

git remote get-url origin >nul 2>&1
if errorlevel 1 (
  git remote add origin "%REPO_URL%"
) else (
  git remote set-url origin "%REPO_URL%"
)
if errorlevel 1 goto :fail

git fetch origin %BRANCH% >nul 2>&1
git rm -r --cached . >nul 2>&1
git add -A
if errorlevel 1 goto :fail

for /f "tokens=1-4 delims=/:. " %%a in ("%date% %time%") do set "STAMP=%%a-%%b-%%c %%d"
set "MSG=Updated: now (!STAMP!)"

git commit --allow-empty -m "!MSG!"
if errorlevel 1 goto :fail

git push origin %BRANCH%
if errorlevel 1 (
  git push -u origin %BRANCH%
  if errorlevel 1 goto :fail
)

echo.
echo [OK] Wyslano na origin/%BRANCH%.
pause
exit /b 0

:fail
echo.
echo [BLAD] Cos poszlo nie tak. Sprawdz komunikaty powyzej.
pause
exit /b 1