import React, { useEffect, useState } from 'react';
import { MoreVertical, Edit2, Trash2, Plus } from 'lucide-react';
import api from '../../utils/api';
import PopupView from '../../components/PopUp_View'; // Import the Popup component

const Protocolos = () => {
    const [protocolos, setProtocolos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showMenuId, setShowMenuId] = useState(null);
    const [error, setError] = useState('');
    const [selectedProtocolo, setSelectedProtocolo] = useState(null); // State to track the selected protocol
    const [isPopupOpen, setIsPopupOpen] = useState(false); // State to control popup visibility

    useEffect(() => {
        fetchProtocolos();
    }, []);

    const fetchProtocolos = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await api.get('/api/protocolos/');
            console.log('Protocolos recebidos:', response.data.protocolos);
            setProtocolos(response.data.protocolos);
        } catch (err) {
            setError('Erro ao carregar protocolos.' + (err.response ? ` Erro: ${err.response.status}: ${err.response.statusText}` : ''));
        }
        setLoading(false);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Tem certeza que deseja excluir este protocolo?')) return;
        try {
            await api.delete(`/api/protocolos/delete`, {
                params: { id }
            });
            setProtocolos(protocolos.filter(p => p.id !== id));
        } catch {
            setError('Erro ao excluir protocolo.');
        }
    };

    const handleEdit = (id) => {
        window.location.href = `/protocolos/${id}/editar`;
    };

    const handleAdd = () => {
        window.location.href = '/protocolos/novo';
    };

    const handleView = (protocolo) => {
        console.log('Viewing protocol:', protocolo);
        setSelectedProtocolo(protocolo); // Set the selected protocol
        setIsPopupOpen(true); // Open the popup
    };

    const closePopup = () => {
        setIsPopupOpen(false); // Close the popup
        setSelectedProtocolo(null); // Clear the selected protocol
    };

    return (
        <div className="bg-gray-900 text-gray-300 min-h-screen flex flex-col items-center pt-24">
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Meus Protocolos</h2>
                    <button
                        onClick={handleAdd}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <Plus size={20} /> Novo Protocolo
                    </button>
                </div>
                {error && <p className="text-red-500 mb-4">{error}</p>}
                {loading ? (
                    <p>Carregando...</p>
                ) : (
                    <ul className="space-y-4">
                        {protocolos.length === 0 && (
                            <li className="text-gray-400 text-center">Nenhum protocolo encontrado.</li>
                        )}
                        {protocolos.map(protocolo => (
                            <li
                                key={protocolo.id}
                                className="bg-gray-700 rounded p-4 flex justify-between items-center shadow cursor-pointer"
                                onClick={() => handleView(protocolo)} // Open popup on click
                            >
                                <div>
                                    <h3 className="font-semibold text-lg">{protocolo.title}</h3>
                                    <p className="text-gray-400 text-sm mt-1">{protocolo.description}</p>
                                </div>
                                <div className="relative flex items-center">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation(); // Prevent triggering the popup
                                            setShowMenuId(showMenuId === protocolo.id ? null : protocolo.id);
                                        }}
                                        className="p-2 rounded hover:bg-gray-600 focus:outline-none"
                                        aria-label="Mais opções"
                                    >
                                        <MoreVertical size={20} />
                                    </button>
                                    {showMenuId === protocolo.id && (
                                        <div className="absolute right-0 mt-2 w-32 bg-gray-800 border border-gray-700 rounded shadow-lg z-10">
                                            <button
                                                onClick={() => handleEdit(protocolo.id)}
                                                className="flex items-center w-full px-4 py-2 text-sm hover:bg-gray-700 text-left"
                                            >
                                                <Edit2 className="mr-2" size={18} /> Editar
                                            </button>
                                            <button
                                                onClick={() => handleDelete(protocolo.id)}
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
                <PopupView isOpen={isPopupOpen} onClose={closePopup} noteDetails={selectedProtocolo}>
                    <div>
                        <h2>{selectedProtocolo?.caso}</h2>
                        <p>{selectedProtocolo?.descricao}</p>
                    </div>
                </PopupView>
            )}
        </div>
    );
};

export default Protocolos;