# Setup Instructions

## Quick Start

### Option 1: Automated Installation (Windows)
1. Double-click `install.bat` to install all dependencies

### Option 2: Automated Installation (Mac/Linux)
1. Run `chmod +x install.sh` to make the script executable
2. Run `./install.sh` to install all dependencies

### Option 3: Manual Installation

#### Backend Setup
```bash
cd backend
npm install
npm start
```

#### Frontend Setup (in a new terminal)
```bash
cd frontend
npm install
npm start
```

## Running the Application

### Terminal 1 - Backend
```bash
cd backend
npm start
# Runs on http://localhost:3000
```

### Terminal 2 - Frontend
```bash
cd frontend
npm start
# Runs on http://localhost:4200
```

### Access Application
Open your browser and go to: http://localhost:4200

## Application Features

### Form Component
- Fill in First Name, Last Name, Email, and Phone
- Real-time validation
- Submit to backend
- Success/error messages

### Table Component
- Displays all submitted data
- Shows creation timestamp
- Delete individual records
- Auto-refresh on new submissions
- Refresh button for manual updates

## File Structure

```
backend/
├── server.js (Express server with API routes)
├── package.json (Dependencies and scripts)
└── node_modules/

frontend/
├── src/
│   ├── app/
│   │   ├── components/ (Form & Table components)
│   │   ├── services/ (API service)
│   │   └── app.component.* (Main component)
│   ├── index.html
│   ├── main.ts
│   └── styles.css
├── package.json
├── angular.json (Angular configuration)
└── node_modules/
```

## Troubleshooting

### CORS Errors
- Ensure backend is running on port 3000
- Frontend should connect to http://localhost:3000

### Port Already in Use
- Backend: Change PORT in backend/server.js
- Frontend: ng serve --port 4201

### Dependencies Not Installing
- Delete node_modules folders
- Run npm cache clean --force
- Reinstall dependencies

## Development

### Development Mode with Hot Reload

**Backend:**
```bash
cd backend
npm run dev  # Uses nodemon for auto-reload
```

**Frontend:**
```bash
cd frontend
npm start  # Already has hot reload
```

## API Documentation

See [README.md](./README.md) for complete API endpoint documentation.
