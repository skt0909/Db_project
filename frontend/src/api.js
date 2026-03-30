/*Intercepter for API calls, to add the access token to the headers of the request.*/
import axios from 'axios';
import { ACCESS_TOKEN_KEY } from './constants';


const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // Change this to your backend API URL
});

api.interceptors.request.use(
    (config) => {
        const accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
