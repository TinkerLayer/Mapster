@echo off
rem Makes Mapster.html: the whole app in one file, ready to send to anyone (Windows or Mac).
rem Run it again whenever index.html, css or js have changed.
rem (With /quiet it opens no folder window and does not wait for a key.)
title Mapster - make shareable copy
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\build.ps1"
if errorlevel 1 goto failed
if /i "%~1"=="/quiet" exit /b 0
echo.
echo Mapster.html is shown in the folder window that just opened.
explorer /select,"%~dp0Mapster.html"
echo.
pause
exit /b 0

:failed
echo.
echo Something went wrong - Mapster.html was not made.
if /i "%~1"=="/quiet" exit /b 1
echo.
pause
exit /b 1
