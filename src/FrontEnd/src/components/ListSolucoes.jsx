import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Item from './Itens/Item';
import PopupView from './PopUp_View';

const ListSolucoes = ({ problema_id }) => {
    const [solucoes, setSolucoes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [popupOpen, setPopupOpen] = useState(false);
    const [selectedSolucao, setSelectedSolucao] = useState(null);

    useEffect(() => {
        const fetchSolucoes = async () => {
            try {
                const response = await api.get(`api/catalogo/solucoes/`, {
                    params: { problema_id }
                });
                console.log('Soluções:', response.data);
                setSolucoes(response.data.solucoes || []);
            } catch (error) {
                console.error('Erro ao buscar soluções:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchSolucoes();
    }, [problema_id]);

    if (loading) return <div>Carregando soluções...</div>;
    // Import PopupView

    const handleView = (solucao) => {
        setSelectedSolucao(solucao);
        setPopupOpen(true);
    };

    const handleEdit = (id) => {
        window.location.href = `/catalogo/solucao/${id}/editar`;
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Tem certeza que deseja excluir esta solução?')) return;
        try {
            await api.delete(`/api/catalogo/solucoes/delete`, { params: { id } });
            setSolucoes(solucoes.filter(s => s.id !== id));
        } catch (err) {
            console.error('Erro ao excluir solução:', err);
            alert('Erro ao excluir solução. ' + (err.response ? `${err.response.status}: ${err.response.statusText}` : err.message));
        }
    };

    const handleClosePopup = () => {
        setPopupOpen(false);
        setSelectedSolucao(null);
    };

    return (
        <div className="bg-gray-800 min-w-10/12 mt-4 p-8 rounded-lg shadow-lg w-full max-w-xl mx-auto">
            <h2 className="text-xl font-bold mb-4 text-white">Soluções para o problema</h2>
            <button
                className="bg-blue-600 text-white px-4 py-2 rounded mb-4 hover:bg-blue-700 transition"
                onClick={() => window.location.href = `/catalogo/solucao/novo/problema/${problema_id}`}
            >
                Criar Solução
            </button>
            {solucoes.length === 0 ? (
                <div className="text-gray-300">Nenhuma solução encontrada para este problema.</div>
            ) : (
                <ul className="space-y-4">
                    {solucoes.map((solucao) => (
                        <Item
                            key={solucao.id}
                            item={solucao}
                            onView={() => handleView(solucao)}
                            onEdit={handleEdit}
                            onDelete={() => handleDelete(solucao.id)}
                            showMenuId={selectedSolucao && selectedSolucao.id === solucao.id ? solucao.id : null}
                            setShowMenuId={(id) => setSelectedSolucao(solucoes.find(s => s.id === id))}
                            showMenu
                        >
                            <div>
                                <span className="text-lg font-semibold text-white">{solucao.title}</span>
                                {solucao.description && (
                                    <p className="text-gray-300 mb-2">{solucao.description}</p>
                                )}
                                {solucao.tags && (
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {solucao.tags.map((tag, idx) => (
                                            <span key={idx} className="bg-blue-900 text-blue-200 px-2 py-1 rounded text-xs">{tag}</span>
                                        ))}
                                    </div>
                                )}
                                {solucao.author && (
                                    <div className="mt-2 text-xs text-gray-400">Por: {solucao.author}</div>
                                )}
                            </div>
                        </Item>
                    ))}
                </ul>
            )}
            {popupOpen && console.log('Selected Solution:', selectedSolucao)}
            <PopupView
                isOpen={popupOpen}
                onClose={handleClosePopup}
                noteDetails={selectedSolucao || {}}
            />
        </div>
    );
};

export default ListSolucoes;
