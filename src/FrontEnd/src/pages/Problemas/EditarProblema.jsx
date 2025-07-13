import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { ArrowLeft, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

const EditarProblema = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [image, setImage] = useState(null);
    const { id } = useParams();    
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();

    const getData = async () => {
        try {
            const response = await api.get('/api/catalogo/problemas/edit', {
                params: { id }
            });
            setTitle(response.data.problema.title || '');
            setDescription(response.data.problema.description || '');
            setImage(null); // You may want to set the image preview here if available
        } catch (err) {
            if (err.response.status === 404) {
                alert('Problema não encontrado, ou você não é dono desse problema.');
                navigate('/catalogo');
                return;
            }
            setError('Erro ao carregar problema. ' + (err.response ? ` Erro: ${err.response.status}: ${err.response.statusText}` : err.message));
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            const formData = new FormData();
            formData.append('id', id);
            formData.append('title', title);
            formData.append('description', description);
            if (image) formData.append('image', image);
            await api.post('/api/catalogo/problemas/edit', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            navigate('/catalogo');
        } catch (err) {
            setError('Erro ao editar problema.');
        }
        setSaving(false);
    };

    useEffect(() => {
        getData();
    }, []);

    return (
        <div className="bg-gray-900 text-gray-300 min-h-screen flex flex-col items-center pt-24">
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-xl">
                <div className="flex items-center mb-6">
                    <button
                        onClick={() => navigate('/catalogo')}
                        className="mr-4 p-2 rounded hover:bg-gray-700 focus:outline-none"
                        aria-label="Voltar"
                    >
                        <ArrowLeft size={22} />
                    </button>
                    <h2 className="text-2xl font-bold">Editar Problema</h2>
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
                            rows={8}
                            required
                        />
                    </div>
                    <div>
                        <label className="block mb-2 font-semibold" htmlFor="imagem">
                            Imagem
                        </label>
                        <input
                            id="imagem"
                            type="file"
                            accept="image/*"
                            className="w-full px-4 py-2 rounded bg-gray-700 text-gray-200 focus:outline-none"
                            onChange={e => setImage(e.target.files[0])}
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

export default EditarProblema;
