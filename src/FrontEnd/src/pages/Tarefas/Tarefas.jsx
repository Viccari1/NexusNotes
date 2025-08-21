import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import PopupView from '../../components/PopUp_View';
import Item from '../../components/Itens/Item';
import Lista from '../../components/Lista';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const Tarefas = () => {
    const [tarefas, setTarefas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showMenuId, setShowMenuId] = useState(null);
    const [error, setError] = useState('');
    const [selectedTarefa, setSelectedTarefa] = useState(null);
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const [search, setSearch] = useState('');
    const { id } = useParams();
    const navigate = useNavigate();
    const [grupo, setGrupo] = useState('');

    useEffect(() => {
        const fetchGrupo = async () => {
            try {
                const response = await api.get('/api/grupos/get', { params: { id } });
                setGrupo(response.data.grupo || '');
            } catch {
                setGrupo({ title: 'Grupo' });
            }
        };
        fetchGrupo();
    }, [id]);


    useEffect(() => {
        fetchTarefas();
    }, []);

    const fetchTarefas = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await api.get('/api/grupos/tarefas/', {
                params: { id }
            });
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

    const handleCheckboxChange = async (e, tarefa, checked, updateItem) => {
        e.stopPropagation();
        try {
            await api.post('/api/grupos/tarefas/check', { 'taskId': tarefa.id, 'checked': checked });
            updateItem({ ...tarefa, checked });
        } catch (err) {
            setError('Erro ao marcar tarefa como concluída.');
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

    const filteredTarefas = tarefas.filter(tarefa =>
        tarefa.title.toLowerCase().includes(search.toLowerCase()) ||
        (tarefa.description || '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div>
            <Lista
                titulo={
                    <div className="w-full">
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => navigate('/grupos')}
                                className="p-1 rounded hover:bg-gray-600 transition"
                                title="Voltar para Grupos"
                            >
                                <ArrowLeft size={24} />
                            </button>
                            <div className="grid">
                                <span>{grupo.title}</span>
                                <span className="text-gray-400 text-sm">{grupo.description}</span>
                                <span className="text-red-500 text-sm">{error}</span>
                            </div>
                        </div>
                    </div>
                }
                fetchUrl={async () => {
                    const response = await api.get('/api/grupos/tarefas/', {
                        params: { id }
                    });
                    return response.data.tarefas;
                }}
                addUrl={`/grupos/${id}/tarefas/novo`}
                editUrlPrefix={`/grupos/${id}/tarefas/`}
                viewUrlPrefix={null}
                deleteUrl={async (tarefaId) => {
                    await api.delete(`/api/grupos/tarefas/delete`, { params: { id: tarefaId } });
                }}
                itemKey="id"
                renderItemContent={(tarefa, _, updateItem) => (
                    <>
                        <input
                            type="checkbox"
                            checked={tarefa.checked || false}
                            className="mr-4 w-10 h-10 min-w-[2.25rem] min-h-[2.25rem] accent-blue-600"
                            onClick={e => e.stopPropagation()}
                            onChange={e => handleCheckboxChange(e, tarefa, e.target.checked, updateItem)}
                        />
                        <div>
                            <h3 className={`font-semibold text-lg ${tarefa.checked ? 'line-through text-gray-500' : ''}`}>{tarefa.title}</h3>
                            <p className={`text-gray-400 text-sm mt-1 ${tarefa.checked ? 'line-through text-gray-500' : ''}`}>{tarefa.description}</p>
                        </div>
                    </>
                )}
                searchFields={["title", "description"]}
                CardComponent={Item}
                popupComponent={PopupView}
                grid={false}
            />
        </div>
    );
};

export default Tarefas;