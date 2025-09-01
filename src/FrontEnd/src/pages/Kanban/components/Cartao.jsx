import React, { useState } from 'react';
import { Draggable } from "@hello-pangea/dnd";
import { MoreVertical, Edit, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../../utils/api';

const Cartao = ({ cartao, index, onCartaoDeleted }) => {
    const navigate = useNavigate();
    const [showMenu, setShowMenu] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDoubleClick = () => {
        navigate(`/kanban/cartao/${cartao.id}/editar`);
    };

    const handleEditClick = (e) => {
        e.stopPropagation();
        setShowMenu(false);
        navigate(`/kanban/cartao/${cartao.id}/editar`);
    };

    const handleDeleteClick = async (e) => {
        e.stopPropagation();
        setShowMenu(false);
        
        if (window.confirm('Tem certeza que deseja excluir este cartão?')) {
            setIsDeleting(true);
            try {
                await api.delete(`/api/kanban/cards/delete`, { params: { id: cartao.id } });
                if (onCartaoDeleted) {
                    onCartaoDeleted(cartao.id);
                }
            } catch (err) {
                alert('Erro ao excluir cartão: ' + (err.response ? `${err.response.status}: ${err.response.statusText}` : err.message));
            }
            setIsDeleting(false);
        }
    };

    const handleMenuClick = (e) => {
        e.stopPropagation();
        setShowMenu(!showMenu);
    };

    return (
        <Draggable 
            draggableId={`card-${cartao.id}`}
            index={index}
            type="card"
        >
            {(provided, snapshot) => (
                <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={`relative group rounded p-4 cursor-move transition-all duration-200 ${
                        snapshot.isDragging ? 'shadow-lg rotate-3 z-50' : 'hover:shadow-md'
                    } ${isDeleting ? 'opacity-50' : ''}`}
                    style={{ 
                        color: cartao.text_color,
                        backgroundColor: cartao.card_color,
                        ...provided.draggableProps.style
                    }}
                    onDoubleClick={handleDoubleClick}
                >
                    <div className="flex justify-between items-start">
                        <div className="flex-1 pr-2">
                            <h3 className="font-medium text-sm leading-tight">
                                {cartao.title}
                            </h3>
                            {cartao.description && (
                                <p className="text-xs opacity-75 mt-1" style={{
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden'
                                }}>
                                    {cartao.description}
                                </p>
                            )}
                            {cartao.priority > 0 && (
                                <div className="mt-2">
                                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                                        cartao.priority === 1 ? 'bg-yellow-500 text-yellow-900' :
                                        cartao.priority === 2 ? 'bg-orange-500 text-orange-900' :
                                        cartao.priority === 3 ? 'bg-red-500 text-red-900' :
                                        'bg-gray-500 text-gray-900'
                                    }`}>
                                        {cartao.priority === 1 ? 'Normal' :
                                         cartao.priority === 2 ? 'Alta' :
                                         cartao.priority === 3 ? 'Urgente' : 'Baixa'}
                                    </span>
                                </div>
                            )}
                        </div>
                        
                        <div className="relative">
                            <button
                                onClick={handleMenuClick}
                                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-black hover:bg-opacity-20"
                                disabled={isDeleting}
                            >
                                <MoreVertical size={14} />
                            </button>
                            
                            {showMenu && (
                                <div className="absolute right-0 top-8 bg-gray-800 border border-gray-600 rounded-md shadow-lg z-50 min-w-[120px]">
                                    <button
                                        onClick={handleEditClick}
                                        className="flex items-center gap-2 w-full px-3 py-2 text-sm text-gray-200 hover:bg-gray-700 transition-colors"
                                    >
                                        <Edit size={14} />
                                        Editar
                                    </button>
                                    <button
                                        onClick={handleDeleteClick}
                                        className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-400 hover:bg-gray-700 transition-colors"
                                    >
                                        <Trash2 size={14} />
                                        Excluir
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                    
                    {/* Overlay para fechar menu quando clicar fora */}
                    {showMenu && (
                        <div 
                            className="fixed inset-0 z-40" 
                            onClick={() => setShowMenu(false)}
                        />
                    )}
                </div>
            )}
        </Draggable>
    );
};

export default Cartao;