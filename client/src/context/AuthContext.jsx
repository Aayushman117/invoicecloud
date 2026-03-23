import React, { createContext, useState } from 'react';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('ic_token'));
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ic_user'));
    } catch {
      return null;
    }
  });

  function login(newToken, userData) {
    localStorage.setItem('ic_token', newToken);
    localStorage.setItem('ic_user', JSON.stringify(userData));
    setToken(newToken);
    setUser(userData);
  }

  function logout() {
    localStorage.removeItem('ic_token');
    localStorage.removeItem('ic_user');
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
