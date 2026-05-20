import React from 'react';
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
  Legend,
  ResponsiveContainer,
} from 'recharts';

const Charts = ({ data }) => {
  const bloomData = [
    { level: 'Remember', count: 1 },
    { level: 'Understand', count: 1 },
    { level: 'Apply', count: 1 },
    { level: 'Analyze', count: 1 },
  ];

  const ploData = data?.plos || [];

  const COLORS = ['#4caf50', '#ffc107', '#f44336', '#2196f3', '#9c27b0'];

  return (
    <div className="charts-container">
      <div className="chart-wrapper">
        <h3>Bloom's Taxonomy Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={bloomData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="level" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#2196f3" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-wrapper">
        <h3>PLO Coverage</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={ploData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Bar dataKey="coverage" fill="#4caf50" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-wrapper">
        <h3>Coverage Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={ploData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, coverage }) => `${name}: ${coverage}%`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="coverage"
            >
              {ploData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Charts;
