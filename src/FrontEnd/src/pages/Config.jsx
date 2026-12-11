import React, { useContext, useEffect, useState } from 'react';
import Content from '../components/Content';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

const GRUPOS_DISPONIVEIS = [
    'Administrador',
    'Anotacoes',
    'Catalogo',
    'Diario',
    'Kanban',
    'Protocolos',
    'Tarefas',
];

function Config() {
    const { getUserID } = useContext(AuthContext);
    const currentUserId = getUserID();

    const [showCreateUser, setShowCreateUser] = useState(false);
    const [userForm, setUserForm] = useState({
        username: '',
        email: '',
        password: '',
        groups: ['Anotacoes', 'Tarefas', 'Protocolos', 'Catalogo', 'Diario', 'Kanban'],
    });
    const [editingUser, setEditingUser] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [feedback, setFeedback] = useState('');

    const fetchUsers = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await api.get('/api/admin/users/');
            setUsers(response.data.users || []);
        } catch (err) {
            const detail = err.response?.data?.detail || 'Erro ao carregar usuários.';
            setError(detail);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setUserForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleGroupChange = (e) => {
        const { value, checked } = e.target;
        setUserForm((prev) => ({
            ...prev,
            groups: checked
                ? [...prev.groups, value]
                : prev.groups.filter((g) => g !== value),
        }));
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setError('');
        setFeedback('');
        try {
            const response = await api.post('/api/admin/users/create/', userForm);
            setUsers((prev) => [...prev, response.data.user]);
            setFeedback(`Usuário "${response.data.user.username}" criado com sucesso!`);
            setUserForm({
                username: '',
                email: '',
                password: '',
                groups: ['Anotacoes', 'Tarefas', 'Protocolos', 'Catalogo', 'Diario', 'Kanban'],
            });
            setShowCreateUser(false);
        } catch (err) {
            setError(err.response?.data?.detail || 'Erro ao criar usuário.');
        }
    };

    const startEditingUser = (user) => {
        setError('');
        setFeedback('');
        setShowCreateUser(false);
        setEditingUser({
            id: user.id,
            username: user.username,
            email: user.email || '',
            is_superuser: Boolean(user.is_superuser),
            groups: Array.isArray(user.groups) ? [...user.groups] : [],
        });
    };

    const handleEditGroupChange = (e) => {
        const { value, checked } = e.target;
        setEditingUser((prev) => ({
            ...prev,
            groups: checked
                ? [...prev.groups, value]
                : prev.groups.filter((g) => g !== value),
        }));
    };

    const handleUpdateUser = async (e) => {
        e.preventDefault();
        if (!editingUser) return;
        setError('');
        setFeedback('');
        try {
            const response = await api.put(`/api/admin/users/${editingUser.id}/`, {
                email: editingUser.email,
                groups: editingUser.groups,
                is_superuser: editingUser.is_superuser,
            });
            const updated = response.data.user;
            setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
            setFeedback(`Usuário "${updated.username}" atualizado com sucesso!`);
            setEditingUser(null);
        } catch (err) {
            setError(err.response?.data?.detail || 'Erro ao atualizar usuário.');
        }
    };

    const handleResetPassword = async (user) => {
        setError('');
        setFeedback('');
        try {
            const response = await api.post(`/api/admin/users/${user.id}/reset-password/`, {});
            setUsers((prev) =>
                prev.map((u) => (u.id === user.id ? { ...u, must_change_password: true } : u)),
            );
            setFeedback(
                `Senha de "${user.username}" redefinida. Senha temporária: ${response.data.temporary_password} (o usuário deverá criar uma nova senha no próximo login).`,
            );
        } catch (err) {
            setError(err.response?.data?.detail || 'Erro ao redefinir senha.');
        }
    };

    const handleRemoveUser = async (user) => {
        if (!window.confirm(`Tem certeza que deseja remover o usuário "${user.username}"?`)) return;
        setError('');
        setFeedback('');
        try {
            await api.delete(`/api/admin/users/${user.id}/`);
            setUsers((prev) => prev.filter((u) => u.id !== user.id));
            if (editingUser?.id === user.id) setEditingUser(null);
            setFeedback(`Usuário "${user.username}" removido com sucesso!`);
        } catch (err) {
            setError(err.response?.data?.detail || 'Erro ao remover usuário.');
        }
    };

    return (
        <Content>
            <div className="bg-gray-800 text-gray-300 w-full h-full p-8 rounded-lg">
                <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-white">Configurações &amp; Administração</h2>
                        <p className="text-sm text-gray-400">
                            Gerenciamento de usuários, e-mails, grupos de acesso e senhas.
                        </p>
                    </div>
                    <button
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold transition cursor-pointer"
                        onClick={() => {
                            setEditingUser(null);
                            setShowCreateUser((prev) => !prev);
                        }}
                    >
                        {showCreateUser ? 'Fechar Cadastro' : 'Criar Novo Usuário'}
                    </button>
                </div>

                {error && (
                    <div className="bg-red-900/50 border border-red-500/40 text-red-200 px-4 py-3 rounded mb-4 text-sm">
                        {error}
                    </div>
                )}

                {feedback && (
                    <div className="bg-emerald-900/40 border border-emerald-500/40 text-emerald-200 px-4 py-3 rounded mb-4 text-sm">
                        {feedback}
                    </div>
                )}

                {showCreateUser && (
                    <form
                        onSubmit={handleCreateUser}
                        className="bg-gray-700 p-5 rounded-lg mb-6 flex flex-col gap-3 w-full max-w-lg border border-gray-600"
                    >
                        <h3 className="text-lg font-semibold text-white">Novo Usuário</h3>
                        <input
                            type="text"
                            name="username"
                            placeholder="Nome de usuário"
                            value={userForm.username}
                            onChange={handleInputChange}
                            className="p-2.5 rounded bg-gray-800 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                        <input
                            type="email"
                            name="email"
                            placeholder="Email (opcional)"
                            value={userForm.email}
                            onChange={handleInputChange}
                            className="p-2.5 rounded bg-gray-800 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <input
                            type="password"
                            name="password"
                            placeholder="Senha (mínimo 8 caracteres)"
                            value={userForm.password}
                            onChange={handleInputChange}
                            minLength={8}
                            className="p-2.5 rounded bg-gray-800 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                        <div>
                            <p className="text-xs uppercase tracking-wider text-gray-400 mb-2">
                                Grupos de acesso
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">
                                {GRUPOS_DISPONIVEIS.map((grupo) => (
                                    <label key={grupo} className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            value={grupo}
                                            checked={userForm.groups.includes(grupo)}
                                            onChange={handleGroupChange}
                                        />
                                        <span>{grupo}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                        <button
                            type="submit"
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded font-semibold mt-2 transition cursor-pointer"
                        >
                            Cadastrar Usuário
                        </button>
                    </form>
                )}

                {editingUser && (
                    <form
                        onSubmit={handleUpdateUser}
                        className="bg-gray-700 p-5 rounded-lg mb-6 flex flex-col gap-3 w-full max-w-lg border border-blue-500/40"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-white">
                                Editar Usuário: {editingUser.username}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setEditingUser(null)}
                                className="text-xs text-gray-300 hover:text-white cursor-pointer"
                            >
                                Fechar
                            </button>
                        </div>

                        <div>
                            <label className="block text-xs uppercase tracking-wider text-gray-400 mb-1">
                                Email
                            </label>
                            <input
                                type="email"
                                value={editingUser.email}
                                onChange={(e) =>
                                    setEditingUser((prev) => ({ ...prev, email: e.target.value }))
                                }
                                placeholder="email@exemplo.com"
                                className="w-full p-2.5 rounded bg-gray-800 text-white border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <input
                                type="checkbox"
                                checked={editingUser.is_superuser}
                                disabled={editingUser.id === currentUserId}
                                onChange={(e) =>
                                    setEditingUser((prev) => ({
                                        ...prev,
                                        is_superuser: e.target.checked,
                                    }))
                                }
                            />
                            <span>Administrador (Superuser)</span>
                        </label>

                        <div>
                            <p className="text-xs uppercase tracking-wider text-gray-400 mb-2">
                                Grupos de acesso
                            </p>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">
                                {GRUPOS_DISPONIVEIS.map((grupo) => (
                                    <label key={grupo} className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            value={grupo}
                                            checked={editingUser.groups.includes(grupo)}
                                            onChange={handleEditGroupChange}
                                        />
                                        <span>{grupo}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-2 mt-2">
                            <button
                                type="submit"
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold transition cursor-pointer"
                            >
                                Salvar Alterações
                            </button>
                            <button
                                type="button"
                                onClick={() => setEditingUser(null)}
                                className="bg-gray-600 hover:bg-gray-500 text-white px-4 py-2 rounded font-semibold transition cursor-pointer"
                            >
                                Cancelar
                            </button>
                        </div>
                    </form>
                )}

                <div>
                    <h3 className="text-lg font-semibold text-white mb-3">Usuários cadastrados</h3>
                    {loading ? (
                        <p className="text-gray-400 text-sm">Carregando usuários...</p>
                    ) : users.length === 0 ? (
                        <p className="text-gray-400 text-sm">Nenhum usuário encontrado.</p>
                    ) : (
                        <div className="space-y-2">
                            {users.map((user) => (
                                <div
                                    key={user.id}
                                    className="bg-gray-700/70 border border-gray-600/60 rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                                >
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="font-semibold text-white">{user.username}</span>
                                            {user.is_superuser && (
                                                <span className="text-xs px-2 py-0.5 rounded bg-blue-600/30 text-blue-300 border border-blue-500/30">
                                                    Admin
                                                </span>
                                            )}
                                            {user.must_change_password && (
                                                <span className="text-xs px-2 py-0.5 rounded bg-yellow-600/30 text-yellow-200 border border-yellow-500/30">
                                                    Troca de senha pendente
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-400 mt-0.5">
                                            {user.email || 'Sem e-mail'} · Grupos:{' '}
                                            {user.groups?.length ? user.groups.join(', ') : 'Nenhum'}
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <button
                                            type="button"
                                            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-xs font-medium transition cursor-pointer"
                                            onClick={() => startEditingUser(user)}
                                        >
                                            Editar
                                        </button>
                                        <button
                                            type="button"
                                            className="bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-1.5 rounded text-xs font-medium transition cursor-pointer"
                                            onClick={() => handleResetPassword(user)}
                                        >
                                            Resetar Senha
                                        </button>
                                        <button
                                            type="button"
                                            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded text-xs font-medium transition cursor-pointer"
                                            onClick={() => handleRemoveUser(user)}
                                        >
                                            Remover
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </Content>
    );
}

export default Config;
