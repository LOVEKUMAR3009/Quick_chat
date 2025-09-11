// src/utils/axiosInstance.js
import axios from 'axios';

// Create an Axios instance
const axiosInstance = axios.create({
   baseURL: import.meta.env.VITE_BACKEND_URL, 
   headers:{
    'Content-Type': 'application/json',
   }
});

// Automatically attach token from localStorage to every request
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['token'] = token; // use the exact header name your backend expects
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default axiosInstance;
