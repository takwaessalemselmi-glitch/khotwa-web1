@echo off
cd /d "%~dp0"
echo Demarrage de Khotwa... le site s'ouvrira dans quelques secondes.
start "" /b cmd /c "ping -n 8 127.0.0.1 >nul & start http://localhost:3001/index.html"
call npm start
pause
