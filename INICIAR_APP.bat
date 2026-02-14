@echo off
title El Galpon - Sistema de Inventario
color 0A

echo.
echo ╔═══════════════════════════════════════════════════════════════╗
echo ║                                                               ║
echo ║         🏪 EL GALPON - SISTEMA DE INVENTARIO                 ║
echo ║                                                               ║
echo ╚═══════════════════════════════════════════════════════════════╝
echo.

cd /d "%~dp0"

:: Matar cualquier proceso de node existente
echo Cerrando servidores anteriores...
taskkill /F /IM node.exe >nul 2>nul
timeout /t 3 /nobreak >nul

:: Iniciar el servidor
echo.
echo ✅ Iniciando servidor en http://localhost:3000
echo.
start /min cmd /c "cd /d %~dp0 && node server-main.js"

:: Esperar a que inicie
timeout /t 5 /nobreak >nul

:: Abrir navegador
echo ✅ Abriendo aplicación en el navegador...
start http://localhost:3000

echo.
echo ═══════════════════════════════════════════════════════════════════
echo.
echo    ✅ SERVIDOR INICIADO
echo.
echo    📍 URL: http://localhost:3000
echo.
echo    Para cerrar, presiona cualquier tecla o cierra esta ventana.
echo.
echo ═══════════════════════════════════════════════════════════════════
echo.
pause

