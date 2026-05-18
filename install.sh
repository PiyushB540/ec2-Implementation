#!/bin/bash

echo "========================================"
echo "Installing Backend Dependencies"
echo "========================================"
cd backend
npm install
cd ..

echo ""
echo "========================================"
echo "Installing Frontend Dependencies"
echo "========================================"
cd frontend
npm install
cd ..

echo ""
echo "========================================"
echo "Installation Complete!"
echo "========================================"
echo ""
echo "To start the backend: cd backend && npm start"
echo "To start the frontend: cd frontend && npm start"
echo ""
