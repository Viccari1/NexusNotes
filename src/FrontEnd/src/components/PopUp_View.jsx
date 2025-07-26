import React from 'react';

function PopupView({ isOpen, onClose, noteDetails }) {
    return (
        <div
            className={`popup ${isOpen ? 'open' : ''}`}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                background: 'rgba(0,0,0,0.5)',
                zIndex: 1000,
                display: isOpen ? 'flex' : 'none',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <div
                className="popup-content bg-gray-900 text-gray-300 flex flex-col p-4 min-h-min mx-auto rounded-lg shadow-2xl"
                style={{
                    maxHeight: '85vh',
                    overflowY: 'auto',
                    width: 'auto',
                    minWidth: '470px',
                    maxWidth: '95vw',
                    boxSizing: 'border-box',
                    padding: '1.5rem 2rem',
                }}
            >
                <h1 className="text-xl font-extrabold mb-4 text-center text-white">Detalhes da Nota</h1>
                <div className="flex flex-col space-y-2">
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
                            className="w-full object-contain m-auto rounded mb-2 bg-gray-700"
                            style={{
                                maxHeight: '20vh',
                                objectFit: 'contain',
                            }}
                        />
                    )}
                    {noteDetails.title && (
                        <div className="flex items-center w-full">
                            <strong className="w-1/3 text-gray-400 mt-1 pr-2 text-right">Título:</strong>
                            <div className="w-2/3 flex items-center">
                                <textarea
                                    className="text-gray-200 bg-transparent border-none focus:ring-0 resize-none w-full"
                                    value={noteDetails.title}
                                    readOnly
                                    rows={1}
                                    style={{
                                        minHeight: '1.5rem',
                                        fontSize: '1.05rem',
                                        overflow: 'hidden',
                                        marginLeft: '0.5rem',
                                    }}
                                />
                            </div>
                        </div>
                    )}
                    {noteDetails.description && (
                        <div className="flex items-center w-full">
                            <strong className="w-1/3 text-gray-400 mt-1 pr-2 text-right">Descrição:</strong>
                            <div className="w-2/3 flex items-center">
                                <textarea
                                    className="text-gray-200 bg-transparent border-none focus:ring-0 resize-none w-full"
                                    value={noteDetails.description}
                                    readOnly
                                    rows={Math.min(5, noteDetails.description.split('\n').length)}
                                    style={{
                                        minHeight: '7.0rem',
                                        minWidth: '15rem',
                                        fontSize: '1.05rem',
                                        overflow: 'auto',
                                        marginLeft: '0.5rem',
                                    }}
                                />
                            </div>
                        </div>
                    )}
                    {noteDetails.text && (
                        <div className="flex items-center w-full">
                            <strong className="w-1/3 text-gray-400 mt-1 pr-2 text-right">Conteúdo:</strong>
                            <div className="w-2/3 flex items-center">
                                <textarea
                                    className="text-gray-200 bg-transparent border-none focus:ring-0 resize-none w-full"
                                    value={noteDetails.text}
                                    readOnly
                                    rows={Math.min(5, noteDetails.text.split('\n').length)}
                                    style={{
                                        minHeight: '7rem',
                                        minWidth: '15rem',
                                        fontSize: '1.05rem',
                                        overflow: 'auto',
                                        marginLeft: '0.5rem',
                                    }}
                                />
                            </div>
                        </div>
                    )}
                    {noteDetails.problema_id && (
                        <div className="flex items-center w-full">
                            <strong className="w-1/3 text-gray-400 mt-1 pr-2 text-right">ID do problema:</strong>
                            <div className="w-2/3 flex items-center">
                                <textarea
                                    className="text-gray-200 bg-transparent border-none focus:ring-0 resize-none w-full"
                                    value={noteDetails.problema_id}
                                    readOnly
                                    rows={1}
                                    style={{
                                        minHeight: '1.5rem',
                                        fontSize: '1.05rem',
                                        overflow: 'hidden',
                                        marginLeft: '0.5rem',
                                    }}
                                />
                            </div>
                        </div>
                    )}
                    {noteDetails.to_do && (
                        <div className="flex items-center w-full">
                            <strong className="w-1/3 text-gray-400 mt-1 pr-2 text-right">O que fazer:</strong>
                            <div className="w-2/3 flex items-center">
                                <textarea
                                    className="text-gray-200 bg-transparent border-none focus:ring-0 resize-none w-full"
                                    value={noteDetails.to_do}
                                    readOnly
                                    rows={Math.min(3, noteDetails.to_do.split('\n').length)}
                                    style={{
                                        minHeight: '2.5rem',
                                        fontSize: '1.05rem',
                                        overflow: 'hidden',
                                        marginLeft: '0.5rem',
                                    }}
                                />
                            </div>
                        </div>
                    )}
                    {noteDetails.owner && (
                        <div className="flex items-center w-full">
                            <strong className="w-1/3 text-gray-400 mt-1 pr-2 text-right">Dono:</strong>
                            <div className="w-2/3 flex items-center">
                                <textarea
                                    className="text-gray-200 bg-transparent border-none focus:ring-0 resize-none w-full"
                                    value={noteDetails.owner.username}
                                    readOnly
                                    rows={1}
                                    style={{
                                        minHeight: '1.5rem',
                                        fontSize: '1.05rem',
                                        overflow: 'hidden',
                                        marginLeft: '0.5rem',
                                    }}
                                />
                            </div>
                        </div>
                    )}
                    {noteDetails.create_date && (
                        <div className="flex items-center w-full">
                            <strong className="w-1/3 text-gray-400 mt-1 pr-2 text-right">Criada em:</strong>
                            <div className="w-2/3 flex items-center">
                                <textarea
                                    className="text-gray-200 bg-transparent border-none focus:ring-0 resize-none w-full"
                                    value={noteDetails.create_date}
                                    readOnly
                                    rows={1}
                                    style={{
                                        minHeight: '1.5rem',
                                        fontSize: '1.05rem',
                                        overflow: 'hidden',
                                        marginLeft: '0.5rem',
                                    }}
                                />
                            </div>
                        </div>
                    )}
                    {noteDetails.last_edition_date && (
                        <div className="flex items-center w-full">
                            <strong className="w-1/3 text-gray-400 mt-1 pr-2 text-right">Atualizada em:</strong>
                            <div className="w-2/3 flex items-center">
                                <textarea
                                    className="text-gray-200 bg-transparent border-none focus:ring-0 resize-none w-full"
                                    value={noteDetails.last_edition_date}
                                    readOnly
                                    rows={1}
                                    style={{
                                        minHeight: '1.5rem',
                                        fontSize: '1.05rem',
                                        overflow: 'hidden',
                                        marginLeft: '0.5rem',
                                    }}
                                />
                            </div>
                        </div>
                    )}
                </div>
                <button
                    className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition duration-300 self-end"
                    onClick={onClose}
                >
                    Fechar
                </button>
            </div>
        </div>
    );
}

export default PopupView;
