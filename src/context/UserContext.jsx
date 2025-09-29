// src/context/UserContext.js
import React, { createContext, useState, useEffect } from "react";

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Load profile if token exists on mount
  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (token) {
      fetchProfile(token);
    }
  }, []);

  const fetchProfile = async (token) => {
    try {
      const res = await fetch("https://localhost:7150/api/Auth/My-Profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const result = await res.json();
        if (result.success && result.data) {
          setUser(result.data);
          setIsLoggedIn(true);
        }
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
      // Optionally: clear token if profile fetch fails
      // localStorage.removeItem("authToken");
    }
  };

  const login = (token) => {
    localStorage.setItem("authToken", token);
    fetchProfile(token); // async, will update state when done
  };

  const logout = () => {
    localStorage.removeItem("authToken");
    setUser(null);
    setIsLoggedIn(false);
  };

  return (
    <UserContext.Provider value={{ user, isLoggedIn, login, logout }}>
      {children}
    </UserContext.Provider>
  );
};