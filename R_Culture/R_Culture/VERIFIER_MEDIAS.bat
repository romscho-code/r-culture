@echo off
title R_Culture - verification des images et des cris
cd /d "%~dp0"
set "NODE=node"
where node >nul 2>nul
if errorlevel 1 (
  set "NODE="
  if exist "%ProgramFiles%\nodejs\node.exe" set "NODE=%ProgramFiles%\nodejs\node.exe"
  if exist "%LocalAppData%\Programs\nodejs\node.exe" set "NODE=%LocalAppData%\Programs\nodejs\node.exe"
)
if not defined NODE ( echo Node.js introuvable. & pause & exit /b )
"%NODE%" verifier-medias.js
echo.
pause
