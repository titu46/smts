import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If unauthorized, return rejected promise with server message
    return Promise.reject(error);
  }
);

export default api;
