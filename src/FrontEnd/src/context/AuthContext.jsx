import { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../utils/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [decodedToken, setDecodedToken] = useState(null);
    const [tabs, setTabs] = useState([]);

    const getUserID = () => {
        try {
            return decodedToken.user_id;
        } catch (error) {
            return null;
        }
    }

    const getTabs = async () => {
        try {
            const response = await api.get('/api/tabs/');
            setTabs(response.data.tabs);
        } catch (error) {
            console.error('Erro ao tentar receber as paginas: ', error);
            return [];
        }
    };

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

    useEffect(() => {
        if (decodedToken) {
            const fetchTabs = async () => {
                await getTabs();
            };
            fetchTabs();
        } else {
            setTabs([]);
        }
    }, [decodedToken]);

    return (
        <AuthContext.Provider value={{ decodedToken, getUserID, tabs }}>
            {children}
        </AuthContext.Provider>
    );
};