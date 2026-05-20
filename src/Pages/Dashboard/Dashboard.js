import React, { useEffect, useState } from 'react';
import { getPLOCoverage } from '../../Services/ploService';
import CoverageChart from '../../Components/Charts/CoverageChart';
import { BookOpen, Award, BarChart2 } from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
  const [coverageData, setCoverageData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const data = await getPLOCoverage();
      setCoverageData(data);
      setLoading(false);
    };
    fetchData();
  }, []);

  return (
    <div className="page-container dashboard-page">
      <div className="dashboard-header mb-4">
        <h1>Dashboard Overview</h1>
        <p className="text-muted">Welcome back! Here is an overview of your program outcomes coverage.</p>
      </div>

      <div className="stats-grid mb-4">
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary-color)' }}>
            <BookOpen size={24} />
          </div>
          <div className="stat-info">
            <h3>Total Courses</h3>
            <span className="stat-value">24</span>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
            <Award size={24} />
          </div>
          <div className="stat-info">
            <h3>Avg. Coverage</h3>
            <span className="stat-value">75%</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', color: 'var(--warning)' }}>
            <BarChart2 size={24} />
          </div>
          <div className="stat-info">
            <h3>Pending Maps</h3>
            <span className="stat-value">3</span>
          </div>
        </div>
      </div>

      <div className="dashboard-content-grid">
        <div className="card chart-card">
          <h3 className="mb-4">Overall PLO Coverage</h3>
          {loading ? (
            <div className="flex justify-center items-center" style={{ height: 300 }}>Loading chart...</div>
          ) : (
            <CoverageChart data={coverageData} />
          )}
        </div>
        
        <div className="card recent-activity-card">
          <h3 className="mb-4">Recent Activity</h3>
          <div className="activity-list">
            <div className="activity-item">
              <div className="activity-dot"></div>
              <div className="activity-content">
                <p><strong>SWE-401</strong> mapped to PLOs successfully.</p>
                <span className="activity-time">2 hours ago</span>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-dot"></div>
              <div className="activity-content">
                <p><strong>DB-302</strong> syllabus uploaded.</p>
                <span className="activity-time">Yesterday</span>
              </div>
            </div>
            <div className="activity-item">
              <div className="activity-dot"></div>
              <div className="activity-content">
                <p>Admin updated PLO definitions.</p>
                <span className="activity-time">3 days ago</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
