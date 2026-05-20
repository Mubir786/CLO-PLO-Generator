import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, UploadCloud, FileText, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../../Context/AuthContext';
import './Sidebar.css';

const Sidebar = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  return (
    <aside className="sidebar">
      <div className="sidebar-content">
        <ul className="sidebar-nav">
          <li>
            <NavLink to="/dashboard" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/upload" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
              <UploadCloud size={20} />
              <span>Generate Outcomes</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/results" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
              <FileText size={20} />
              <span>View Results</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/admin" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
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
  );
};

export default Sidebar;
