
@echo off
title Bank Project - Docker Runner
color 0A

echo =====================================
echo       BANK PROJECT DEPLOYMENT
echo =====================================
echo.

echo [1/4] Stopping existing container...

docker stop 2by-banking-api 2>nul
docker rm 2by-banking-api 2>nul

echo.
echo [2/4] Building Docker image...

docker buildx build --platform linux/amd64 -t tiguila/2by-banking-api:latest --load .

if errorlevel 1 (
    echo ERROR: Docker build failed!
    pause
    exit /b 1
)

echo.
echo [3/4] Starting new container...

docker run -d -p 8080:8080 --name deploy-bank-project --env-file .env tiguila/2by-banking-api:latest

if errorlevel 1 (
    echo ERROR: Container failed to start!
    pause
    exit /b 1
)

echo.
echo [4/4] Checking running containers...

docker ps

echo.
echo =====================================
echo       ALL COMMANDS COMPLETED!
echo =====================================

echo.
echo All containers:
docker ps -a

echo.
echo To view application logs:
echo docker logs -f 2by-banking-api

echo.
pause
