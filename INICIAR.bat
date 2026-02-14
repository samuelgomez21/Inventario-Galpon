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
echo Iniciando servidores...
echo.

cd /d "%~dp0"

:: Verificar si Node.js está instalado
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo ❌ ERROR: Node.js no está instalado.
    echo    Descárgalo de: https://nodejs.org
    pause
    exit /b 1
)

:: Matar cualquier proceso de node existente
taskkill /F /IM node.exe >nul 2>nul

:: Esperar un momento
timeout /t 2 /nobreak >nul

:: Iniciar el servidor backend API (puerto 3000)
echo ✅ Iniciando servidor API en http://localhost:3000
start /min cmd /c "cd /d %~dp0 && node server-main.js"

:: Esperar a que el servidor backend inicie
timeout /t 3 /nobreak >nul

:: Iniciar el servidor frontend React (puerto 5173)
echo ✅ Iniciando aplicación React en http://localhost:5173
start /min cmd /c "cd /d %~dp0\frontend && npm run dev"

:: Esperar a que el frontend inicie
timeout /t 5 /nobreak >nul

:: Abrir navegador con la aplicación React
echo.
echo ✅ Abriendo aplicación en el navegador...
start http://localhost:5173

echo.

echo ═══════════════════════════════════════════════════════════════════
echo.
echo ✅ Servidor iniciado correctamente!
echo.
echo    📍 URL: http://localhost:3000
echo.
echo    Para cerrar el servidor, cierra esta ventana.
echo.
echo ═══════════════════════════════════════════════════════════════════
echo.
pause

