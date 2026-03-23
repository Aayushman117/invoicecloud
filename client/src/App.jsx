import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import NavBar from './components/NavBar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import TaskForm from './pages/TaskForm';
import Receipts from './pages/Receipts';
import ReceiptDetail from './pages/ReceiptDetail';

function ProtectedLayout({ children }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return (
    <>
      <NavBar />
      {children}
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/dashboard" element={<ProtectedLayout><Dashboard /></ProtectedLayout>} />
      <Route path="/tasks"     element={<ProtectedLayout><Tasks /></ProtectedLayout>} />
      <Route path="/tasks/new" element={<ProtectedLayout><TaskForm /></ProtectedLayout>} />
      <Route path="/tasks/:id/edit" element={<ProtectedLayout><TaskForm /></ProtectedLayout>} />

      <Route path="/receipts"     element={<ProtectedLayout><Receipts /></ProtectedLayout>} />
      <Route path="/receipts/:id" element={<ProtectedLayout><ReceiptDetail /></ProtectedLayout>} />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
