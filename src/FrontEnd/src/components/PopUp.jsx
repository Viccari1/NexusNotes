import React, { useState, useContext } from 'react';
import api from '../utils/api'
import { AuthContext } from '../context/AuthContext';


function Popup({ isOpen, onClose }) {
    const [senha, setSenha] = useState('');
    const id = useContext(AuthContext).decodedToken?.id;
    const username = useContext(AuthContext).decodedToken?.username;

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log(username, senha);
        try {
            const response = await api.post('/api/isSuperUser/', { 'username': username, 'password': senha });
            console.log(response);

            if (response.status === 200 && response.data.isSuperUser) {
                alert('Identidade confirmada com sucesso!');
                onClose(); // Fecha o popup após o envio
            } else {
                alert('Falha na confirmação da identidade. Tente novamente.');
            }
        } catch (error) {
            console.error('Erro ao enviar a requisição:', error);
            alert(error.response.data.message);
            return;

        }
    };

    return (
        <div className={`popup ${isOpen ? 'open' : ''}`}>
            <div className="popup-content bg-gray-900 text-gray-300 flex flex-col">
                <form onSubmit={handleSubmit} className="flex flex-col items-center">
                    <h1>Confirme sua identidade</h1>
                    <label>Senha:</label>
                    <input type="password"  
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    required />
                    <button>Enviar</button>
                </form>
            </div>
        </div>
    );
};

export default Popup;