@echo off
title R_Culture - serveur (ne pas fermer cette fenetre pendant la partie)
cd /d "%~dp0"

if not exist "server.js" (
  echo ERREUR : le fichier server.js est introuvable a cote de LANCER.bat.
  echo Tu as sans doute lance LANCER.bat depuis l'interieur du fichier .zip.
  echo.
  echo Fais d'abord : clic droit sur R_Culture.zip ^> "Extraire tout..." ^> "Extraire",
  echo puis double-clique sur LANCER.bat dans le dossier extrait.
  echo.
  pause
  exit /b
)

set "NODE=node"
where node >nul 2>nul
if errorlevel 1 (
  set "NODE="
  if exist "%ProgramFiles%\nodejs\node.exe" set "NODE=%ProgramFiles%\nodejs\node.exe"
  if exist "%ProgramFiles(x86)%\nodejs\node.exe" set "NODE=%ProgramFiles(x86)%\nodejs\node.exe"
  if exist "%LocalAppData%\Programs\nodejs\node.exe" set "NODE=%LocalAppData%\Programs\nodejs\node.exe"
)
if not defined NODE (
  echo Node.js est introuvable sur ce PC.
  echo Installe la version LTS depuis https://nodejs.org puis redemarre le PC.
  echo.
  pause
  exit /b
)

echo Demarrage de R_Culture...
echo Le jeu va s'ouvrir dans ton navigateur : http://localhost:3000
echo Pour arreter le jeu : ferme cette fenetre.
echo.
start "" cmd /c "timeout /t 2 >nul & start http://localhost:3000"
"%NODE%" server.js
pause
