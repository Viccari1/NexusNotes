import React from 'react';
import { MoreVertical, Edit2, Trash2 } from 'lucide-react';
import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';


const Item = ({
    item,
    onView,
    onEdit,
    onDelete,
    showMenuId,
    setShowMenuId,
    children,
    extraRightContent
}) => {
    const { decodedToken } = useContext(AuthContext);
    return (
        <li
            className="bg-gray-700 rounded p-4 flex justify-between items-center shadow cursor-pointer"
            onClick={(e) => {
                e.stopPropagation();
                onView(item);
            }}
        >
            <div className="flex items-center">
                {children}
            </div>
            <div className="relative flex items-center">
                {extraRightContent}
                {(!item.owner || decodedToken.user_id === item.owner.id) && (
                    <button
                        onClick={e => {
                            e.stopPropagation();
                            setShowMenuId(showMenuId === item.id ? null : item.id);
                        }}
                        className="p-2 rounded hover:bg-gray-600 focus:outline-none"
                        aria-label="Mais opções"
                    >
                        <MoreVertical size={20} />
                    </button>
                )}
                {showMenuId === item.id && (
                    <div
                        className="absolute right-0 z-10 w-32 bg-gray-800 border border-gray-700 rounded shadow-lg"
                        style={{ top: '100%', marginTop: '0.5rem' }}
                    >
                        <button
                            onClick={e => { e.stopPropagation(); onEdit(item.id); }}
                            className="flex items-center w-full px-4 py-2 text-sm hover:bg-gray-700 text-left"
                        >
                            <Edit2 className="mr-2" size={18} /> Editar
                        </button>
                        <button
                            onClick={e => { e.stopPropagation(); onDelete(item.id); }}
                            className="flex items-center w-full px-4 py-2 text-sm hover:bg-gray-700 text-left text-red-400"
                        >
                            <Trash2 className="mr-2" size={18} /> Excluir
                        </button>
                    </div>
                )}
            </div>
        </li>
    );
};

export default Item;
