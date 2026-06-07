import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:5000/api', // Points directly to your Node backend port
});

// Interceptor to inject the token into requests automatically
API.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export default API;