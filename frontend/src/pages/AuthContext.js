import React, { createContext, useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [userRole, setUserRole] = useState(localStorage.getItem('userRole'));
  const [department, setDepartment] = useState(localStorage.getItem('department'));
  const navigate = useNavigate();

  const login = (newToken, newUserRole, department) => {
    localStorage.setItem('token', newToken);
    localStorage.setItem('userRole', newUserRole);
    localStorage.setItem('department', department);
    setToken(newToken);
    setUserRole(newUserRole);
    setDepartment(department);
  };

  const logout = () => {
    localStorage.clear();
    setToken(null);
    setUserRole(null);
    setDepartment(null);
    navigate('/');
  };

  // This effect ensures that if the token is cleared from another tab, the app reacts.
  useEffect(() => {
    const handleStorageChange = () => {
      setToken(localStorage.getItem('token'));
      setUserRole(localStorage.getItem('userRole'));
      setDepartment(localStorage.getItem('department'));
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const value = { token, userRole, department, isAuthenticated: !!token, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);