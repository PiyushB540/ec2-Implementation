# Form Management Application

A full-stack application built with **Angular** (frontend) and **Node.js/Express** (backend) for managing form submissions.

## Features

- ✅ **Angular Form** with validation
- ✅ **Data Table** to display submitted records
- ✅ **Node.js Backend** with RESTful API
- ✅ **Add, View, Update, Delete** (CRUD) operations
- ✅ **Responsive Design** for mobile and desktop
- ✅ **Form Validation** with error messages
- ✅ **Real-time Data Sync** between form and table

## Project Structure

```
ec2-implementation/
├── backend/
│   ├── package.json
│   ├── server.js
│   └── node_modules/
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── components/
    │   │   │   ├── form/
    │   │   │   │   ├── form.component.ts
    │   │   │   │   ├── form.component.html
    │   │   │   │   └── form.component.css
    │   │   │   └── table/
    │   │   │       ├── table.component.ts
    │   │   │       ├── table.component.html
    │   │   │       └── table.component.css
    │   │   ├── services/
    │   │   │   └── form.service.ts
    │   │   ├── app.module.ts
    │   │   ├── app.component.ts
    │   │   ├── app.component.html
    │   │   └── app.component.css
    │   ├── main.ts
    │   ├── index.html
    │   ├── styles.css
    │   └── polyfills.ts
    ├── package.json
    ├── angular.json
    ├── tsconfig.json
    └── node_modules/
```

## Setup Instructions

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```
   or for development with auto-reload:
   ```bash
   npm run dev
   ```

The backend will run on `http://localhost:3000`

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Angular development server:
   ```bash
   npm start
   ```

The frontend will run on `http://localhost:4200`

## API Endpoints

### Base URL: `http://localhost:3000/api`

#### GET `/forms`
Fetch all submitted forms
- Response: `{ success: true, data: [...] }`

#### POST `/forms`
Submit a new form
- Body: `{ firstName, lastName, email, phone }`
- Response: `{ success: true, message, data }`

#### GET `/forms/:id`
Get a specific form by ID
- Response: `{ success: true, data: {...} }`

#### PUT `/forms/:id`
Update a form
- Body: `{ firstName, lastName, email, phone }`
- Response: `{ success: true, message, data }`

#### DELETE `/forms/:id`
Delete a form
- Response: `{ success: true, message, data }`

## Form Validation

- **First Name**: Required, minimum 2 characters
- **Last Name**: Required, minimum 2 characters
- **Email**: Required, valid email format
- **Phone**: Required, exactly 10 digits

## Technologies Used

### Frontend
- Angular 17
- TypeScript
- Reactive Forms
- HttpClientModule
- RxJS

### Backend
- Node.js
- Express.js
- CORS
- UUID for ID generation
- Body Parser

## Browser Compatibility

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Notes

- Backend uses in-memory storage. Data will be reset on server restart.
- CORS is enabled for communication between frontend and backend.
- The application includes sample data loaded on backend startup.

## License

MIT
