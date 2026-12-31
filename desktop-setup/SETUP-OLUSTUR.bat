@echo off
title Hirtistan Simulator - Windows Setup Olusturucu
color 0E
cd /d "%~dp0"

echo.
echo ==================================================
echo   Hirtistan Simulator - Windows Setup.exe Araci
echo ==================================================
echo.

echo "%CD%" | find /I "\AppData\Local\Temp\" >nul
if not errorlevel 1 goto IN_TEMP
goto CHECK_NODE

:IN_TEMP
echo [UYARI] ZIP dosyasini once bir klasore cikarmalisin!
echo ZIP dosyasina sag tikla -^> Tumunu Ayikla -^> Ayikla
echo.
pause
exit /b 1

:CHECK_NODE

where node >nul 2>nul
if errorlevel 1 goto NO_NODE
goto HAS_NODE

:NO_NODE
echo [HATA] Bilgisayarda Node.js kurulu degil!
echo Lutfen https://nodejs.org adresinden LTS surumunu kur.
echo Kurduktan sonra bilgisayari yeniden baslatip tekrar dene.
echo.
pause
exit /b 1

:HAS_NODE
echo Node.js bulundu:
node -v
echo.

if exist "..\public\hirtistan-simulator.html" copy /Y "..\public\hirtistan-simulator.html" "game.html" >nul
if not exist "game.html" if exist "..\hirtistan-simulator.html" copy /Y "..\hirtistan-simulator.html" "game.html" >nul
if not exist "game.html" goto NO_HTML
goto HAS_HTML

:NO_HTML
echo [HATA] hirtistan-simulator.html dosyasi bulunamadi!
echo ZIP dosyasinin tamamini klasore cikardigindan emin ol.
echo.
pause
exit /b 1

:HAS_HTML
echo [1/2] Gerekli masaustu paketleri indiriliyor...
echo Bu islem internet hizina gore 2-4 dakika surebilir, kapatma!
echo.
call npm install
if errorlevel 1 goto NPM_FAIL

echo.
echo [2/2] Windows Setup.exe olusturuluyor...
echo.
call npm run build-win
if errorlevel 1 goto BUILD_FAIL

echo.
echo ==================================================
echo   TAMAMLANDI!
echo   Setup dosyasi: release\Hirtistan-Simulator-Setup.exe
echo ==================================================
echo.
if exist "release" explorer "release"
pause
exit /b 0

:NPM_FAIL
echo.
echo [HATA] Paket indirme basarisiz oldu. Internet baglantini kontrol et.
pause
exit /b 1

:BUILD_FAIL
echo.
echo [HATA] Setup olusturma basarisiz oldu.
echo Yukaridaki hata mesajina bakabilirsin.
pause
exit /b 1
