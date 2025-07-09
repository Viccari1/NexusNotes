import React, { useEffect, useState } from 'react';
import { MoreVertical, Edit2, Trash2, Plus } from 'lucide-react';
import api from '../../utils/api';
import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import PopupView from '../../components/PopUp_View'; // Import the Popup component

const Anotacoes = () => {
    const [anotacoes, setAnotacoes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showMenuId, setShowMenuId] = useState(null);
    const [error, setError] = useState('');
    const [selectedAnotacao, setSelectedAnotacao] = useState(null);
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const [search, setSearch] = useState(''); // Campo de pesquisa

    useEffect(() => {
        fetchAnotacoes();
    }, []);

    const fetchAnotacoes = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await api.get('/api/anotacoes/');
            setAnotacoes(response.data.anotacoes);
        } catch (err) {
            setError('Erro ao carregar anotações. Erro: ' + (err.response ? `${err.response.status}: ${err.response.statusText}` : err.message));
        }
        setLoading(false);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Tem certeza que deseja excluir esta anotação?')) return;
        try {
            await api.delete(`/api/anotacoes/delete`, {
                params: { id }
            });
            setAnotacoes(anotacoes.filter(a => a.id !== id));
        } catch {
            setError('Erro ao excluir anotação.');
        }
    };

    const handleEdit = (id) => {
        window.location.href = `/anotacoes/${id}/editar`;
    };

    const handleAdd = () => {
        window.location.href = '/anotacoes/nova';
    };

    const handleView = (anotacao) => {
        setSelectedAnotacao(anotacao);
        setIsPopupOpen(true);
    };

    const closePopup = () => {
        setIsPopupOpen(false);
        setSelectedAnotacao(null);
    };

    // Filtra as anotações pelo campo de pesquisa
    const filteredAnotacoes = anotacoes.filter(anotacao =>
        anotacao.title.toLowerCase().includes(search.toLowerCase()) ||
        anotacao.text.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="bg-gray-900 text-gray-300 min-h-screen flex flex-col items-center pt-24">
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Minhas Anotações</h2>
                    <button
                        onClick={handleAdd}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <Plus size={20} /> Nova Anotação
                    </button>
                </div>
                {/* Campo de pesquisa */}
                <div className="mb-6">
                    <input
                        type="text"
                        placeholder="Pesquisar anotações..."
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
                        {filteredAnotacoes.length === 0 && (
                            <li className="text-gray-400 text-center">Nenhuma anotação encontrada.</li>
                        )}
                        {filteredAnotacoes.map(anotacao => (
                            <li
                                key={anotacao.id}
                                className="bg-gray-700 rounded p-4 flex justify-between items-center shadow cursor-pointer"
                                onClick={() => handleView(anotacao)}
                            >
                                <div>
                                    <h3 className="font-semibold text-lg">{anotacao.title}</h3>
                                    <p className="text-gray-400 text-sm mt-1">{anotacao.text}</p>
                                </div>
                                <div className="relative flex items-center">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setShowMenuId(showMenuId === anotacao.id ? null : anotacao.id);
                                        }}
                                        className="p-2 rounded hover:bg-gray-600 focus:outline-none"
                                        aria-label="Mais opções"
                                    >
                                        <MoreVertical size={20} />
                                    </button>
                                    {showMenuId === anotacao.id && (
                                        <div
                                            className="absolute right-0 z-10 w-32 bg-gray-800 border border-gray-700 rounded shadow-lg"
                                            style={{ top: '100%', marginTop: '0.5rem' }}
                                        >
                                            <button
                                                onClick={(e) => {e.stopPropagation();handleEdit(anotacao.id)}}
                                                className="flex items-center w-full px-4 py-2 text-sm hover:bg-gray-700 text-left"
                                            >
                                                <Edit2 className="mr-2" size={18} /> Editar
                                            </button>
                                            <button
                                                onClick={(e) => {e.stopPropagation(); handleDelete(anotacao.id)}}
                                                className="flex items-center w-full px-4 py-2 text-sm hover:bg-gray-700 text-left text-red-400"
                                            >
                                                <Trash2 className="mr-2" size={18} /> Excluir
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            {isPopupOpen && (
                <PopupView isOpen={isPopupOpen} onClose={closePopup} noteDetails={selectedAnotacao}>
                    <div>
                        <h2>{selectedAnotacao?.title}</h2>
                        <p>{selectedAnotacao?.text}</p>
                    </div>
                </PopupView>
            )}
        </div>
    );
};

export default Anotacoes;