@echo off
title College Project Management System Startup

set PROJECT_ROOT=%~dp0
set AI_DIR=%PROJECT_ROOT%ai_microservice
set BACKEND_DIR=%PROJECT_ROOT%project_management_system
set FRONTEND_DIR=%PROJECT_ROOT%frontend

echo Starting College Project Management System...
echo.

:: AI Microservice
start "AI Microservice" cmd /k "cd /d "%AI_DIR%" && call venv\Scripts\activate.bat && uvicorn main:app --host 127.0.0.1 --port 8001"

:: Django Backend
start "Django Backend" cmd /k "cd /d "%BACKEND_DIR%" && call venv\Scripts\activate.bat && python manage.py runserver 8000"

:: Frontend
start "Frontend" cmd /k "cd /d "%FRONTEND_DIR%" && npm run dev"

echo.
echo All services are starting...
pause