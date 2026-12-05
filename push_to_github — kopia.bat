@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
title Push i Deploy - ProjectBeyond

cd /d "%~dp0"

set "REPO_URL=https://github.com/Jacobss23/ProjectBeyond.git"
set "BRANCH=main"

echo ==============================================
echo  Pelna aktualizacja i deploy: %REPO_URL%
echo ==============================================
echo.

where git >nul 2>&1
if errorlevel 1 (
  echo [BLAD] Nie znaleziono git. Zainstaluj Git for Windows.
  pause
  exit /b 1
)

if not exist ".git" (
  echo [INFO] Inicjalizuje repozytorium...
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

echo [INFO] Synchronizuje ze zdalnym %BRANCH%...
git fetch origin %BRANCH% >nul 2>&1
git rev-parse --verify origin/%BRANCH% >nul 2>&1
if not errorlevel 1 (
  git reset --soft origin/%BRANCH%
)

echo [INFO] Odswiezam indeks, aby kazdy plik mial swiezy commit...
git rm -r --cached . >nul 2>&1
git add -A
if errorlevel 1 goto :fail

for /f "tokens=1-5 delims=/:. " %%a in ("%date% %time%") do set "STAMP=%%a-%%b-%%c %%d:%%e:%%f"
set "MSG=Updated: now (!STAMP!)"

echo [INFO] Tworze commit: !MSG!
git commit --allow-empty -m "!MSG!"
if errorlevel 1 goto :fail

echo [INFO] Wysylam na origin/%BRANCH%...
git push -u origin %BRANCH%
if errorlevel 1 goto :fail

echo.
echo [OK] Gotowe. Wszystkie pliki zaktualizowane i wyslane bez psucia historii Pages.
pause
exit /b 0

:fail
echo.
echo [BLAD] Cos poszlo nie tak. Sprawdz komunikaty powyzej.
pause
exit /b 1