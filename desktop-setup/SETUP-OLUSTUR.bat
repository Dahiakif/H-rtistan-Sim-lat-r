@echo off
chcp 65001 >nul
title Hırtistan Simülatör - Windows Setup Oluşturucu

echo.
echo ==================================================
echo   Hırtistan Simülatör - Windows Setup.exe Aracı
echo ==================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [HATA] Bilgisayarda Node.js kurulu değil!
    echo Lütfen https://nodejs.org adresinden LTS sürümünü kurup tekrar dene.
    echo.
    pause
    exit /b 1
)

cd /d "%~dp0"

if exist "..\public\hirtistan-simulator.html" (
    copy /Y "..\public\hirtistan-simulator.html" "game.html" >nul
) else if exist "..\hirtistan-simulator.html" (
    copy /Y "..\hirtistan-simulator.html" "game.html" >nul
) else if not exist "game.html" (
    echo [HATA] hirtistan-simulator.html bulunamadı!
    echo ZIP dosyasının tamamını klasöre çıkardığından emin ol.
    echo.
    pause
    exit /b 1
)

echo [1/2] Gerekli masaüstü paketleri indiriliyor...
call npm install
if errorlevel 1 (
    echo [HATA] npm install başarısız oldu.
    pause
    exit /b 1
)

echo.
echo [2/2] Windows Setup.exe oluşturuluyor...
call npm run build-win
if errorlevel 1 (
    echo [HATA] Setup oluşturma başarısız oldu.
    pause
    exit /b 1
)

echo.
echo TAMAMLANDI! Kurulum dosyası: release\Hirtistan-Simulator-Setup.exe
echo.
if exist "release" explorer "release"
pause
