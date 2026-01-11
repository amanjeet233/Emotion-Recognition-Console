@echo OFF
echo =======================================================
echo            TRAINING SPEECH EMOTION MODEL
echo =======================================================
echo.
echo This script will build and run the backend container to train the model.
echo Make sure you have placed the TESS dataset in the './dataset' directory.
echo.

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo Docker is not running. Please start Docker Desktop and try again.
    pause
    exit /b 1
)

docker-compose run --rm backend python train.py

echo.
echo =======================================================
echo                  TRAINING COMPLETE
echo =======================================================
echo The model.h5 and model_metadata.json files have been saved in the 'backend' directory.
echo You can now run 'start.bat' to launch the application.
echo.
pause
