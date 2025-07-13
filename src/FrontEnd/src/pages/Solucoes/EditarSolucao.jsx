import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { ArrowLeft, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

const EditarSolucao = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [image, setImage] = useState(null);
    const [linkDocument, setLinkDocument] = useState('');
    const [linkVideo, setLinkVideo] = useState('');
    const [problema, setProblema] = useState([]);
    const { id } = useParams();    
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();

    const getData = async () => {
        try {
            const response = await api.get('/api/catalogo/solucoes/edit', {
                params: { id }
            });
            console.log(response.data);
            setTitle(response.data.solucao.title || '');
            setDescription(response.data.solucao.description || '');
            setProblema(response.data.solucao.problema || '');
            setImage(null); // You may want to set the image preview here if available
            setLinkDocument(response.data.solucao.link_document || '');
            setLinkVideo(response.data.solucao.link_video || '');
        } catch (err) {
            if (err.response.status === 404) {
                alert('Solução não encontrada, ou você não é dono dessa solução.');
                navigate('/catalogo/detalhes/' + id);
                return;
            }
            setError('Erro ao carregar solução. ' + (err.response ? ` Erro: ${err.response.status}: ${err.response.statusText}` : err.message));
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
            formData.append('problem', problema);
            if (image) formData.append('image', image);
            formData.append('link_document', linkDocument);
            formData.append('link_video', linkVideo);
            await api.post('/api/catalogo/solucoes/edit', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert('Solução editada com sucesso!');
            navigate('/catalogo/detalhes/' + problema.id);
        } catch (err) {
            setError('Erro ao editar solução.');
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
                        onClick={() => navigate('/catalogo/detalhes/' + problema.id)}
                        className="mr-4 p-2 rounded hover:bg-gray-700 focus:outline-none"
                        aria-label="Voltar"
                    >
                        <ArrowLeft size={22} />
                    </button>
                    <h2 className="text-2xl font-bold">Editar Solução</h2>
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
                        <label className="block mb-2 font-semibold" htmlFor="problema">
                            Problema Relacionado
                        </label>
                        <select
                            id="problema"
                            className="w-full px-4 py-2 rounded bg-gray-700 text-gray-200 focus:outline-none"
                            value={problema.id}
                            onChange={e => setProblema(e.target.value)}
                            required
                        >
                            <option value={problema.id}>{problema.title}</option>
                        </select>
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
                    <div>
                        <label className="block mb-2 font-semibold" htmlFor="link_documento">
                            Link do Documento
                        </label>
                        <input
                            id="link_documento"
                            type="text"
                            className="w-full px-4 py-2 rounded bg-gray-700 text-gray-200 focus:outline-none"
                            value={linkDocument}
                            onChange={e => setLinkDocument(e.target.value)}
                            maxLength={300}
                        />
                    </div>
                    <div>
                        <label className="block mb-2 font-semibold" htmlFor="link_video">
                            Link do Vídeo
                        </label>
                        <input
                            id="link_video"
                            type="text"
                            className="w-full px-4 py-2 rounded bg-gray-700 text-gray-200 focus:outline-none"
                            value={linkVideo}
                            onChange={e => setLinkVideo(e.target.value)}
                            maxLength={300}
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

export default EditarSolucao;
