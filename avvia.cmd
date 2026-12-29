@echo off
chcp 65001 >nul
title Aion 2 - sito locale
cd /d "%~dp0"
node server.js --open
pause
