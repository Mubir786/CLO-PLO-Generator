const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

export const login = async (email, password) => {
  try {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Login failed');
    }
    
    const data = await response.json();
    // Store token in localStorage for authenticated requests
    localStorage.setItem('token', data.access_token);
    localStorage.setItem('user', JSON.stringify({
      id: data.id,
      name: data.name,
      email: data.email,
      role: data.role
    }));
    return data;
  } catch (err) {
    if (err instanceof TypeError && err.message === 'Failed to fetch') {
      throw new Error('Cannot connect to server. Make sure the backend is running on http://localhost:8000');
    }
    throw err;
  }
};

export const register = async (name, email, password) => {
  try {
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Registration failed');
    }
    
    const data = await response.json();
    // Store token in localStorage for authenticated requests
    localStorage.setItem('token', data.access_token);
    localStorage.setItem('user', JSON.stringify({
      id: data.id,
      name: data.name,
      email: data.email,
      role: data.role
    }));
    return data;
  } catch (err) {
    if (err instanceof TypeError && err.message === 'Failed to fetch') {
      throw new Error('Cannot connect to server. Make sure the backend is running on http://localhost:8000');
    }
    throw err;
  }
};

export const logout = async () => {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
  return true;
};

export const getCurrentUser = async () => {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
};
