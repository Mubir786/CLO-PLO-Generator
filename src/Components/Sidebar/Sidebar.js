import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, UploadCloud, FileText, Settings, LogOut, X } from 'lucide-react';
import { useAuth } from '../../Context/AuthContext';
import './Sidebar.css';

const Sidebar = ({ isOpen, onClose }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleNavClick = () => {
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}

      <aside className={`sidebar${isOpen ? ' sidebar-open' : ''}`}>
        <div className="sidebar-mobile-header">
          <span className="sidebar-mobile-title">Menu</span>
          <button className="sidebar-close-btn" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-content">
          <ul className="sidebar-nav">
            <li>
              <NavLink to="/dashboard" className={({isActive}) => isActive ? "nav-item active" : "nav-item"} onClick={handleNavClick}>
                <LayoutDashboard size={20} />
                <span>Dashboard</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/upload" className={({isActive}) => isActive ? "nav-item active" : "nav-item"} onClick={handleNavClick}>
                <UploadCloud size={20} />
                <span>Generate Outcomes</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/results" className={({isActive}) => isActive ? "nav-item active" : "nav-item"} onClick={handleNavClick}>
                <FileText size={20} />
                <span>View Results</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/admin" className={({isActive}) => isActive ? "nav-item active" : "nav-item"} onClick={handleNavClick}>
                <Settings size={20} />
                <span>Admin Panel</span>
              </NavLink>
            </li>
          </ul>
        </div>
        
        <div className="sidebar-footer">
          <button className="nav-item logout-btn" onClick={handleLogout}>
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
