export const accessTokenExpired = (error) => {
    if (error.response && error.response.status === 401) {
        try {
            const refreshToken = localStorage.getItem('refreshToken');
            if (!refreshToken) {
                throw new Error('Refresh token not found');
            }
            // Attempt to refresh the access token
            return api.post('/api/refresh', { refresh: refreshToken })
                .then(response => {
                    localStorage.setItem('accessToken', response.data.access);
                    return true; // Token refreshed successfully
                }
            );
        }
        catch (refreshError) {
            // alert('Sessão expirada. Por favor, faça login novamente.');
            // localStorage.removeItem('accessToken');
            // localStorage.removeItem('refreshToken');
            // window.location.href = '/login'; // Redirect to login page
            // return false; // Failed to refresh token
        }
        
    } else {
        console.error('Erro:', error);
        return true; // Not a 401 error, so we assume the error is not related to token expiration
    }
};

