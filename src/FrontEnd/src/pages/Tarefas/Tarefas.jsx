import React, { useEffect, useState } from 'react';
import { MoreVertical, Edit2, Trash2, Plus } from 'lucide-react';
import api from '../../utils/api';
import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import PopupView from '../../components/PopUp_View'; // Import the Popup component
import { accessTokenExpired } from '../../utils/accessTokenExpired'; // Import the error handler

const Tarefas = () => {
    const [tarefas, setTarefas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showMenuId, setShowMenuId] = useState(null);
    const [error, setError] = useState('');
    const [selectedTarefa, setSelectedTarefa] = useState(null); // State to track the selected task
    const [isPopupOpen, setIsPopupOpen] = useState(false); // State to control popup visibility

    useEffect(() => {
        fetchTarefas();
    }, []);

    const fetchTarefas = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await api.get('/api/tarefas/');
            console.log('Tarefas recebidas:', response.data.tarefas);
            setTarefas(response.data.tarefas);
        } catch (err) {
            console.log(err);
            accessTokenExpired(err);
            setError('Erro ao carregar tarefas. Erro: ' + (err.response ? `${err.response.status}: ${err.response.statusText}` : err.message));
        }
        setLoading(false);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Tem certeza que deseja excluir esta tarefa?')) return;
        try {
            await api.delete(`/api/tarefas/delete`, {
                params: { id }
            });
            setTarefas(tarefas.filter(t => t.id !== id));
        } catch {
            setError('Erro ao excluir tarefa.');
        }
    };

    const handleEdit = (id) => {
        window.location.href = `/tarefas/${id}/editar`;
    };

    const handleAdd = () => {
        window.location.href = '/tarefas/nova';
    };

    const handleCheckboxClick = async (e, tarefaId) => {
        e.stopPropagation(); // Prevent triggering the popup when clicking the checkbox

        const updatedChecked = e.target.checked;

        // Update the state immediately for a smoother experience
        setTarefas(prevTarefas =>
            prevTarefas.map(tarefa =>
                tarefa.id === tarefaId ? { ...tarefa, checked: updatedChecked } : tarefa
            )
        );

        try {
            await api.post('/api/tarefas/check', { id: tarefaId, checked: updatedChecked });
        } catch (err) {
            console.error('Erro ao marcar tarefa como concluída:', err);
            setError('Erro ao marcar tarefa como concluída.');
            // Revert the state if the request fails
            setTarefas(prevTarefas =>
                prevTarefas.map(tarefa =>
                    tarefa.id === tarefaId ? { ...tarefa, checked: !updatedChecked } : tarefa
                )
            );
        }
    };

    const handleView = (tarefa) => {
        console.log('Viewing task:', tarefa);
        setSelectedTarefa(tarefa); // Set the selected task
        setIsPopupOpen(true); // Open the popup
    };

    const closePopup = () => {
        setIsPopupOpen(false); // Close the popup
        setSelectedTarefa(null); // Clear the selected task
    };

    return (
        <div className="bg-gray-900 text-gray-300 min-h-screen flex flex-col items-center pt-24">
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Minhas Tarefas</h2>
                    <button
                        onClick={handleAdd}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <Plus size={20} /> Nova Tarefa
                    </button>
                </div>
                {error && <p className="text-red-500 mb-4">{error}</p>}
                {loading ? (
                    <p>Carregando...</p>
                ) : (
                    <ul className="space-y-4">
                        {tarefas.length === 0 && (
                            <li className="text-gray-400 text-center">Nenhuma tarefa encontrada.</li>
                        )}
                        {tarefas.map(tarefa => (
                            <li
                                key={tarefa.id}
                                className="bg-gray-700 rounded p-4 flex justify-between items-center shadow cursor-pointer"
                                onClick={() => handleView(tarefa)} // Open popup on click
                            >
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={tarefa.checked || false}
                                        className="mr-4 h-6 w-6 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                        onClick={(e) => handleCheckboxClick(e, tarefa.id)} // Prevent triggering the popup
                                    />
                                    <div>
                                        <h3 className={`font-semibold text-lg ${tarefa.checked ? 'line-through text-gray-500' : ''}`}>{tarefa.title}</h3>
                                        <p className={`text-gray-400 text-sm mt-1 ${tarefa.checked ? 'line-through text-gray-500' : ''}`}>{tarefa.description}</p>
                                    </div>
                                </div>
                                <div className="relative flex items-center">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation(); // Prevent triggering the popup
                                            setShowMenuId(showMenuId === tarefa.id ? null : tarefa.id);
                                        }}
                                        className="p-2 rounded hover:bg-gray-600 focus:outline-none"
                                        aria-label="Mais opções"
                                    >
                                        <MoreVertical size={20} />
                                    </button>
                                    {showMenuId === tarefa.id && (
                                        <div className="absolute right-0 mt-2 w-32 bg-gray-800 border border-gray-700 rounded shadow-lg z-10">
                                            <button
                                                onClick={() => handleEdit(tarefa.id)}
                                                className="flex items-center w-full px-4 py-2 text-sm hover:bg-gray-700 text-left"
                                            >
                                                <Edit2 className="mr-2" size={18} /> Editar
                                            </button>
                                            <button
                                                onClick={() => handleDelete(tarefa.id)}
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
                <PopupView isOpen={isPopupOpen} onClose={closePopup} noteDetails={selectedTarefa}>
                    <div>
                        <h2>{selectedTarefa?.title}</h2>
                        <p>{selectedTarefa?.text}</p>
                    </div>
                </PopupView>
            )}
        </div>
    );
};

export default Tarefas;