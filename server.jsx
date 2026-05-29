// // server.js
// const express = require('express');
// const cors = require('cors');
// const bodyParser = require('body-parser');
// const jwt = require('jsonwebtoken');

// const app = express();
// const PORT = 5000;
// const SECRET_KEY = 'dummy_secret_key';

// // Middleware
// app.use(cors());
// app.use(bodyParser.json());

// // Dummy users
// const users = [
//   { id: 1, email: 'admin@example.com', password: 'admin123', role: 'admin' },
//   { id: 2, email: 'user@example.com', password: 'user123', role: 'user' },
// ];

// // Login route
// app.post('/api/login', (req, res) => {
//   const { email, password } = req.body;
//   const user = users.find(u => u.email === email && u.password === password);

//   if (!user) {
//     return res.status(401).json({ message: 'Invalid email or password' });
//   }

//   // Generate token
//   const token = jwt.sign(
//     { id: user.id, email: user.email, role: user.role },
//     SECRET_KEY,
//     { expiresIn: '1h' }
//   );

//   res.json({ token, user: { email: user.email, role: user.role } });
// });

// // Protected route example
// app.get('/api/dashboard', (req, res) => {
//   const authHeader = req.headers.authorization;
//   if (!authHeader) return res.status(401).json({ message: 'Unauthorized' });

//   const token = authHeader.split(' ')[1];

//   try {
//     const decoded = jwt.verify(token, SECRET_KEY);
//     res.json({ message: `Hello ${decoded.email}, your role is ${decoded.role}` });
//   } catch (err) {
//     return res.status(401).json({ message: 'Invalid token' });
//   }
// });

// // Example GET, POST, DELETE dummy APIs
// let dummyData = [{ id: 1, name: 'Item 1' }];

// app.get('/api/items', (req, res) => res.json(dummyData));
// app.post('/api/items', (req, res) => {
//   const newItem = { id: dummyData.length + 1, ...req.body };
//   dummyData.push(newItem);
//   res.json(newItem);
// });
// app.delete('/api/items/:id', (req, res) => {
//   dummyData = dummyData.filter(item => item.id !== parseInt(req.params.id));
//   res.json({ message: 'Deleted' });
// });

// app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));




// server.js (dummy server)
const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Dummy users
const users = [
  { email: 'admin@example.com', password: 'Admin@123', role: 'admin' },
  { email: 'user@example.com', password: 'User@123', role: 'user' }
];

// Dummy login API
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  // Generate a fake token (for testing)
  const token = 'dummy-token-' + Math.random().toString(36).substring(2, 15);

  res.json({
    token,
    user: {
      email: user.email,
      role: user.role
    }
  });
});

app.listen(PORT, () => {
  console.log(`Dummy API running on http://localhost:${PORT}`);
});