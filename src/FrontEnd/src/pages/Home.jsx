import React, { useState, useEffect, useContext } from 'react';
import Content from "../components/Content";
import { AuthContext } from '../context/AuthContext';
import { Notebook, Info } from 'lucide-react';

function Home() {   
    const { decodedToken } = useContext(AuthContext);
    const [verificado, setVerificado] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            setVerificado(true);
        } else {
            window.location = "/login";
        }
    }, []);

    return (
        <Content>
            {verificado && (
                <div
                    className="flex flex-1 w-full h-full min-h-0 items-center justify-center p-8 text-gray-100 bg-gradient-to-br from-gray-800 to-gray-700"
                    style={{ height: '100%', minHeight: '100%' }}
                >
                    <div className="w-full max-w-3xl flex flex-col items-center">
                        <h1 className="text-3xl font-bold mb-4 text-center text-gray-50">
                            Bem-vindo, <span className="text-blue-400">{decodedToken?.username || 'Usuário'}</span>
                        </h1>
                        <p className="text-base mb-8 text-center text-gray-300">
                            Todas as suas informações essenciais em um só lugar.
                        </p>
                        <div className="flex gap-8 flex-wrap justify-center w-full">
                            <div className="bg-gray-900 rounded-xl p-10 min-w-[260px] min-h-[180px] text-center shadow-lg transition-transform duration-300 hover:scale-105 hover:shadow-2xl cursor-pointer">
                                <Notebook size={40} color="#60a5fa" strokeWidth={2} className="mx-auto mb-4" />
                                <h2 className="text-xl font-semibold mb-2 text-gray-100">Minhas Notas</h2>
                                <p className="text-base text-gray-400">Suas anotações sempre acessíveis.</p>
                            </div>
                            <div className="bg-gray-900 rounded-xl p-10 min-w-[260px] min-h-[180px] text-center shadow-lg transition-transform duration-300 hover:scale-105 hover:shadow-2xl cursor-pointer">
                                <Info size={40} color="#60a5fa" strokeWidth={2} className="mx-auto mb-4" />
                                <h2 className="text-xl font-semibold mb-2 text-gray-100">Informações</h2>
                                <p className="text-base text-gray-400">Centralize o que importa.</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </Content>
    );
}

export default Home;
