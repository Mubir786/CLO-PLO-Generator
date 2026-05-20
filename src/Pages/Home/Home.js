import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Zap, Layers } from 'lucide-react';
import './Home.css';

const Home = () => {
  return (
    <div className="home-container">
      {/* Navbar for Home */}
      <nav className="home-navbar">
        <div className="navbar-logo">
          <BookOpen size={28} className="logo-icon" />
          <span>CLO & PLO Gen</span>
        </div>
        <div className="home-nav-links">
          <Link to="/login" className="btn btn-outline">Sign In</Link>
          <Link to="/register" className="btn btn-primary">Get Started</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="hero-section">
        <div className="hero-content">
          <h1>Automate Learning Outcomes</h1>
          <p>
            Instantly extract and map Course Learning Outcomes (CLOs) to Program Learning Outcomes (PLOs) using our intelligent document processing engine.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary btn-lg">Start Generating Now</Link>
          </div>
        </div>
        <div className="hero-visual">
          <div className="visual-card visual-card-1">
            <Zap size={32} color="var(--primary-color)" />
            <h4>AI Processing</h4>
            <p>Extracting CLOs from syllabus...</p>
          </div>
          <div className="visual-card visual-card-2">
            <Layers size={32} color="var(--success)" />
            <h4>Mapping Complete</h4>
            <p>100% Coverage Achieved</p>
          </div>
        </div>
      </header>
    </div>
  );
};

export default Home;
