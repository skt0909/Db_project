import { Navigate } from 'react-router-dom'       
import {jwtDecode} from 'jwt-decode'
import api from '../api';    
import { ACCESS_TOKEN_KEY } from '../constants';
import { useState, useEffect } from 'react';
import { REFRESH_TOKEN_KEY } from '../constants';

function ProtectedRoute({children}) {
    const [isAuthenticated, setIsAuthenticated] = useState(null);

    const refreshToken = async () => {
        const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
        try {
            const response = await api.post('/token/refresh/', { 
                refresh: refreshToken, 
            });

            if (response.status === 200) {
                localStorage.setItem(ACCESS_TOKEN_KEY, response.data.access);
                setIsAuthenticated(true);
            } else {
                setIsAuthenticated(false);
            }
        } catch (error) {
            console.log('Error refreshing token:', error);
            setIsAuthenticated(false);
        }
    };

    const auth = async () => {
        const token = localStorage.getItem(ACCESS_TOKEN_KEY);

        if (!token) {
            setIsAuthenticated(false);
            return;
        }
        const decodedToken = jwtDecode(token);
        const tokenExpiration = decodedToken.exp 
        const currentTime = Date.now() / 1000; // Convert to seconds

        if (tokenExpiration < currentTime) {
            await refreshToken();
        } else {
            setIsAuthenticated(true);
        }   
    };

     useEffect(() => {
            auth().catch(() => setIsAuthenticated(false));
        }, []);

    if (isAuthenticated === null) {
        return <div>Loading...</div>;
    }
    return isAuthenticated ? children : <Navigate to="/login" />;
}

export default ProtectedRoute;
