import React, { useEffect, useState } from 'react';
import { Plus, MoreVertical, Edit2, Trash2 } from 'lucide-react';
import api from '../utils/api';
import PopupView from '../components/PopUp_View';
import Card from '../components/Itens/Card';

const Catalogo = () => {
    const [problemas, setProblemas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showMenuId, setShowMenuId] = useState(null);
    const [error, setError] = useState('');
    const [selectedProblema, setSelectedProblema] = useState(null);
    const [isPopupOpen, setIsPopupOpen] = useState(false);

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
        // Monta a URL completa da imagem (garante uma barra entre base e caminho)
        let imagemUrl = '/placeholder.png';
        if (problema.image) {
            // Remove barra final da base se existir
            const baseUrl = import.meta.env.VITE_API_URL.replace(/\/$/, '');
            // Garante que o caminho da imagem começa com /
            const imagePath = problema.image.startsWith('/') ? problema.image : `/${problema.image}`;
            imagemUrl = `${baseUrl}${imagePath}`;
        }
        setSelectedProblema({ ...problema, imagemUrl });
        setIsPopupOpen(true);
    };

    const closePopup = () => {
        setIsPopupOpen(false);
        setSelectedProblema(null);
    };

    return (
        <div className="bg-gray-900 text-gray-300 min-h-screen flex flex-col items-center pt-24 pb-24">
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Catálogo de Problemas</h2>
                    <button
                        onClick={handleAdd}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <Plus size={20} /> Novo Problema
                    </button>
                </div>
                {error && <p className="text-red-500 mb-4">{error}</p>}
                {loading ? (
                    <p>Carregando...</p>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {problemas.length === 0 && (
                            <div className="text-gray-400 text-center col-span-2">Nenhum problema encontrado.</div>
                        )}
                        {problemas.map(problema => {
                            let imagemUrl = 'https://placehold.co/600x400?text=Erro+sem+imagem';
                            if (problema.image) {
                                const baseUrl = import.meta.env.VITE_API_URL.replace(/\/$/, '');
                                const imagePath = problema.image.startsWith('/') ? problema.image : `/${problema.image}`;
                                imagemUrl = `${baseUrl}${imagePath}`;
                            }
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
                                />
                            );
                        })}
                    </div>
                )}
            </div>
            {isPopupOpen && (
                <PopupView isOpen={isPopupOpen} onClose={closePopup} noteDetails={selectedProblema}>
                    <div>
                        <img
                            src={selectedProblema?.imagemUrl || '/placeholder.png'}
                            alt={selectedProblema?.title}
                            className="w-full h-64 object-cover rounded mb-4 bg-gray-700"
                        />
                        <h2 className="text-xl font-bold mb-2">{selectedProblema?.title}</h2>
                        <p className="text-gray-300">{selectedProblema?.description}</p>
                    </div>
                </PopupView>
            )}
        </div>
    );
};

export default Catalogo;