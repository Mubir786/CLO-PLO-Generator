import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, User } from 'lucide-react';
import { useAuth } from '../../Context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/" className="navbar-logo">
          <BookOpen size={28} className="logo-icon" />
          <span>CLO & PLO Gen</span>
        </Link>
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
