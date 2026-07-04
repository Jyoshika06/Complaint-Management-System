import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

const roleHome = {
  USER: '/dashboard',
  AGENT: '/agent',
  ADMIN: '/admin'
};

// Wrap protected pages. If `roles` is given, only those roles can access;
// otherwise any logged-in user can.
const PrivateRoute = ({ children, roles }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) return <Loader text="Checking session..." />;

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={roleHome[user.role] || '/'} replace />;
  }

  return children;
};

export default PrivateRoute;
