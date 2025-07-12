import React, { useState } from 'react';
import Content from "../components/Content";
import Box from "../components/Box";
import PopUp from "../components/PopUp";

function Config() {
    const [isOpen, setIsOpen] = useState(false);
    const [showCreateUser, setShowCreateUser] = useState(false);
    const [userForm, setUserForm] = useState({ nome: '', email: '', senha: '' });
    const [users, setUsers] = useState([]); // Simulação local

    const abrirPopup = () => setIsOpen(true);
    const fecharPopup = () => setIsOpen(false);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setUserForm({ ...userForm, [name]: value });
    };

    const handleCreateUser = (e) => {
        e.preventDefault();
        // Aqui você pode integrar com a API para criar usuário
        setUsers([...users, userForm]);
        setUserForm({ nome: '', email: '', senha: '' });
        setShowCreateUser(false);
    };

    return (
        <Content>
            <PopUp isOpen={isOpen} onClose={fecharPopup} />
            <div className="bg-gray-900 text-gray-300 flex flex-col p-8 min-h-screen">
                <h2 className="text-2xl mb-4">Administração</h2>
                <button
                    className="bg-blue-600 text-white px-4 py-2 rounded mb-4 w-fit"
                    onClick={() => setShowCreateUser(!showCreateUser)}
                >
                    {showCreateUser ? 'Fechar Cadastro de Usuário' : 'Criar Novo Usuário'}
                </button>

                {showCreateUser && (
                    <form onSubmit={handleCreateUser} className="bg-gray-800 p-4 rounded mb-6 flex flex-col gap-2 w-full max-w-md">
                        <input
                            type="text"
                            name="nome"
                            placeholder="Nome"
                            value={userForm.nome}
                            onChange={handleInputChange}
                            className="p-2 rounded bg-gray-700 text-white"
                            required
                        />
                        <input
                            type="email"
                            name="email"
                            placeholder="Email"
                            value={userForm.email}
                            onChange={handleInputChange}
                            className="p-2 rounded bg-gray-700 text-white"
                            required
                        />
                        <input
                            type="password"
                            name="senha"
                            placeholder="Senha"
                            value={userForm.senha}
                            onChange={handleInputChange}
                            className="p-2 rounded bg-gray-700 text-white"
                            required
                        />
                        <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded mt-2">Cadastrar</button>
                    </form>
                )}

                <div className="mb-6">
                    <h3 className="text-xl mb-2">Usuários cadastrados (simulação local):</h3>
                    <ul>
                        {users.map((user, idx) => (
                            <li key={idx} className="mb-1">{user.nome} - {user.email}</li>
                        ))}
                    </ul>
                </div>

                {/* Outras funções administrativas podem ser adicionadas aqui */}
                <div className="mt-8">
                    <h3 className="text-xl mb-2">Funções administrativas</h3>
                    <ul className="list-disc ml-6">
                        <li>Resetar senha de usuário</li>
                        <li>Remover usuário</li>
                        <li>Ver logs do sistema</li>
                        {/* Adicione mais conforme necessário */}
                    </ul>
                </div>
            </div>
        </Content>
    );
}

export default Config;