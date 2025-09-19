@echo off
echo Starting KeyHub Backend Server...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if MySQL is running
echo Checking MySQL connection...
mysql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Warning: MySQL command not found in PATH
    echo Please make sure MySQL is installed and running
    echo.
)

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
    if %errorlevel% neq 0 (
        echo Error: Failed to install dependencies
        pause
        exit /b 1
    )
    echo.
)

REM Check if .env file exists
if not exist ".env" (
    if exist "config.env" (
        echo Copying config.env to .env...
        copy config.env .env
        echo.
        echo Please edit .env file with your database credentials
        echo.
    ) else (
        echo Error: No .env or config.env file found
        echo Please create .env file with your database configuration
        pause
        exit /b 1
    )
)

REM Start the server
echo Starting server...
echo Server will be available at: http://localhost:3000
echo API endpoints: http://localhost:3000/api
echo Health check: http://localhost:3000/health
echo.
echo Press Ctrl+C to stop the server
echo.

npm run dev
