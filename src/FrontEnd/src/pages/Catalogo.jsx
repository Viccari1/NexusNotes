import React, { useEffect, useState, useContext } from 'react';
import { Plus, LayoutGrid, List } from 'lucide-react';
import api from '../utils/api';
import Card from '../components/Itens/Card';
import Item from '../components/Itens/Item';
import { AuthContext } from '../context/AuthContext';

const Catalogo = () => {
    const [problemas, setProblemas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showMenuId, setShowMenuId] = useState(null);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState(localStorage.getItem('catalogoViewMode') || 'card');

    const { decodedToken } = useContext(AuthContext);

    useEffect(() => {
        fetchProblemas();
    }, []);

    const fetchProblemas = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await api.get('/api/catalogo/');
            setProblemas(response.data.catalogo || []);
        } catch (err) {
            setError('Erro ao carregar catálogo. ' + (err.response ? `${err.response.status}: ${err.response.statusText}` : err.message));
        }
        setLoading(false);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Tem certeza que deseja excluir este problema?')) return;
        try {
            await api.delete(`/api/catalogo/problemas/delete`, { params: { id } });
            setProblemas(problemas.filter(p => p.id !== id));
        } catch (err) {
            setError('Erro ao excluir problema. ' + (err.response ? `${err.response.status}: ${err.response.statusText}` : err.message));
        }
    };

    const handleEdit = (id) => {
        window.location.href = `/catalogo/problema/${id}/editar`;
    };

    const handleAdd = () => {
        window.location.href = '/catalogo/problema/novo';
    };

    const handleView = (problema) => {
        window.location.href = `/catalogo/detalhes/${problema.id}`;
    };

    // Função de filtro
    const filteredProblemas = problemas.filter(problema => {
        const term = searchTerm.toLowerCase();
        return (
            problema.title?.toLowerCase().includes(term) ||
            problema.description?.toLowerCase().includes(term)
        );
    });

    // Botão de alternância de visualização
    const toggleViewMode = () => {
        const newMode = viewMode === 'card' ? 'item' : 'card';
        setViewMode(newMode);
        localStorage.setItem('catalogoViewMode', newMode);
    };

    return (
        <div className="bg-gray-900 text-gray-300 min-h-screen flex flex-col items-center pt-12 pb-24 px-4">
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-5xl">
                <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                    <h2 className="text-2xl font-bold">Catálogo de Problemas</h2>
                    <div className="flex gap-2">
                        <button
                            onClick={toggleViewMode}
                            className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-gray-200 px-3 py-2 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            title={viewMode === 'card' ? 'Visualizar em lista' : 'Visualizar em grade'}
                        >
                            {viewMode === 'card' ? <List size={18} /> : <LayoutGrid size={18} />}
                            {viewMode === 'card' ? 'Lista' : 'Grade'}
                        </button>
                        <button
                            onClick={handleAdd}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <Plus size={20} /> Novo Problema
                    </button>
                    </div>
                </div>
                {/* Campo de pesquisa */}
                <div className="mb-6">
                    <input
                        type="text"
                        placeholder="Pesquisar por título ou descrição..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 rounded bg-gray-700 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                {error && <p className="text-red-500 mb-4">{error}</p>}
                {loading ? (
                    <p>Carregando...</p>
                ) : (
                    <div className={`grid grid-cols-1 gap-6 ${viewMode === 'item' ? 'md:grid-cols-1' : 'md:grid-cols-3'}`}>
                        {filteredProblemas.length === 0 && (
                            <div className="text-gray-400 text-center col-span-full py-6">Nenhum problema encontrado.</div>
                        )}
                        {filteredProblemas.map(problema => {
                            let imagemUrl = 'https://placehold.co/600x400?text=Problema+sem+imagem';
                            if (problema.image) {
                                const baseUrl = import.meta.env.VITE_API_URL.replace(/\/$/, '');
                                const imagePath = problema.image.startsWith('/') ? problema.image : `/${problema.image}`;
                                imagemUrl = `${baseUrl}${imagePath}`;
                            }
                            if (viewMode === 'item') {
                                // Visualização em forma de Item (linha)
                                const itemData = {
                                    ...problema
                                    
                                };
                                return (
                                    <Item
                                        key={problema.id}
                                        item={itemData}
                                        onView={handleView}
                                        onEdit={handleEdit}
                                        onDelete={handleDelete}
                                        showMenuId={showMenuId}
                                        setShowMenuId={setShowMenuId}
                                        extraRightContent={null}
                                    >
                                        <img
                                            src={imagemUrl}
                                            alt={problema.title}
                                            className="w-16 h-16 object-cover rounded mr-4"
                                        />
                                        <div className="flex flex-col min-w-0">
                                            <h3 className="font-semibold text-lg break-words">{problema.title}</h3>
                                            <p className="text-gray-400 text-sm break-words whitespace-pre-line">{problema.description}</p>
                                        </div>
                                    </Item>
                                );
                            }
                            // Visualização em Card (padrão)
                            return (
                                <Card
                                    key={problema.id}
                                    problema={problema}
                                    imagemUrl={imagemUrl}
                                    onView={handleView}
                                    onEdit={handleEdit}
                                    onDelete={handleDelete}
                                    showMenu={showMenuId === problema.id}
                                    setShowMenuId={setShowMenuId}
                                    showMenuId={showMenuId}
                                    ownerId={decodedToken ? decodedToken.user_id : null}
                                />
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Catalogo;
