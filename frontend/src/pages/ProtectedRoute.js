import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
  const { isAuthenticated, userRole } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // If the user is not authenticated, redirect them to the login page.
    // We save the original location they were trying to go to.
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If the route requires specific roles and the user's role is not in the allowed list
  if (allowedRoles && !allowedRoles.includes(userRole)) {
    // Redirect them to the home page (or an "unauthorized" page)
    return <Navigate to="/" replace />;
  }

  // If the user is authenticated and has the correct role, render the child component.
  // <Outlet /> is a placeholder for the child route's element.
  return <Outlet />;
};

export default ProtectedRoute;