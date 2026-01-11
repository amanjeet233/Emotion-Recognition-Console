@echo OFF
echo =======================================================
echo         STOPPING SPEECH EMOTION RECOGNITION APP
echo =======================================================
echo.
echo This script will stop and remove the running containers.
echo.

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo Docker is not running. Please start Docker Desktop and try again.
    pause
    exit /b 1
)

docker-compose down

echo.
echo Application has been stopped.
echo.
pause
