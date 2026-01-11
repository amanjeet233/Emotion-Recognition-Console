@echo off
echo Initializing Git...
git init

echo Adding files...
git add .

echo Committing...
git commit -m "Initial release of SER Enterprise Console v2.0"

echo Configuring Remote...
git branch -M main
git remote remove origin 2>nul
git remote add origin https://github.com/amanjeet233/Emotion-Recognition-Console.git

echo Pushing to GitHub...
git push -u origin main
pause
