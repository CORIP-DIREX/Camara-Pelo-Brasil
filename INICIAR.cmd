@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Instale Node.js 22 ou superior e abra este arquivo novamente.
  echo As instrucoes completas estao em README.md.
  pause
  exit /b 1
)
echo Abra o endereco Local exibido abaixo no navegador.
echo Para encerrar, pressione Ctrl+C.
node scripts/server.mjs
pause
