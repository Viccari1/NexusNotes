import { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../utils/api';

export const AuthContext = createContext();

function readInitialToken() {
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) return null;
    try {
        return jwtDecode(accessToken);
    } catch {
        return null;
    }
}

export const AuthProvider = ({ children }) => {
    const [decodedToken] = useState(() => readInitialToken());
    const [tabs, setTabs] = useState([]);
    const [tabsLoading, setTabsLoading] = useState(() => Boolean(readInitialToken()));

    const getUserID = () => {
        try {
            return decodedToken.user_id;
        } catch {
            return null;
        }
    };

    useEffect(() => {
        let cancelled = false;

        if (!decodedToken) {
            setTabs([]);
            setTabsLoading(false);
            return;
        }

        const fetchTabs = async () => {
            setTabsLoading(true);
            try {
                const response = await api.get('/api/tabs/');
                if (!cancelled) {
                    setTabs(response.data.tabs || []);
                }
            } catch (error) {
                console.error('Erro ao tentar receber as paginas: ', error);
                if (!cancelled) {
                    setTabs([]);
                }
            } finally {
                if (!cancelled) {
                    setTabsLoading(false);
                }
            }
        };

        fetchTabs();
        return () => {
            cancelled = true;
        };
    }, [decodedToken]);

    return (
        <AuthContext.Provider value={{ decodedToken, getUserID, tabs, tabsLoading }}>
            {children}
        </AuthContext.Provider>
    );
};
