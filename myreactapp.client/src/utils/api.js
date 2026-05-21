import { getToken, logout } from './auth';

export const fetchWithAuth = async (url, options = {}) => {
    const token = getToken();
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers,
    };
    
    if (token) {
        const authHeader = `Bearer ${token}`;
        headers['Authorization'] = authHeader;
    }
    
    try {
        const response = await fetch(url, {
            ...options,
            headers,
        });
        
        if (response.status === 401) {
            if (token) {
                logout();
                window.location.href = '/login';
            }
            throw new Error('Unauthorized');
        }
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText || `HTTP ${response.status}`);
        }
        
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            const data = await response.json();
            return data;
        }
        
        return null;
        
    } catch (error) {
        throw error;
    }
};