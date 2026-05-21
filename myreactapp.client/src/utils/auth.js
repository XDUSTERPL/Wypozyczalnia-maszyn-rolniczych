// Funkcje pomocnicze do zarządzania autoryzacją

export const isAuthenticated = () => {
    const token = localStorage.getItem('token');
    const expires = localStorage.getItem('tokenExpires');
    
    if (!token || !expires) {
        return false;
    }
    
    // Sprawdź czy token nie wygasł
    const expirationDate = new Date(expires);
    return expirationDate > new Date();
};

export const getToken = () => {
    const token = localStorage.getItem('token');
    return token;
};

export const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('tokenExpires');
};

export const getAuthHeader = () => {
    const token = getToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
};
