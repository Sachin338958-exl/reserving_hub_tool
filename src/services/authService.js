// src/services/authService.js
export const authService = {
  login: (email, password) =>
    new Promise((resolve, reject) => {
      // Dummy users
      const users = [
        { email: 'admin@example.com', password: 'admin123', role: 'admin' },
        { email: 'user@example.com', password: 'user123', role: 'user' },
      ];

      const user = users.find(u => u.email === email && u.password === password);

      if (user) {
        const token = Math.random().toString(36).substr(2); // dummy token
        resolve({ user, token });
      } else reject('Invalid credentials');
    }),
};