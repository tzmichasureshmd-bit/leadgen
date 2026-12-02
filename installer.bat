@echo off
title Tzmicha IT Solutions - Lead Generation Tool Installer

echo Installing dependencies...
call npm install

echo Installing Playwright...
call npx playwright install

echo Starting server...
start "React Server" cmd /k "npm start"

echo Waiting for server...
timeout /t 15 /nobreak >nul

echo Opening browser...

if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" "http://localhost:3000"
    goto :eof
)

if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" "http://localhost:3000"
    goto :eof
)

if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" "http://localhost:3000"
    goto :eof
)

if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" "http://localhost:3000"
    goto :eof
)

echo Edge and Chrome not found. Opening default browser...
start "" "http://localhost:3000"

exit