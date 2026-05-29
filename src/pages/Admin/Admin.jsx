import React from 'react';
import { useAuth } from '../../context/AuthContext';

export default function Admin() {
  const { user, logout } = useAuth();
  return (
    <div>
      <h1>Admin Page</h1>
      <p>Welcome {user.email} ({user.role})</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}