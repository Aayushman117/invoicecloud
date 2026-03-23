import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function NavBar() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  function navClass(path) {
    return pathname === path || pathname.startsWith(path + '/')
      ? 'nav-link active'
      : 'nav-link';
  }

  return (
    <nav className="nav-bar">
      <Link to="/dashboard" className="nav-brand">Invoice Cloud</Link>
      <div className="nav-links">
        <Link to="/dashboard" className={navClass('/dashboard')}>Dashboard</Link>
        <Link to="/tasks"     className={navClass('/tasks')}>Tasks</Link>
        <Link to="/receipts"  className={navClass('/receipts')}>Receipts</Link>
      </div>
      <button className="btn-secondary" onClick={handleLogout}>Log out</button>
    </nav>
  );
}
