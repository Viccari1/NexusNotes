import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import api from "../../utils/api";
import Coluna from "./components/Coluna";


const Kanban = () => {
    const navigate = useNavigate();
    const [columns, setColumns] = useState([]);
    const [cartoes, setCartoes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const [columnsResponse, cartoesResponse] = await Promise.all([
                    api.get('/api/kanban/colunas'),
                    api.get('/api/kanban/cards')
                ]);
                setColumns(columnsResponse.data.colunas);
                setCartoes(cartoesResponse.data.cards);
            } catch (err) {
                alert("Erro ao carregar dados do Kanban");
            }
            setLoading(false);
        };
        fetchData();
    }, []);

    const handleDragEnd = async (result) => {
        const { destination, source, draggableId, type } = result;

        // Se não há destino, cancela
        if (!destination) {
            return;
        }

        // Se não houve mudança, cancela
        if (
            destination.droppableId === source.droppableId &&
            destination.index === source.index
        ) {
            return;
        }

        if (type === 'column') {
            // Movimento de coluna
            const columnId = parseInt(draggableId.replace('column-', ''));
            const oldPosition = source.index;
            const newPosition = destination.index;
            
            console.log('Moving column:', columnId, 'from', oldPosition, 'to', newPosition);
            
            // Atualiza o estado local primeiro
            const sortedColumns = [...columns].sort((a, b) => a.position - b.position);
            const newColumns = Array.from(sortedColumns);
            const [movedColumn] = newColumns.splice(oldPosition, 1);
            newColumns.splice(newPosition, 0, movedColumn);
            
            // Atualiza as posições
            const updatedColumns = newColumns.map((col, idx) => ({
                ...col,
                position: idx
            }));
            
            setColumns(updatedColumns);

            // Faz a chamada para a API
            try {
                await api.post('/api/kanban/columns/move', {
                    column_id: columnId,
                    new_position: newPosition
                });
            } catch (error) {
                console.error('Erro ao mover coluna:', error);
                // Reverte o estado em caso de erro
                setColumns(columns);
                alert('Erro ao mover coluna. Tente novamente.');
            }
        } else if (type === 'card' || !type) {
            // Movimento de cartão (type pode ser undefined em alguns casos)
            const cardId = parseInt(draggableId.replace('card-', ''));
            const newColumnId = parseInt(destination.droppableId);
            const newPosition = destination.index;
            
            
            // Atualização visual otimista mais simples e correta
            const oldColumnId = parseInt(source.droppableId);
            
            // Encontra o cartão que está sendo movido
            const cardToMove = cartoes.find(c => c.id === cardId);
            if (!cardToMove) return;
            
            // Encontra as cores da nova coluna
            const newColumn = columns.find(col => col.id === newColumnId);
            const newCardColors = newColumn ? {
                card_color: newColumn.card_color,
                text_color: newColumn.text_card_color
            } : {
                card_color: cardToMove.card_color,
                text_color: cardToMove.text_color
            };
            
            // Atualiza visualmente usando a mesma lógica do @hello-pangea/dnd
            let updatedCartoes = [...cartoes];
            
            // Remove o cartão da posição original
            updatedCartoes = updatedCartoes.filter(c => c.id !== cardId);
            
            // Filtra e ordena cartões das colunas afetadas
            const sourceCards = updatedCartoes
                .filter(c => c.column_id === oldColumnId)
                .sort((a, b) => (a.position || 0) - (b.position || 0));
            
            const destCards = oldColumnId === newColumnId ? sourceCards : updatedCartoes
                .filter(c => c.column_id === newColumnId)
                .sort((a, b) => (a.position || 0) - (b.position || 0));
            
            // Insere o cartão na nova posição com as cores da nova coluna
            const targetCards = oldColumnId === newColumnId ? sourceCards : destCards;
            targetCards.splice(newPosition, 0, {
                ...cardToMove,
                column_id: newColumnId,
                position: newPosition,
                ...newCardColors // Aplica as cores da nova coluna
            });
            
            // Reconstrói o array completo sem duplicações
            const finalCartoes = updatedCartoes.filter(c => 
                c.column_id !== oldColumnId && c.column_id !== newColumnId
            );
            
            // Adiciona cartões da coluna origem com posições atualizadas
            sourceCards.forEach((card, index) => {
                if (card.id !== cardId) { // Evita duplicação
                    finalCartoes.push({ ...card, position: index });
                }
            });
            
            // Adiciona cartões da coluna destino com posições atualizadas (se diferente)
            if (oldColumnId !== newColumnId) {
                targetCards.forEach((card, index) => {
                    finalCartoes.push({ ...card, column_id: newColumnId, position: index });
                });
            } else {
                // Se mesma coluna, os cartões já foram processados acima incluindo o movido
                targetCards.forEach((card, index) => {
                    if (card.id === cardId) {
                        finalCartoes.push({ ...card, position: index });
                    }
                });
            }
            
            setCartoes(finalCartoes);
            
            // Faz a chamada para a API
            try {
                await api.post('/api/kanban/cards/move', {
                    card_id: cardId,
                    column_id: newColumnId,
                    new_position: newPosition
                });
                
            } catch (error) {
                console.error('Erro ao mover cartão:', error);
                alert('Erro ao mover cartão. Tente novamente.');
                
                // Recarrega dados apenas em caso de erro
                try {
                    const cartoesResponse = await api.get('/api/kanban/cards');
                    setCartoes(cartoesResponse.data.cards);
                } catch (reloadError) {
                    console.error('Erro ao recarregar cartões:', reloadError);
                }
            }
        } else {
            // Tipo não reconhecido
            console.warn('Tipo de drag não reconhecido:', type);
        }
    };

    const handleNewColumn = () => {
        navigate("/kanban/coluna/nova");
    };

    const handleEditColumn = (id) => {
        navigate(`/kanban/coluna/${id}/editar`);
    };

    const handleCartaoDeleted = (cartaoId) => {
        setCartoes(prevCartoes => prevCartoes.filter(cartao => cartao.id !== cartaoId));
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-[80vh] text-slate-200">
                Carregando...
            </div>
        );
    }

    return (
        <DragDropContext onDragEnd={handleDragEnd}>
            <div className="flex flex-col h-[calc(100vh-120px)] bg-gradient-to-br from-slate-800 to-slate-700">
                <div className="p-8 pb-4 flex gap-4 flex-shrink-0">
                    <button
                        onClick={handleNewColumn}
                        className="bg-green-600 text-slate-100 rounded-lg px-5 py-2 font-semibold text-lg shadow transition hover:bg-green-700"
                    >
                        Nova coluna
                    </button>
                    {console.log(columns)}
                    {columns.length > 0 && (
                        <button
                            onClick={() => navigate('/kanban/cartao/novo')}
                            className="bg-blue-600 text-slate-100 rounded-lg px-5 py-2 font-semibold text-lg shadow transition hover:bg-blue-700"
                        >
                            Nova tarefa
                        </button>
                    )}
                </div>
                <div className="flex-1 px-8 pb-8 overflow-hidden">
                    <Droppable droppableId="columns" direction="horizontal" type="column">
                        {(provided) => (
                            <div 
                                {...provided.droppableProps}
                                ref={provided.innerRef}
                                className="flex gap-6 h-full overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-blue-600 scrollbar-track-slate-800"
                            >
                            {columns
                                .slice()
                                .sort((a, b) => a.position - b.position)
                                .map((coluna, index) => (
                                    <Draggable 
                                        key={coluna.id} 
                                        draggableId={`column-${coluna.id}`} 
                                        index={index}
                                        type="column"
                                    >
                                        {(provided, snapshot) => (
                                            <div
                                                ref={provided.innerRef}
                                                {...provided.draggableProps}
                                                className={`transition-transform ${
                                                    snapshot.isDragging ? 'rotate-2 shadow-2xl' : ''
                                                }`}
                                                style={provided.draggableProps.style}
                                            >
                                                <Coluna 
                                                    coluna={coluna} 
                                                    cartoes={cartoes
                                                        .filter(cartao => cartao.column_id === coluna.id)
                                                        .sort((a, b) => (a.position || 0) - (b.position || 0))
                                                    }
                                                    dragHandleProps={provided.dragHandleProps}
                                                    onCartaoDeleted={handleCartaoDeleted}
                                                />
                                            </div>
                                        )}
                                    </Draggable>
                                ))}
                            {provided.placeholder}
                        </div>
                    )}
                </Droppable>
                </div>
            </div>
        </DragDropContext>
    );
};

export default Kanban;
