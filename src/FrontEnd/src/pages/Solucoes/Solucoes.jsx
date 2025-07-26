import React, { useEffect, useState } from 'react';
import { MoreVertical, Edit2, Trash2, Plus } from 'lucide-react';
import api from '../../utils/api';
import PopupView from '../../components/PopUp_View';
import Item from '../../components/Itens/Item';

const Solucoes = () => {
    const [solucoes, setSolucoes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showMenuId, setShowMenuId] = useState(null);
    const [error, setError] = useState('');
    const [selectedSolucao, setSelectedSolucao] = useState(null);
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchSolucoes();
    }, []);

    const fetchSolucoes = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await api.get('/api/solucoes/');
            setSolucoes(response.data.solucoes || []);
        } catch (err) {
            setError('Erro ao carregar soluções. ' + (err.response ? `${err.response.status}: ${err.response.statusText}` : err.message));
        }
        setLoading(false);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Tem certeza que deseja excluir esta solução?')) return;
        try {
            await api.delete(`/api/solucoes/delete`, { params: { id } });
            setSolucoes(solucoes.filter(s => s.id !== id));
        } catch {
            setError('Erro ao excluir solução.');
        }
    };

    const handleEdit = (id) => {
        window.location.href = `/solucoes/${id}/editar`;
    };

    const handleAdd = () => {
        window.location.href = '/solucoes/nova';
    };

    const handleView = (solucao) => {
        setSelectedSolucao(solucao);
        setIsPopupOpen(true);
    };

    const closePopup = () => {
        setIsPopupOpen(false);
        setSelectedSolucao(null);
    };

    const filteredSolucoes = solucoes.filter(solucao =>
        solucao.title.toLowerCase().includes(search.toLowerCase()) ||
        solucao.description.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="bg-gray-900 text-gray-300 min-h-screen flex flex-col items-center pt-24 pb-24">
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Minhas Soluções</h2>
                    <button
                        onClick={handleAdd}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <Plus size={20} /> Nova Solução
                    </button>
                </div>
                <div className="mb-6">
                    <input
                        type="text"
                        placeholder="Pesquisar soluções..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full px-4 py-2 rounded bg-gray-700 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                {error && <p className="text-red-500 mb-4">{error}</p>}
                {loading ? (
                    <p>Carregando...</p>
                ) : (
                    <ul className="space-y-4">
                        {filteredSolucoes.length === 0 && (
                            <li className="text-gray-400 text-center">Nenhuma solução encontrada.</li>
                        )}
                        {filteredSolucoes.map(solucao => (
                            <Item
                                key={solucao.id}
                                item={solucao}
                                onView={handleView}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                                showMenuId={showMenuId}
                                setShowMenuId={setShowMenuId}
                                ownerId={solucao.owner_id}
                            >
                                <div>
                                    <h3 className="font-semibold text-lg">{solucao.title}</h3>
                                    <p className="text-gray-400 text-sm mt-1">{solucao.description}</p>
                                </div>
                            </Item>
                        ))}
                    </ul>
                )}
            </div>
            {isPopupOpen && (
                <PopupView isOpen={isPopupOpen} onClose={closePopup} noteDetails={selectedSolucao} />
            )}
        </div>
    );
};

export default Solucoes;
