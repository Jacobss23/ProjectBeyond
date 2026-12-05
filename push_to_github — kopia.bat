@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion
title Force Push - ProjectBeyond

cd /d "%~dp0"

set "REPO_URL=https://github.com/Jacobss23/ProjectBeyond.git"
set "BRANCH=main"

echo ==============================================
echo  Odswiezanie repozytorium (force push)
echo ==============================================
echo.

where git >nul 2>&1
if errorlevel 1 (
  echo [BLAD] Nie znaleziono git. Zainstaluj Git for Windows.
  pause
  exit /b 1
)

if exist ".git" (
  echo [INFO] Usuwam stare .git...
  rmdir /s /q ".git"
  if errorlevel 1 goto :fail
)

echo [INFO] Inicjalizuje nowe repozytorium...
git init -b %BRANCH%
if errorlevel 1 goto :fail

git remote add origin "%REPO_URL%"
if errorlevel 1 goto :fail

echo [INFO] Dodaje wszystkie pliki...
git add -A
if errorlevel 1 goto :fail

for /f "tokens=1-5 delims=/:. " %%a in ("%date% %time%") do set "STAMP=%%a-%%b-%%c %%d:%%e:%%f"
set "MSG=Updated: now (!STAMP!)"

echo [INFO] Tworze commit: !MSG!
git commit -m "!MSG!"
if errorlevel 1 goto :fail

echo [INFO] Wysylam z nadpisaniem na origin/%BRANCH%...
git push --force -u origin %BRANCH%
if errorlevel 1 goto :fail

echo.
echo [OK] Wszystko wrzucone od nowa na %BRANCH%.
pause
exit /b 0

:fail
echo.
echo [BLAD] Cos poszlo nie tak. Sprawdz komunikaty powyzej.
pause
exit /b 1