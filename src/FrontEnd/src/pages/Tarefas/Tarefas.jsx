import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import PopupView from '../../components/PopUp_View';
import Item from '../../components/Itens/Item';
import Lista from '../../components/Lista';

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

    // Função para atualizar o checkbox de forma reativa
    const handleCheckboxChange = async (e, tarefa, checked, updateItem) => {
        e.stopPropagation();
        try {
            await api.post('/api/tarefas/check', { id: tarefa.id, checked });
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

    // Filtra as tarefas pelo campo de pesquisa
    const filteredTarefas = tarefas.filter(tarefa =>
        tarefa.title.toLowerCase().includes(search.toLowerCase()) ||
        (tarefa.description || '').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <Lista
            titulo="Minhas Tarefas"
            fetchUrl={async () => {
                const response = await api.get('/api/tarefas/');
                return response.data.tarefas;
            }}
            addUrl="/tarefas/nova"
            editUrlPrefix="/tarefas/"
            viewUrlPrefix={null}
            deleteUrl={async (id) => {
                await api.delete(`/api/tarefas/delete`, { params: { id } });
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
    );
};

export default Tarefas;