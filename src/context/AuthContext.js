import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  // useEffect(() => {
  //   if (token) {
  //     const userData = JSON.parse(localStorage.getItem("user"));
  //     setUser(userData);
  //   }
  // }, [token]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false); // finished restoring user
  }, []);

  if (loading) {
    return <div>Loading...</div>; // or spinner
  }

  // -------------------------------------------------------------
  // Dummy login function
  // -------------------------------------------------------------
  const login = async (email, password) => {
    try {
      // Temporary dummy authentication
      const dummyAdmin = {
        email: "admin@example.com",
        role: "admin",
        name: "Admin User",
      };

      const dummyUser = {
        email: "user@example.com",
        role: "user",
        name: "Normal User",
      };

      let authenticatedUser = null;

      if (email === dummyAdmin.email && password === "Admin@123") {
        authenticatedUser = dummyAdmin;
      } else if (email === dummyUser.email && password === "User@123") {
        authenticatedUser = dummyUser;
      }

      if (authenticatedUser) {
        // Generate dummy token (just a random string)
        const dummyToken = Math.random().toString(36).substring(2);

        // Save token and user to localStorage
        localStorage.setItem("token", dummyToken);
        localStorage.setItem("user", JSON.stringify(authenticatedUser));

        setToken(dummyToken);
        setUser(authenticatedUser);

        // Redirect based on role
        if (authenticatedUser.role === "admin") navigate("/admin");
        else navigate("/summary");
      } else {
        alert("Invalid email or password");
      }
    } catch (err) {
      console.error(err);
      alert("Login failed");
    }
  };

  //   // -------------------------------------------------------------
  //   // Commented code for real backend login using fetch
  //   // -------------------------------------------------------------  
  //   const login = async (email, password) => {
  //     try {
  //       const res = await fetch('http://localhost:5000/api/login', {
  //         method: 'POST',
  //         headers: { 'Content-Type': 'application/json' },
  //         body: JSON.stringify({ email, password }),
  //       });
  //       const data = await res.json();

  //       if (res.ok) {
  //         localStorage.setItem('token', data.token);
  //         localStorage.setItem('user', JSON.stringify(data.user));
  //         setToken(data.token);
  //         setUser(data.user);

  //         // Redirect based on role
  //         if (data.user.role === 'admin') navigate('/admin');
  //         else navigate('/summary');
  //       } else {
  //         alert(data.message);
  //       }
  //     } catch (err) {
  //       console.error(err);
  //       alert('Server error');
  //     }
  //   };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
    navigate("/login");
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
