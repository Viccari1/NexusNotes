import React, { useState } from 'react';
import api from '../utils/api';

const ChangePassword = () => {
    const isForced = localStorage.getItem('mustChangePassword') === 'true';
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (newPassword.length < 8) {
            setError('A nova senha deve ter pelo menos 8 caracteres.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setError('A confirmação da senha não confere.');
            return;
        }

        setSubmitting(true);
        try {
            await api.post('/api/change-password/', {
                current_password: currentPassword,
                new_password: newPassword,
            });
            localStorage.removeItem('mustChangePassword');
            setSuccess('Senha alterada com sucesso! Redirecionando...');
            setTimeout(() => {
                window.location.pathname = '/';
            }, 900);
        } catch (err) {
            setError(err.response?.data?.detail || 'Erro ao alterar senha.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="bg-gray-900 text-gray-300 m-2 flex justify-center items-center mt-20">
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-md border border-gray-700">
                <h2 className="text-2xl font-bold mb-2 text-center text-white">Alterar Senha</h2>
                {isForced && (
                    <div className="bg-yellow-900/40 border border-yellow-500/40 text-yellow-200 text-sm px-4 py-3 rounded mb-5">
                        Você entrou com uma senha temporária. Defina sua nova senha para continuar usando o sistema.
                    </div>
                )}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="currentPassword" className="block text-sm font-medium mb-1">
                            Senha atual (ou temporária):
                        </label>
                        <input
                            type="password"
                            id="currentPassword"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                            className="w-full px-3 py-2 border border-gray-600 rounded bg-gray-700 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="newPassword" className="block text-sm font-medium mb-1">
                            Nova senha (mínimo 8 caracteres):
                        </label>
                        <input
                            type="password"
                            id="newPassword"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            minLength={8}
                            required
                            className="w-full px-3 py-2 border border-gray-600 rounded bg-gray-700 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="confirmPassword" className="block text-sm font-medium mb-1">
                            Confirmar nova senha:
                        </label>
                        <input
                            type="password"
                            id="confirmPassword"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            minLength={8}
                            required
                            className="w-full px-3 py-2 border border-gray-600 rounded bg-gray-700 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    {error && <p className="text-red-400 text-sm">{error}</p>}
                    {success && <p className="text-emerald-400 text-sm">{success}</p>}
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60 cursor-pointer"
                    >
                        {submitting ? 'Salvando...' : 'Salvar Nova Senha'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChangePassword;
