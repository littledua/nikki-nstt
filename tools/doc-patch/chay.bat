@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Chua cai Node.js. Xem HUONG-DAN.md, muc 1.
  pause
  exit /b
)
echo === 1. So ten file patch ===
node so-patch.js
echo.
echo === 2. Chup man hinh Nox (go q roi Enter khi chup xong) ===
node chup.js
echo.
echo === 3. Doc anh va mo bang ket qua ===
node doc.js
pause
