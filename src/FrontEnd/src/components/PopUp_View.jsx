import React from 'react';

function PopupView({ isOpen, onClose, noteDetails }) {
    return (
        <div
            className={`fixed top-0 left-0 w-screen h-screen bg-black bg-opacity-50 z-[1000] flex items-center justify-center ${isOpen ? '' : 'hidden'}`}
        >
            <div
                className="popup-content bg-gray-900 text-gray-300 flex flex-col p-6 min-h-min mx-auto rounded-lg shadow-2xl max-h-[85vh] overflow-y-auto min-w-[470px] max-w-[95vw] box-border"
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
                            className="w-full object-contain m-auto rounded mb-2 bg-gray-700 max-h-[20vh]"
                        />
                    )}
                    {noteDetails.title && (
                        <div className="flex items-center w-full">
                            <strong className="w-1/3 text-gray-400 mt-1 pr-2 text-right">Título:</strong>
                            <div className="w-2/3 flex items-center">
                                <textarea
                                    className="text-gray-200 bg-transparent border-none focus:ring-0 resize-none w-full min-h-[1.5rem] text-[1.05rem] overflow-hidden ml-2"
                                    value={noteDetails.title}
                                    readOnly
                                    rows={1}
                                />
                            </div>
                        </div>
                    )}
                    {noteDetails.description && (
                        <div className="flex items-center w-full">
                            <strong className="w-1/3 text-gray-400 mt-1 pr-2 text-right">Descrição:</strong>
                            <div className="w-2/3 flex items-center">
                                <textarea
                                    className="text-gray-200 bg-transparent border-none focus:ring-0 resize-none w-full min-h-[7rem] min-w-[15rem] text-[1.05rem] overflow-auto ml-2"
                                    value={noteDetails.description}
                                    readOnly
                                    rows={Math.min(5, noteDetails.description.split('\n').length)}
                                />
                            </div>
                        </div>
                    )}
                    {noteDetails.text && (
                        <div className="flex items-center w-full">
                            <strong className="w-1/3 text-gray-400 mt-1 pr-2 text-right">Conteúdo:</strong>
                            <div className="w-2/3 flex items-center">
                                <textarea
                                    className="text-gray-200 bg-transparent border-none focus:ring-0 resize-none w-full min-h-[7rem] min-w-[15rem] text-[1.05rem] overflow-auto ml-2"
                                    value={noteDetails.text}
                                    readOnly
                                    rows={Math.min(5, noteDetails.text.split('\n').length)}
                                />
                            </div>
                        </div>
                    )}
                    {noteDetails.problema_id && (
                        <div className="flex items-center w-full">
                            <strong className="w-1/3 text-gray-400 mt-1 pr-2 text-right">ID do problema:</strong>
                            <div className="w-2/3 flex items-center">
                                <textarea
                                    className="text-gray-200 bg-transparent border-none focus:ring-0 resize-none w-full min-h-[1.5rem] text-[1.05rem] overflow-hidden ml-2"
                                    value={noteDetails.problema_id}
                                    readOnly
                                    rows={1}
                                />
                            </div>
                        </div>
                    )}
                    {noteDetails.to_do && (
                        <div className="flex items-center w-full">
                            <strong className="w-1/3 text-gray-400 mt-1 pr-2 text-right">O que fazer:</strong>
                            <div className="w-2/3 flex items-center">
                                <textarea
                                    className="text-gray-200 bg-transparent border-none focus:ring-0 resize-none w-full min-h-[2.5rem] text-[1.05rem] overflow-auto ml-2"
                                    value={noteDetails.to_do}
                                    readOnly
                                    rows={5}
                                />
                            </div>
                        </div>
                    )}
                    {noteDetails.owner && (
                        <div className="flex items-center w-full">
                            <strong className="w-1/3 text-gray-400 mt-1 pr-2 text-right">Dono:</strong>
                            <div className="w-2/3 flex items-center">
                                <textarea
                                    className="text-gray-200 bg-transparent border-none focus:ring-0 resize-none w-full min-h-[1.5rem] text-[1.05rem] overflow-hidden ml-2"
                                    value={noteDetails.owner.username}
                                    readOnly
                                    rows={1}
                                />
                            </div>
                        </div>
                    )}
                    {noteDetails.create_date && (
                        <div className="flex items-center w-full">
                            <strong className="w-1/3 text-gray-400 mt-1 pr-2 text-right">Criada em:</strong>
                            <div className="w-2/3 flex items-center">
                                <textarea
                                    className="text-gray-200 bg-transparent border-none focus:ring-0 resize-none w-full min-h-[1.5rem] text-[1.05rem] overflow-hidden ml-2"
                                    value={noteDetails.create_date}
                                    readOnly
                                    rows={1}
                                />
                            </div>
                        </div>
                    )}
                    {noteDetails.last_edition_date && (
                        <div className="flex items-center w-full">
                            <strong className="w-1/3 text-gray-400 mt-1 pr-2 text-right">Atualizada em:</strong>
                            <div className="w-2/3 flex items-center">
                                <textarea
                                    className="text-gray-200 bg-transparent border-none focus:ring-0 resize-none w-full min-h-[1.5rem] text-[1.05rem] overflow-hidden ml-2"
                                    value={noteDetails.last_edition_date}
                                    readOnly
                                    rows={1}
                                />
                            </div>
                        </div>
                    )}
                    {noteDetails.link_document && (
                        <div className="flex items-center w-full">
                            <strong className="w-1/3 text-gray-400 mt-1 pr-2 text-right">Link do Documento:</strong>
                            <div className="w-2/3 flex items-center">
                                <textarea
                                    className="text-gray-200 bg-transparent border-none focus:ring-0 resize-none w-full min-h-[1.5rem] text-[1.05rem] overflow-auto ml-2"
                                    value={noteDetails.link_document}
                                    readOnly
                                    rows={3}
                                />
                            </div>
                        </div>
                    )}
                    {noteDetails.link_video && (
                        <div className="flex items-center w-full">
                            <strong className="w-1/3 text-gray-400 mt-1 pr-2 text-right">Link do Vídeo:</strong>
                            <div className="w-2/3 flex items-center">
                                <textarea
                                    className="text-gray-200 bg-transparent border-none focus:ring-0 resize-none w-full min-h-[1.5rem] text-[1.05rem] overflow-auto ml-2"
                                    value={noteDetails.link_video}
                                    readOnly
                                    rows={2}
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
