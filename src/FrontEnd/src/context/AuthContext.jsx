import { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [decodedToken, setDecodedToken] = useState(null);

    const getUserID = () => {
        try {
            return decodedToken.user_id;
        } catch (error) {
            return null;
        }
    }

    useEffect(() => {
        const accessToken = localStorage.getItem('accessToken');
        if (accessToken) {
            try {
                const decoded = jwtDecode(accessToken);
                setDecodedToken(decoded);
            } catch (error) {
                console.error('Invalid token:', error);
                setDecodedToken(null);
            }
        }
    }, []);

    return (
        <AuthContext.Provider value={{ decodedToken, getUserID }}>
            {children}
        </AuthContext.Provider>
    );
};