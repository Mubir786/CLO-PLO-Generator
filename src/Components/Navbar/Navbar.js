import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, User, Menu } from 'lucide-react';
import { useAuth } from '../../Context/AuthContext';
import './Navbar.css';

const Navbar = ({ onMenuToggle }) => {
  const { user } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-left">
        {/* Hamburger button — visible only on mobile */}
        {onMenuToggle && (
          <button className="hamburger-btn" onClick={onMenuToggle} aria-label="Toggle menu">
            <Menu size={24} />
          </button>
        )}
        <div className="navbar-brand">
          <Link to="/" className="navbar-logo">
            <BookOpen size={28} className="logo-icon" />
            <span>CLO &amp; PLO Gen</span>
          </Link>
        </div>
      </div>
      
      <div className="navbar-menu">
        <div className="user-profile">
          <div className="avatar">
            <User size={20} />
          </div>
          <span className="username">{user?.name || 'User'}</span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
