import React from 'react';

function PopupView({ isOpen, onClose, noteDetails }) {
    return (
        <div className={`popup ${isOpen ? 'open' : ''}`}>
            <div className="popup-content bg-gray-900 text-gray-300 flex flex-col p-6 w-2/3 min-h-min max-w-lg mx-auto rounded-lg shadow-2xl">
                <h1 className="text-2xl font-extrabold mb-6 text-center text-white">Detalhes da Nota</h1>
                <div className="flex flex-col space-y-4">
                    {noteDetails.image && (
                        <img
                            src={
                                (() => {
                                    const baseUrl = import.meta.env.VITE_API_URL.replace(/\/$/, '');
                                    const imagePath = noteDetails.image.startsWith('/') ? noteDetails.image : `/${noteDetails.image}`;
                                    return `${baseUrl}${imagePath}`;
                                })()
                            }
                            alt={noteDetails.title}
                            className="w-full h-1/2 object-cover m-auto rounded mb-4 bg-gray-700"
                        />
                    )}
                    {noteDetails.title && (
                        <div className="flex items-center">
                            <strong className="w-1/3 text-gray-400">Título:</strong>
                            <span className="w-2/3 text-gray-200">{noteDetails.title}</span>
                        </div>
                    )}
                    {noteDetails.description && (
                        <div className="flex items-center">
                            <strong className="w-1/3 text-gray-400">Descrição:</strong>
                            <span className="w-2/3 text-gray-200">{noteDetails.description}</span>
                        </div>
                    )}
                    {noteDetails.text && (
                        <div className="flex items-center">
                            <strong className="w-1/3 text-gray-400">Conteúdo:</strong>
                            <span className="w-2/3 text-gray-200">{noteDetails.text}</span>
                        </div>
                    )}
                    {noteDetails.problema_id && (
                        <div className="flex items-center">
                            <strong className="w-1/3 text-gray-400">ID do problema:</strong>
                            <span className="w-2/3 text-gray-200">{noteDetails.problema_id}</span>
                        </div>
                    )}
                    {noteDetails.to_do && (
                        <div className="flex items-center">
                            <strong className="w-1/3 text-gray-400">O que fazer:</strong>
                            <span className="w-2/3 text-gray-200">{noteDetails.to_do}</span>
                        </div>
                    )}
                    {noteDetails.owner && (
                        <div className="flex items-center">
                            <strong className="w-1/3 text-gray-400">Dono:</strong>
                            <span className="w-2/3 text-gray-200">{noteDetails.owner}</span>
                        </div>
                    )}
                    {noteDetails.create_date && (
                        <div className="flex items-center">
                            <strong className="w-1/3 text-gray-400">Criada em:</strong>
                            <span className="w-2/3 text-gray-200">{noteDetails.create_date}</span>
                        </div>
                    )}
                    {noteDetails.last_edition_date && (
                        <div className="flex items-center">
                            <strong className="w-1/3 text-gray-400">Atualizada em:</strong>
                            <span className="w-2/3 text-gray-200">{noteDetails.last_edition_date}</span>
                        </div>
                    )}
                </div>
                <button
                    className="mt-6 bg-red-600 text-white px-5 py-3 rounded-lg hover:bg-red-700 transition duration-300"
                    onClick={onClose}
                >
                    Fechar
                </button>
            </div>
        </div>
    );
}

export default PopupView;
