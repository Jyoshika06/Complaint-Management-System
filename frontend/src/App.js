import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

import { AuthProvider } from './context/AuthContext';
import { ComplaintProvider } from './context/ComplaintContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Profile from './pages/Profile';
import ComplaintDetail from './pages/ComplaintDetail';
import NotFound from './pages/NotFound';

import UserDashboard from './pages/user/UserDashboard';
import AgentDashboard from './pages/agent/AgentDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminComplaints from './pages/admin/AdminComplaints';
import AdminUsers from './pages/admin/AdminUsers';

function App() {
  return (
    <AuthProvider>
      <ComplaintProvider>
        <BrowserRouter>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <Profile />
                </PrivateRoute>
              }
            />

            <Route
              path="/complaints/:id"
              element={
                <PrivateRoute>
                  <ComplaintDetail />
                </PrivateRoute>
              }
            />

            {/* User routes */}
            <Route
              path="/dashboard"
              element={
                <PrivateRoute roles={['USER']}>
                  <UserDashboard />
                </PrivateRoute>
              }
            />

            {/* Agent routes */}
            <Route
              path="/agent"
              element={
                <PrivateRoute roles={['AGENT']}>
                  <AgentDashboard />
                </PrivateRoute>
              }
            />

            {/* Admin routes */}
            <Route
              path="/admin"
              element={
                <PrivateRoute roles={['ADMIN']}>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/complaints"
              element={
                <PrivateRoute roles={['ADMIN']}>
                  <AdminComplaints />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <PrivateRoute roles={['ADMIN']}>
                  <AdminUsers />
                </PrivateRoute>
              }
            />

            <Route path="*" element={<NotFound />} />
          </Routes>
          <ToastContainer position="top-right" autoClose={3000} />
        </BrowserRouter>
      </ComplaintProvider>
    </AuthProvider>
  );
}

export default App;
