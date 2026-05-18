@echo off
echo ========================================
echo Installing Backend Dependencies
echo ========================================
cd backend
call npm install
cd ..

echo.
echo ========================================
echo Installing Frontend Dependencies
echo ========================================
cd frontend
call npm install
cd ..

echo.
echo ========================================
echo Installation Complete!
echo ========================================
echo.
echo To start the backend: cd backend && npm start
echo To start the frontend: cd frontend && npm start
echo.
pause
