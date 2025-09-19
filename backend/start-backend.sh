#!/bin/bash

echo "Starting KeyHub Backend Server..."
echo

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

# Check if MySQL is running
echo "Checking MySQL connection..."
if ! command -v mysql &> /dev/null; then
    echo "Warning: MySQL command not found in PATH"
    echo "Please make sure MySQL is installed and running"
    echo
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
    if [ $? -ne 0 ]; then
        echo "Error: Failed to install dependencies"
        exit 1
    fi
    echo
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    if [ -f "config.env" ]; then
        echo "Copying config.env to .env..."
        cp config.env .env
        echo
        echo "Please edit .env file with your database credentials"
        echo
    else
        echo "Error: No .env or config.env file found"
        echo "Please create .env file with your database configuration"
        exit 1
    fi
fi

# Start the server
echo "Starting server..."
echo "Server will be available at: http://localhost:3000"
echo "API endpoints: http://localhost:3000/api"
echo "Health check: http://localhost:3000/health"
echo
echo "Press Ctrl+C to stop the server"
echo

npm run dev
