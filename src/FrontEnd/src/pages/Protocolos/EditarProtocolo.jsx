import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { ArrowLeft, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

const EditarProtocolo = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [toDo, setToDo] = useState('');
    const { id } = useParams();
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();

    const getData = async () => {
        try {
            const response = await api.get('/api/protocolos/edit', {
                params: { id }
            });
            console.log('Protocolo recebido:', response.data);
            setTitle(response.data.protocolo.title || '');
            setDescription(response.data.protocolo.description || '');
            setToDo(response.data.protocolo.to_do || '');
        } catch (err) {
            if (err.response.status === 404) {
                alert('Protocolo não encontrado, ou você não é dono desse protocolo.');
                navigate('/protocolos');
                return;
            }

            setError('Erro ao carregar protocolo. ' + (err.response ? ` Erro: ${err.response.status}: ${err.response.statusText}` : ''));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            await api.post(`/api/protocolos/edit`, {
                title,
                description,
                to_do: toDo,
                id,
            });
            navigate('/protocolos');
        } catch (err) {
            setError('Erro ao atualizar protocolo.');
        }
        setSaving(false);
    };

    useEffect(() => {
        getData();
    }, [id]);

    return (
        <div className="bg-gray-900 text-gray-300 min-h-screen flex flex-col items-center pt-24">
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-xl">
                <div className="flex items-center mb-6">
                    <button
                        onClick={() => navigate('/protocolos')}
                        className="mr-4 p-2 rounded hover:bg-gray-700 focus:outline-none"
                        aria-label="Voltar"
                    >
                        <ArrowLeft size={22} />
                    </button>
                    <h2 className="text-2xl font-bold">Editar Protocolo</h2>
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
                            rows={4}
                            required
                        />
                    </div>
                    <div>
                        <label className="block mb-2 font-semibold" htmlFor="to_do">
                            O que fazer
                        </label>
                        <textarea
                            id="to_do"
                            className="w-full px-4 py-2 rounded bg-gray-700 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={toDo}
                            onChange={e => setToDo(e.target.value)}
                            rows={4}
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

export default EditarProtocolo;
