import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  withCredentials: true,
});

// Automatically attach JWT token to every outgoing request
API.interceptors.request.use(
  (config) => {
    const storedUser = localStorage.getItem('user');
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;

    const token =
      localStorage.getItem('token') ||
      localStorage.getItem('studentToken') ||
      localStorage.getItem('adminToken') ||
      parsedUser?.token;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default API;