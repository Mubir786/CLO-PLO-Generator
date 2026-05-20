import React, { useEffect, useState } from 'react';
import { useAuth } from '../../Context/AuthContext';
import { Users } from 'lucide-react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const Admin = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch(`${API_URL}/users`);
        if (response.ok) {
          const data = await response.json();
          setUsers(data);
        }
      } catch (error) {
        console.error("Failed to fetch users", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  return (
    <div className="page-container">
      <div className="dashboard-header mb-4">
        <h1>Admin Settings</h1>
        <p className="text-muted">Manage system users and global configurations.</p>
      </div>

      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Users size={24} color="var(--primary-color)" />
          <h3>Registered Users</h3>
        </div>
        
        {loading ? (
          <p>Loading users...</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                  <th style={{ padding: '1rem 0.5rem' }}>ID</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Name</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Email</th>
                  <th style={{ padding: '1rem 0.5rem' }}>Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem 0.5rem' }}>{u.id}</td>
                    <td style={{ padding: '1rem 0.5rem', fontWeight: '500' }}>{u.name}</td>
                    <td style={{ padding: '1rem 0.5rem', color: 'var(--text-muted)' }}>{u.email}</td>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <span className={`plo-tag`} style={{ backgroundColor: u.role === 'admin' ? 'rgba(16, 185, 129, 0.1)' : '', color: u.role === 'admin' ? 'var(--success)' : '' }}>
                        {u.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;
