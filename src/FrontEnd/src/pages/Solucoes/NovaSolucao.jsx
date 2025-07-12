import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { ArrowLeft, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

const NovaSolucao = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [problemId, setProblemId] = useState('');
    const [image, setImage] = useState(null);
    const [linkDocument, setLinkDocument] = useState('');
    const [linkVideo, setLinkVideo] = useState('');
    const [problemas, setProblemas] = useState([]);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();
    const { id } = useParams(); // pega o id da URL

    useEffect(() => {
        // Fetch all problems for the select field
        setProblemId(id || ''); // se id estiver definido, seta o problemId
        const fetchProblemas = async () => {
            try {
                const response = await api.get('api/catalogo/problemas/problema', {
                    params: { id }
                });
                setProblemas([response.data] || []);
            } catch {}
        };
        fetchProblemas();
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('description', description);
            formData.append('problem', problemId);
            if (image) formData.append('image', image);
            formData.append('link_document', linkDocument);
            formData.append('link_video', linkVideo);
            await api.post('/api/catalogo/solucoes/create', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert('Solução criada com sucesso!');
            navigate('/catalogo/detalhes/' + problemId);
        } catch (err) {
            console.error(err);
            setError('Erro ao criar solução. ' + (err.response ? `${err.response.status}: ${err.response.statusText}` : err.message));
        }
        setSaving(false);
    };

    return (
        <div className="bg-gray-900 text-gray-300 min-h-screen flex flex-col items-center pt-24">
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-xl">
                <div className="flex items-center mb-6">
                    <button
                        onClick={() => navigate('/catalogo/detalhes/' + problemId)}
                        className="mr-4 p-2 rounded hover:bg-gray-700 focus:outline-none"
                        aria-label="Voltar"
                    >
                        <ArrowLeft size={22} />
                    </button>
                    <h2 className="text-2xl font-bold">Nova Solução</h2>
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
                            value={problemId}
                            onChange={e => setProblemId(e.target.value)}
                            required
                        >
                            <option value="">Selecione um problema</option>
                            {problemas.map(p => (
                                <option key={p.id} value={p.id}>{p.title}</option>
                            ))}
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

export default NovaSolucao;
