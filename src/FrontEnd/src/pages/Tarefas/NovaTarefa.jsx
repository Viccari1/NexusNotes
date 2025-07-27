import React, { useState } from 'react';
import api from '../../utils/api';
import { ArrowLeft, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useParams } from 'react-router-dom';

const NovaTarefa = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();
    const { id } = useParams(); // Assuming you want to associate the task with a group

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            await api.post('/api/grupos/tarefas/create', {
                title,
                description,
                group_id: id // Pass the group ID if needed

            });
            alert('Tarefa criada com sucesso!');
            navigate(`/grupos/${id}/tarefas`);
        } catch (err) {
            setError('Erro ao criar tarefa. ' + (err.response ? `${err.response.status}: ${err.response.statusText}` : err.message));
        }
        setSaving(false);
    };

    return (
        <div className="bg-gray-900 text-gray-300 min-h-screen flex flex-col items-center pt-24">
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-xl">
                <div className="flex items-center mb-6">
                    <button
                        onClick={() => navigate('/tarefas')}
                        className="mr-4 p-2 rounded hover:bg-gray-700 focus:outline-none"
                        aria-label="Voltar"
                    >
                        <ArrowLeft size={22} />
                    </button>
                    <h2 className="text-2xl font-bold">Nova Tarefa</h2>
                </div>
                {error && <p className="text-red-500 mb-4">{error}</p>}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block mb-2 font-semibold" htmlFor="titulo">
                            Título
                        </label>
                        <input
                            id="titulo"
                            type="text"
                            className="w-full px-4 py-2 rounded bg-gray-700 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            maxLength={100}
                            required
                        />
                    </div>
                    <div>
                        <label className="block mb-2 font-semibold" htmlFor="conteudo">
                            Descrição
                        </label>
                        <textarea
                            id="conteudo"
                            className="w-full px-4 py-2 rounded bg-gray-700 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            rows={8}
                            required
                        />
                    </div>
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
                        >
                            <Save size={20} /> {saving ? 'Salvando...' : 'Salvar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NovaTarefa;