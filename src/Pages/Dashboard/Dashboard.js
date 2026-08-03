import React, { useEffect, useState } from 'react';
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart,
  Area,
  Legend
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  BookOpen, 
  Layers, 
  Calendar, 
  CheckCircle, 
  Clock, 
  Activity, 
  Search, 
  ShieldAlert, 
  Server, 
  Database, 
  Cpu, 
  RefreshCw,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  HelpCircle
} from 'lucide-react';
import './Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filters
  const [timeFilter, setTimeFilter] = useState('7d'); // 'today', '7d', '30d', 'year', 'all'
  
  // Search & Pagination for Recent Activity
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`${API_URL}/dashboard_analytics`, {
        method: 'GET',
        headers: headers
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch dashboard stats');
      }
      
      const resData = await response.json();
      setData(resData);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Server error loading analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loader-ring">
          <div className="loader-ring-inner"></div>
        </div>
        <p className="mt-4 text-muted">Retrieving dashboard intelligence...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="dashboard-error-container">
        <ShieldAlert size={48} className="text-danger mb-3" />
        <h2>Failed to Load Dashboard</h2>
        <p className="text-muted mb-4">{error || 'Could not connect to the API server.'}</p>
        <button className="btn btn-primary" onClick={fetchAnalytics}>
          <RefreshCw size={18} /> Retry Connection
        </button>
      </div>
    );
  }

  // Domain Colors
  const DOMAIN_COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6'];
  // Success Doughnut Colors
  const SUCCESS_COLORS = {
    successful: '#10b981',
    failed: '#ef4444',
    cancelled: '#64748b'
  };

  // Convert raw activities list to filterable data
  const filteredActivities = data.recent_activity.filter(activity => {
    const term = searchTerm.toLowerCase();
    return (
      activity.user.toLowerCase().includes(term) ||
      activity.course.toLowerCase().includes(term) ||
      activity.domain.toLowerCase().includes(term) ||
      activity.status.toLowerCase().includes(term)
    );
  });

  // Pagination calculations
  const totalPages = Math.ceil(filteredActivities.length / itemsPerPage) || 1;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentActivities = filteredActivities.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  return (
    <div className="page-container dashboard-page">
      
      {/* Title & Filter Header */}
      <div className="dashboard-header-container">
        <div>
          <h1 className="dashboard-main-title">Admin Dashboard</h1>
          <p className="dashboard-subtitle">
            SaaS Analytics Platform showing overall system telemetry & syllabus generation logs
          </p>
        </div>
        
        {/* Date Filters */}
        <div className="filter-button-group">
          {[
            { label: 'Today', value: 'today' },
            { label: 'Last 7 Days', value: '7d' },
            { label: 'Last 30 Days', value: '30d' },
            { label: 'This Year', value: 'year' },
            { label: 'All Time', value: 'all' },
          ].map(f => (
            <button
              key={f.value}
              className={`filter-btn ${timeFilter === f.value ? 'active' : ''}`}
              onClick={() => setTimeFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
          
          <button className="refresh-btn" onClick={fetchAnalytics} title="Refresh data">
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="stats-metric-grid">
        
        {/* Card 1: Total Generations */}
        <div className="metric-card">
          <div className="card-top-row">
            <span className="card-title">Total Generations</span>
            <Activity size={20} className="text-indigo" />
          </div>
          <div className="card-val-row">
            <span className="metric-value">{data.stats.total_generations}</span>
            <span className="metric-badge success">+12% vs last week</span>
          </div>
        </div>

        {/* Card 2: Total Projects Analyzed */}
        <div className="metric-card">
          <div className="card-top-row">
            <span className="card-title">Projects Analyzed</span>
            <Sparkles size={20} className="text-sky" />
          </div>
          <div className="card-val-row">
            <span className="metric-value">{data.stats.total_projects_analyzed}</span>
            <span className="metric-badge info">Avg. 2.6 per gen</span>
          </div>
        </div>

        {/* Card 3: Active Users */}
        <div className="metric-card">
          <div className="card-top-row">
            <span className="card-title">Active Users</span>
            <Users size={20} className="text-emerald" />
          </div>
          <div className="card-val-row">
            <span className="metric-value">{data.stats.active_users}</span>
            <span className="metric-badge success">+3 registered today</span>
          </div>
        </div>

        {/* Card 4: Unique Courses */}
        <div className="metric-card">
          <div className="card-top-row">
            <span className="card-title">Courses Created</span>
            <BookOpen size={20} className="text-amber" />
          </div>
          <div className="card-val-row">
            <span className="metric-value">{data.stats.courses_generated}</span>
            <span className="metric-badge warning">Diverse Curriculum</span>
          </div>
        </div>

        {/* Card 5: Supported Domains */}
        <div className="metric-card">
          <div className="card-top-row">
            <span className="card-title">Supported Domains</span>
            <Layers size={20} className="text-violet" />
          </div>
          <div className="card-val-row">
            <span className="metric-value">{data.stats.supported_domains}</span>
            <span className="metric-badge label-badge">Configurable</span>
          </div>
        </div>

        {/* Card 6: Today's Generations */}
        <div className="metric-card">
          <div className="card-top-row">
            <span className="card-title">Generations Today</span>
            <Calendar size={20} className="text-pink" />
          </div>
          <div className="card-val-row">
            <span className="metric-value">{data.stats.generations_today}</span>
            <span className="metric-badge success">Live usage active</span>
          </div>
        </div>

        {/* Card 7: This Week */}
        <div className="metric-card">
          <div className="card-top-row">
            <span className="card-title">This Week</span>
            <Calendar size={20} className="text-teal" />
          </div>
          <div className="card-val-row">
            <span className="metric-value">{data.stats.generations_this_week}</span>
            <span className="metric-badge info">Weekly target 80%</span>
          </div>
        </div>

        {/* Card 8: This Month */}
        <div className="metric-card">
          <div className="card-top-row">
            <span className="card-title">This Month</span>
            <Calendar size={20} className="text-cyan" />
          </div>
          <div className="card-val-row">
            <span className="metric-value">{data.stats.generations_this_month}</span>
            <span className="metric-badge success">Active billing cycle</span>
          </div>
        </div>

      </div>

      {/* Main Charts Section */}
      <div className="analytics-charts-grid">
        
        {/* 1. AI Generations Over Time */}
        <div className="chart-card-box span-2">
          <div className="chart-header">
            <h3>AI Generations Over Time</h3>
            <span className="chart-tag">Daily generation telemetry</span>
          </div>
          <div className="chart-body-container">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.generations_over_time}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="date" stroke="var(--text-muted)" tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '8px' }} />
                <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Domain Distribution */}
        <div className="chart-card-box">
          <div className="chart-header">
            <h3>Domain Distribution</h3>
            <span className="chart-tag">Generations per specialization</span>
          </div>
          <div className="chart-body-container flex justify-center items-center">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={data.domain_distribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {data.domain_distribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={DOMAIN_COLORS[index % DOMAIN_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} generations`]} />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" iconSize={10} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Most Selected Courses */}
        <div className="chart-card-box span-2">
          <div className="chart-header">
            <h3>Most Selected Courses</h3>
            <span className="chart-tag">Generation frequency by course title</span>
          </div>
          <div className="chart-body-container">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={data.most_selected_courses}
                layout="vertical"
                margin={{ left: 40, right: 30, top: 10, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" horizontal={false} />
                <XAxis type="number" stroke="var(--text-muted)" tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" stroke="var(--text-main)" tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar dataKey="count" fill="var(--primary-color)" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Success Rates & Averages */}
        <div className="chart-card-box">
          <div className="chart-header">
            <h3>Generation Success Rate</h3>
            <span className="chart-tag">Completed vs Failed</span>
          </div>
          <div className="chart-body-container flex flex-column justify-center">
            
            <div className="success-doughnut-container flex items-center justify-center mb-4" style={{ height: 180 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Completed', value: data.success_rate.successful },
                      { name: 'Failed', value: data.success_rate.failed },
                      { name: 'Cancelled', value: data.success_rate.cancelled },
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    dataKey="value"
                  >
                    <Cell fill={SUCCESS_COLORS.successful} />
                    <Cell fill={SUCCESS_COLORS.failed} />
                    <Cell fill={SUCCESS_COLORS.cancelled} />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="success-legends-grid">
              <div className="legend-item-pill">
                <span className="dot" style={{ backgroundColor: SUCCESS_COLORS.successful }}></span>
                <span className="label">Successful: {data.success_rate.successful}</span>
              </div>
              <div className="legend-item-pill">
                <span className="dot" style={{ backgroundColor: SUCCESS_COLORS.failed }}></span>
                <span className="label">Failed: {data.success_rate.failed}</span>
              </div>
              <div className="legend-item-pill">
                <span className="dot" style={{ backgroundColor: SUCCESS_COLORS.cancelled }}></span>
                <span className="label">Cancelled: {data.success_rate.cancelled}</span>
              </div>
            </div>

          </div>
        </div>

        {/* 5. Project Analysis Trend */}
        <div className="chart-card-box span-2">
          <div className="chart-header">
            <h3>Project Analysis Trend</h3>
            <span className="chart-tag">Number of industry projects analyzed over time</span>
          </div>
          <div className="chart-body-container">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={data.projects_trend}>
                <defs>
                  <linearGradient id="colorProjects" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="date" stroke="var(--text-muted)" tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" tickLine={false} axisLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#0ea5e9" strokeWidth={3} fillOpacity={1} fill="url(#colorProjects)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 6. Average Processing Time stats */}
        <div className="chart-card-box">
          <div className="chart-header">
            <h3>Average Processing Time</h3>
            <span className="chart-tag">AI response latency analytics</span>
          </div>
          <div className="chart-body-container flex flex-column justify-center gap-4">
            
            <div className="latency-bullet-stat">
              <div className="bullet-top">
                <span className="bullet-title">Average AI Response</span>
                <Clock size={16} className="text-indigo" />
              </div>
              <span className="bullet-number text-indigo">{data.processing_time.average}s</span>
              <div className="progress-bar-bg">
                <div className="progress-fill bg-indigo" style={{ width: `${Math.min((data.processing_time.average / 10) * 100, 100)}%` }}></div>
              </div>
            </div>

            <div className="latency-bullet-stat">
              <div className="bullet-top">
                <span className="bullet-title">Fastest Generation</span>
                <CheckCircle size={16} className="text-emerald" />
              </div>
              <span className="bullet-number text-emerald">{data.processing_time.fastest}s</span>
              <div className="progress-bar-bg">
                <div className="progress-fill bg-emerald" style={{ width: `${Math.min((data.processing_time.fastest / 10) * 100, 100)}%` }}></div>
              </div>
            </div>

            <div className="latency-bullet-stat">
              <div className="bullet-top">
                <span className="bullet-title">Slowest Generation</span>
                <ShieldAlert size={16} className="text-danger" />
              </div>
              <span className="bullet-number text-danger">{data.processing_time.slowest}s</span>
              <div className="progress-bar-bg">
                <div className="progress-fill bg-danger" style={{ width: `${Math.min((data.processing_time.slowest / 10) * 100, 100)}%` }}></div>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Quick Insights Section */}
      <div className="quick-insights-container mb-4">
        <h3 className="section-block-title mb-3">Quick Insights & Metrics</h3>
        <div className="insights-grid">
          {[
            { title: 'Most Popular Course', value: data.quick_insights.most_popular_course, desc: 'Highest generation requests' },
            { title: 'Most Popular Domain', value: data.quick_insights.most_popular_domain, desc: 'Preferred academic specialization' },
            { title: 'Least Used Domain', value: data.quick_insights.least_used_domain, desc: 'Opportunities for curriculum growth' },
            { title: 'Peak Usage Time', value: data.quick_insights.peak_usage_time, desc: 'Hour range of highest traffic' },
            { title: 'Total Tokens Used', value: data.quick_insights.total_tokens_used.toLocaleString(), desc: 'Estimated prompt & response tokens' },
            { title: 'Average Projects Found', value: `${data.quick_insights.avg_projects_found} projects`, desc: 'Average projects mapped per course' },
            { title: 'Average Modules', value: `${data.quick_insights.avg_modules_generated} modules`, desc: 'Course syllabus outline length' },
            { title: 'Avg Outcomes (CLOs)', value: `${data.quick_insights.avg_clos_generated} outcomes`, desc: 'Learning outcomes generated' },
          ].map((ins, idx) => (
            <div className="insight-card-pill" key={idx}>
              <h4 className="insight-title-text">{ins.title}</h4>
              <span className="insight-val-text">{ins.value}</span>
              <p className="insight-desc-text">{ins.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* System Health Section */}
      <div className="system-health-block mb-4">
        <h3 className="section-block-title mb-3">System Health Status</h3>
        <div className="health-grid">
          
          <div className="health-card">
            <div className="health-icon-box">
              <Cpu size={20} />
            </div>
            <div className="health-info-box">
              <span className="health-label">AI Generation Service</span>
              <div className="health-status-row">
                <span className={`pulse-dot ${data.system_health.ai_service === 'Online' ? 'green' : 'red'}`}></span>
                <span className="status-text">{data.system_health.ai_service}</span>
              </div>
            </div>
          </div>

          <div className="health-card">
            <div className="health-icon-box">
              <Database size={20} />
            </div>
            <div className="health-info-box">
              <span className="health-label">Database Status</span>
              <div className="health-status-row">
                <span className={`pulse-dot ${data.system_health.database === 'Online' ? 'green' : 'red'}`}></span>
                <span className="status-text">{data.system_health.database}</span>
              </div>
            </div>
          </div>

          <div className="health-card">
            <div className="health-icon-box">
              <Server size={20} />
            </div>
            <div className="health-info-box">
              <span className="health-label">API Status</span>
              <div className="health-status-row">
                <span className={`pulse-dot ${data.system_health.api_status === 'Online' ? 'green' : 'red'}`}></span>
                <span className="status-text">{data.system_health.api_status}</span>
              </div>
            </div>
          </div>

          <div className="health-card">
            <div className="health-icon-box">
              <HelpCircle size={20} />
            </div>
            <div className="health-info-box">
              <span className="health-label">Backup & Uptime</span>
              <div className="health-status-row">
                <span className="status-text text-muted" style={{ fontSize: '0.85rem' }}>
                  Last Backup: {data.system_health.last_backup}
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Recent Activity Table with Search & Pagination */}
      <div className="recent-activity-table-card">
        <div className="table-header-row mb-4">
          <div>
            <h3>Recent Activity Logs</h3>
            <p className="text-muted" style={{ fontSize: '0.85rem', margin: 0 }}>Review real-time AI generations run by users</p>
          </div>
          
          {/* Search bar */}
          <div className="table-search-box">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search user, course, domain..." 
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1); // reset to page 1 on new search
              }}
            />
          </div>
        </div>

        <div className="table-wrapper">
          <table className="activity-data-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>User</th>
                <th>Course</th>
                <th>Domain</th>
                <th>Latency</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {currentActivities.length > 0 ? (
                currentActivities.map((act) => (
                  <tr key={act.id}>
                    <td className="time-col">{act.time}</td>
                    <td className="user-col"><strong>{act.user}</strong></td>
                    <td className="course-col">{act.course}</td>
                    <td className="domain-col">
                      <span className="domain-pill">{act.domain}</span>
                    </td>
                    <td className="latency-col">{act.processing_time}s</td>
                    <td className="status-col">
                      <span className={`status-badge-pill ${act.status.toLowerCase()}`}>
                        {act.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    No generations match your search term.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {filteredActivities.length > itemsPerPage && (
          <div className="table-pagination-row">
            <span className="pagination-info">
              Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredActivities.length)} of {filteredActivities.length} logs
            </span>
            
            <div className="pagination-buttons">
              <button 
                className="page-nav-btn" 
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <ChevronLeft size={16} />
              </button>
              
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i + 1}
                  className={`page-num-btn ${currentPage === i + 1 ? 'active' : ''}`}
                  onClick={() => handlePageChange(i + 1)}
                >
                  {i + 1}
                </button>
              ))}

              <button 
                className="page-nav-btn" 
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default Dashboard;
