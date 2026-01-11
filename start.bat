@echo OFF
echo =======================================================
echo        STARTING SPEECH EMOTION RECOGNITION APP
echo =======================================================
echo.
echo This script will build and start the frontend and backend services.
echo.
REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo Docker is not running. Please start Docker Desktop and try again.
    pause
    exit /b 1
)

docker-compose up --build
