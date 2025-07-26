import React from 'react';
import { MoreVertical, Edit2, Trash2 } from 'lucide-react';
import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';

const Card = ({
    problema,
    imagemUrl,
    onView,
    onEdit,
    onDelete,
    showMenu,
    setShowMenuId,
    showMenuId
}) => {
    const { decodedToken } = useContext(AuthContext);

    return (
        <div
            className="bg-gray-700 h-120 rounded-lg shadow-lg overflow-hidden flex flex-col cursor-pointer hover:shadow-xl transition-shadow duration-200"
            onClick={() => onView(problema)}
        >
            <img
                src={imagemUrl}
                alt={problema.title}
                className="w-full h-40 object-cover bg-gray-800"
            />
            <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                    <h3 className="font-semibold text-lg mb-2">{problema.title}</h3>
                    <p className="text-gray-400 text-sm mb-4">{problema.description}</p>
                </div>
                <div className="relative flex items-center justify-end">
                    {decodedToken?.user_id === problema.owner.id && (
                        <button
                            onClick={e => {
                                e.stopPropagation();
                                setShowMenuId(showMenuId === problema.id ? null : problema.id);
                            }}
                        className="p-2 rounded hover:bg-gray-600 focus:outline-none"
                        aria-label="Mais opções"
                    >
                        <MoreVertical size={20} />
                    </button>
                    )}
                    {showMenu && (
                        <div className="absolute right-10 mt-2 w-32 bg-gray-800 border border-gray-700 rounded shadow-lg z-10">
                            <button
                                onClick={(e) =>{e.stopPropagation(); onEdit(problema.id)}}
                                className="flex items-center w-full px-4 py-2 text-sm hover:bg-gray-700 text-left"
                            >
                                <Edit2 className="mr-2" size={18} /> Editar
                            </button>
                            <button
                                onClick={(e) =>{e.stopPropagation(); onDelete(problema.id)}}
                                className="flex items-center w-full px-4 py-2 text-sm hover:bg-gray-700 text-left text-red-400"
                            >
                                <Trash2 className="mr-2" size={18} /> Excluir
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Card;