const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// In-memory database
let formData = [
  {
    id: uuidv4(),
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    phone: '1234567890',
    createdAt: new Date()
  },
  {
    id: uuidv4(),
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane@example.com',
    phone: '0987654321',
    createdAt: new Date()
  }
];

// GET all form data
app.get('/api/forms', (req, res) => {
  res.json({
    success: true,
    data: formData
  });
});

// POST new form data
app.post('/api/forms', (req, res) => {
  const { firstName, lastName, email, phone } = req.body;

  // Validation
  if (!firstName || !lastName || !email || !phone) {
    return res.status(400).json({
      success: false,
      message: 'All fields are required'
    });
  }

  const newRecord = {
    id: uuidv4(),
    firstName,
    lastName,
    email,
    phone,
    createdAt: new Date()
  };

  formData.push(newRecord);

  res.status(201).json({
    success: true,
    message: 'Form submitted successfully',
    data: newRecord
  });
});

// GET single form data by ID
app.get('/api/forms/:id', (req, res) => {
  const record = formData.find(item => item.id === req.params.id);

  if (!record) {
    return res.status(404).json({
      success: false,
      message: 'Record not found'
    });
  }

  res.json({
    success: true,
    data: record
  });
});

// DELETE form data by ID
app.delete('/api/forms/:id', (req, res) => {
  const index = formData.findIndex(item => item.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: 'Record not found'
    });
  }

  const deletedRecord = formData.splice(index, 1);

  res.json({
    success: true,
    message: 'Record deleted successfully',
    data: deletedRecord[0]
  });
});

// UPDATE form data by ID
app.put('/api/forms/:id', (req, res) => {
  const { firstName, lastName, email, phone } = req.body;
  const record = formData.find(item => item.id === req.params.id);

  if (!record) {
    return res.status(404).json({
      success: false,
      message: 'Record not found'
    });
  }

  // Validation
  if (!firstName || !lastName || !email || !phone) {
    return res.status(400).json({
      success: false,
      message: 'All fields are required'
    });
  }

  record.firstName = firstName;
  record.lastName = lastName;
  record.email = email;
  record.phone = phone;

  res.json({
    success: true,
    message: 'Record updated successfully',
    data: record
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Server error',
    error: err.message
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
