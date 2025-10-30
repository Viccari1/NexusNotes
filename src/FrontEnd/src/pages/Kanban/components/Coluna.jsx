import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Droppable, Draggable } from "@hello-pangea/dnd";
import api from "../../../utils/api";
import Cartao from "./Cartao";

const Coluna = ({ coluna, cartoes = [], dragHandleProps, onCartaoDeleted }) => {
    const navigate = useNavigate();

    const handleEditColumn = (id) => {
        navigate(`/kanban/coluna/${id}/editar`);
    };

    return (
        <div
            className="min-w-[300px] max-w-[300px] rounded-lg p-4 shadow flex flex-col"
            style={{ 
                backgroundColor: coluna.bg_color, 
                color: coluna.text_color,
                height: 'calc(100vh - 220px)',
                maxHeight: '600px'
            }}
        >
            {/* Área de drag handle para coluna */}
            <div 
                {...dragHandleProps}
                className="cursor-move mb-2 p-1 rounded hover:bg-black hover:bg-opacity-10 transition-colors flex items-center justify-center flex-shrink-0"
                title="Arrastar coluna"
            >
                <div className="flex space-x-1">
                    <div className="w-1 h-1 bg-gray-400 rounded-full opacity-60"></div>
                    <div className="w-1 h-1 bg-gray-400 rounded-full opacity-60"></div>
                    <div className="w-1 h-1 bg-gray-400 rounded-full opacity-60"></div>
                    <div className="w-1 h-1 bg-gray-400 rounded-full opacity-60"></div>
                    <div className="w-1 h-1 bg-gray-400 rounded-full opacity-60"></div>
                    <div className="w-1 h-1 bg-gray-400 rounded-full opacity-60"></div>
                </div>
            </div>
            
            {/* Cabeçalho da coluna - não draggable */}
            <div onClick={() => handleEditColumn(coluna.id)} className="cursor-pointer mb-4 flex-shrink-0">
                <h2 className="text-xl font-bold mb-2">{coluna.title}</h2>
                <p className="text-sm opacity-80">{coluna.description}</p>
                <hr className="mt-2 opacity-30" />
            </div>
            
            {/* Área de drop para cartões */}
            <div className="flex-1 flex flex-col">
                <Droppable droppableId={coluna.id.toString()} type="card">
                    {(provided, snapshot) => (
                        <div
                            ref={provided.innerRef}
                            {...provided.droppableProps}
                            className={`flex flex-col gap-2 flex-1 p-2 rounded transition-colors ${
                                snapshot.isDraggingOver ? 'bg-blue-500 bg-opacity-20 border-2 border-blue-500 border-dashed' : 'border-2 border-transparent'
                            }`}
                        >
                            {cartoes.map((cartao, index) => (
                                <Cartao 
                                    key={cartao.id} 
                                    cartao={cartao} 
                                    index={index}
                                    onCartaoDeleted={onCartaoDeleted}
                                />
                            ))}
                            {provided.placeholder}
                        </div>
                    )}
                </Droppable>
            </div>
        </div>
    );
};

export default Coluna;