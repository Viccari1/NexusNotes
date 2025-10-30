import React, { useState, useEffect } from 'react';
import api from '../../../utils/api';
import { ArrowLeft, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

const EditarCartao = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState(0);
    const [columnId, setColumnId] = useState('');
    const [colunas, setColunas] = useState([]);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { id } = useParams();

    useEffect(() => {
        fetchCartao();
        fetchColunas();
    }, [id]);

    const fetchCartao = async () => {
        try {
            const response = await api.get(`/api/kanban/cards/edit`, { 
                params: { id } 
            });
            const cartao = response.data.card;
            console.log(cartao)
            setTitle(cartao.title);
            setDescription(cartao.description || '');
            setPriority(cartao.priority);
            setColumnId(cartao.column_id);
        } catch (err) {
            setError('Erro ao carregar cartão. ' + (err.response ? `${err.response.status}: ${err.response.statusText}` : err.message));
        }
        setLoading(false);
    };

    const fetchColunas = async () => {
        try {
            const response = await api.get('/api/kanban/colunas');
            setColunas(response.data.colunas);
        } catch (err) {
            setError('Erro ao carregar colunas.');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            await api.post(`/api/kanban/cards/edit`, {
                id,
                title,
                description,
                priority,
                column_id: columnId,
            });
            alert('Cartão atualizado com sucesso!');
            navigate('/kanban');
        } catch (err) {
            setError('Erro ao atualizar cartão. ' + (err.response ? `${err.response.status}: ${err.response.statusText}` : err.message));
        }
        setSaving(false);
    };

    if (loading) {
        return (
            <div className="bg-gray-900 text-gray-300 min-h-screen flex flex-col items-center justify-center">
                <p>Carregando...</p>
            </div>
        );
    }

    return (
        <div className="bg-gray-900 text-gray-300 min-h-screen flex flex-col items-center pt-24 pb-24">
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-xl">
                <div className="flex items-center mb-6">
                    <button
                        onClick={() => navigate('/kanban')}
                        className="mr-4 p-2 rounded hover:bg-gray-700 focus:outline-none"
                        aria-label="Voltar"
                    >
                        <ArrowLeft size={22} />
                    </button>
                    <h2 className="text-2xl font-bold">Editar Cartão</h2>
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
                        <label className="block mb-2 font-semibold" htmlFor="descricao">
                            Descrição
                        </label>
                        <textarea
                            id="descricao"
                            className="w-full px-4 py-2 rounded bg-gray-700 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            rows={3}
                        />
                    </div>
                    <div>
                        <label className="block mb-2 font-semibold" htmlFor="coluna">
                            Coluna
                        </label>
                        <select
                            id="coluna"
                            className="w-full px-4 py-2 rounded bg-gray-700 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={columnId}
                            onChange={e => setColumnId(e.target.value)}
                            required
                        >
                            <option value="">Selecione uma coluna</option>
                            {colunas.map(coluna => (
                                <option key={coluna.id} value={coluna.id}>
                                    {coluna.title}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block mb-2 font-semibold" htmlFor="prioridade">
                            Prioridade
                        </label>
                        <select
                            id="prioridade"
                            className="w-full px-4 py-2 rounded bg-gray-700 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={priority}
                            onChange={e => setPriority(Number(e.target.value))}
                        >
                            <option value={0}>Baixa (0)</option>
                            <option value={1}>Normal (1)</option>
                            <option value={2}>Alta (2)</option>
                            <option value={3}>Urgente (3)</option>
                        </select>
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

export default EditarCartao;
