import React, { useEffect, useState } from 'react';
import { MoreVertical, Edit2, Trash2, Plus } from 'lucide-react';
import api from '../../utils/api';
import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import PopupView from '../../components/PopUp_View';

const Tarefas = () => {
    const [tarefas, setTarefas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showMenuId, setShowMenuId] = useState(null);
    const [error, setError] = useState('');
    const [selectedTarefa, setSelectedTarefa] = useState(null);
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const [search, setSearch] = useState(''); // Campo de pesquisa

    useEffect(() => {
        fetchTarefas();
    }, []);

    const fetchTarefas = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await api.get('/api/tarefas/');
            setTarefas(response.data.tarefas);
        } catch (err) {
            setError('Erro ao carregar tarefas.' + (err.response ? ` Erro: ${err.response.status}: ${err.response.statusText}` : ''));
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
        e.stopPropagation();
        const updatedChecked = e.target.checked;
        setTarefas(prevTarefas =>
            prevTarefas.map(tarefa =>
                tarefa.id === tarefaId ? { ...tarefa, checked: updatedChecked } : tarefa
            )
        );
        try {
            await api.post('/api/tarefas/check', { id: tarefaId, checked: updatedChecked });
        } catch (err) {
            setError('Erro ao marcar tarefa como concluída.');
            setTarefas(prevTarefas =>
                prevTarefas.map(tarefa =>
                    tarefa.id === tarefaId ? { ...tarefa, checked: !updatedChecked } : tarefa
                )
            );
        }
    };

    const handleView = (tarefa) => {
        setSelectedTarefa(tarefa);
        setIsPopupOpen(true);
    };

    const closePopup = () => {
        setIsPopupOpen(false);
        setSelectedTarefa(null);
    };

    // Filtra as tarefas pelo campo de pesquisa
    const filteredTarefas = tarefas.filter(tarefa =>
        tarefa.title.toLowerCase().includes(search.toLowerCase()) ||
        (tarefa.description || '').toLowerCase().includes(search.toLowerCase())
    );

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
                {/* Campo de pesquisa */}
                <div className="mb-6">
                    <input
                        type="text"
                        placeholder="Pesquisar tarefas..."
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
                        {filteredTarefas.length === 0 && (
                            <li className="text-gray-400 text-center">Nenhuma tarefa encontrada.</li>
                        )}
                        {filteredTarefas.map(tarefa => (
                            <li
                                key={tarefa.id}
                                className="bg-gray-700 rounded p-4 flex justify-between items-center shadow cursor-pointer"
                                onClick={() => handleView(tarefa)}
                            >
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={tarefa.checked || false}
                                        className="mr-4 h-6 w-6 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                        onClick={(e) => handleCheckboxClick(e, tarefa.id)}
                                    />
                                    <div>
                                        <h3 className={`font-semibold text-lg ${tarefa.checked ? 'line-through text-gray-500' : ''}`}>{tarefa.title}</h3>
                                        <p className={`text-gray-400 text-sm mt-1 ${tarefa.checked ? 'line-through text-gray-500' : ''}`}>{tarefa.description}</p>
                                    </div>
                                </div>
                                <div className="relative flex items-center">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setShowMenuId(showMenuId === tarefa.id ? null : tarefa.id);
                                        }}
                                        className="p-2 rounded hover:bg-gray-600 focus:outline-none"
                                        aria-label="Mais opções"
                                    >
                                        <MoreVertical size={20} />
                                    </button>
                                    {showMenuId === tarefa.id && (
                                        <div
                                            className="absolute right-0 z-10 w-32 bg-gray-800 border border-gray-700 rounded shadow-lg"
                                            style={{ top: '100%', marginTop: '0.5rem' }}
                                        >
                                            <button
                                                onClick={(e) => {e.stopPropagation();handleEdit(tarefa.id)}}
                                                className="flex items-center w-full px-4 py-2 text-sm hover:bg-gray-700 text-left"
                                            >
                                                <Edit2 className="mr-2" size={18} /> Editar
                                            </button>
                                            <button
                                                onClick={(e) => {e.stopPropagation(); handleDelete(tarefa.id)}}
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