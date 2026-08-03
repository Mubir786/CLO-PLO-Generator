import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './Context/AuthContext';
import './App.css';

// Layout Components
import Navbar from './Components/Navbar/Navbar';
import Sidebar from './Components/Sidebar/Sidebar';

// Pages
import Home from './Pages/Home/Home';
import Login from './Pages/Login/Login';
import Register from './Pages/Register/Register';
import Dashboard from './Pages/Dashboard/Dashboard';
import Upload from './Pages/Upload/Upload';
import Generate from './Pages/Generate/Generate';
import Results from './Pages/Results/Results';
import Admin from './Pages/Admin/Admin';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

// Layout wrapper for authenticated pages
const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleMenuToggle = () => setSidebarOpen(prev => !prev);
  const handleSidebarClose = () => setSidebarOpen(false);

  return (
    <ProtectedRoute>
      <div className="app-container">
        <Sidebar isOpen={sidebarOpen} onClose={handleSidebarClose} />
        <div className="main-content">
          <Navbar onMenuToggle={handleMenuToggle} />
          <Outlet />
        </div>
      </div>
    </ProtectedRoute>
  );
};

// Layout wrapper for public pages (no sidebar)
const PublicLayout = () => {
  return (
    <div className="main-content" style={{ minHeight: '100vh', backgroundColor: 'var(--bg-main)' }}>
      <Outlet />
    </div>
  );
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Private Routes (wrapped with Sidebar/Navbar layout) */}
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/generate" element={<Generate />} />
        <Route path="/results" element={<Results />} />
        <Route path="/admin" element={<Admin />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
