import React, { useState } from 'react';
import Content from "../components/Content";
import PopUp from "../components/PopUp";

// Simulação de grupos disponíveis
const gruposDisponiveis = [
    "Administrador",
    "Anotacoes",
    "Catalogo",
    "Diario",
    "Protocolos",
    "Tarefas"
];

function Config() {
    const [isOpen, setIsOpen] = useState(false);
    const [showCreateUser, setShowCreateUser] = useState(false);
    const [userForm, setUserForm] = useState({ nome: '', email: '', senha: '', grupos: [] });
    const [users, setUsers] = useState([]);
    const [logs, setLogs] = useState([]);

    const abrirPopup = () => setIsOpen(true);
    const fecharPopup = () => setIsOpen(false);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setUserForm({ ...userForm, [name]: value });
    };

    // Seleção de grupos
    const handleGroupChange = (e) => {
        const { value, checked } = e.target;
        if (checked) {
            setUserForm({ ...userForm, grupos: [...userForm.grupos, value] });
        } else {
            setUserForm({ ...userForm, grupos: userForm.grupos.filter(g => g !== value) });
        }
    };

    const handleCreateUser = (e) => {
        e.preventDefault();
        setUsers([...users, userForm]);
        setLogs([...logs, `Usuário criado: ${userForm.nome} (Grupos: ${userForm.grupos.join(', ')})`]);
        setUserForm({ nome: '', email: '', senha: '', grupos: [] });
        setShowCreateUser(false);
    };

    const handleRemoveUser = (idx) => {
        const removedUser = users[idx];
        setUsers(users.filter((_, i) => i !== idx));
        setLogs([...logs, `Usuário removido: ${removedUser.nome}`]);
    };

    const handleResetPassword = (idx) => {
        const updatedUsers = users.map((user, i) =>
            i === idx ? { ...user, senha: 'novaSenha123' } : user
        );
        setUsers(updatedUsers);
        setLogs([...logs, `Senha resetada para usuário: ${users[idx].nome}`]);
    };

    return (
        <Content className="h-">
            <PopUp isOpen={isOpen} onClose={fecharPopup} />
            <div className="bg-gray-800 text-gray-300 w-full h-full p-8">
                <h2 className="text-2xl mb-4">Administração</h2>
                <button
                    className="bg-blue-600 text-white px-4 py-2 rounded mb-4 w-fit"
                    onClick={() => setShowCreateUser(!showCreateUser)}
                >
                    {showCreateUser ? 'Fechar Cadastro de Usuário' : 'Criar Novo Usuário'}
                </button>

                {showCreateUser && (
                    <form onSubmit={handleCreateUser} className="bg-gray-700 p-4 rounded mb-6 flex flex-col gap-2 w-full max-w-md border-2 border-gray-600">
                        <input
                            type="text"
                            name="nome"
                            placeholder="Nome"
                            value={userForm.nome}
                            onChange={handleInputChange}
                            className="p-2 rounded bg-gray-800 text-white"
                            required
                        />
                        <input
                            type="email"
                            name="email"
                            placeholder="Email"
                            value={userForm.email}
                            onChange={handleInputChange}
                            className="p-2 rounded bg-gray-800 text-white"
                            required
                        />
                        <input
                            type="password"
                            name="senha"
                            placeholder="Senha"
                            value={userForm.senha}
                            onChange={handleInputChange}
                            className="p-2 rounded bg-gray-800 text-white"
                            required
                        />
                        <hr className="text-gray-500" />
                        <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded mt-2">Cadastrar</button>
                    </form>
                )}

                <div className="mb-6">
                    <h3 className="text-xl mb-2">Usuários cadastrados (simulação local):</h3>
                    <ul>
                        {users.map((user, idx) => (
                            <li key={idx} className="mb-1 flex items-center gap-2">
                                {user.nome} - {user.email}
                                <button
                                    className="bg-yellow-600 text-white px-2 py-1 rounded text-xs"
                                    onClick={() => handleResetPassword(idx)}
                                >Resetar Senha</button>
                                <button
                                    className="bg-red-600 text-white px-2 py-1 rounded text-xs"
                                    onClick={() => handleRemoveUser(idx)}
                                >Remover</button>
                            </li>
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

                {/* Logs do sistema (simulação) */}
                <div className="mt-8">
                    <h3 className="text-xl mb-2">Logs do sistema (simulação)</h3>
                    <ul className="list-decimal ml-6">
                        {logs.map((log, idx) => (
                            <li key={idx} className="mb-1">{log}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </Content>
    );
}

export default Config;