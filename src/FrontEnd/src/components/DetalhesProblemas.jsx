import React from 'react';

const DetalhesProblemas = ({ problema }) => {
    console.log('DetalhesProblemas', problema);
    if (!problema) {
        return (
            <div className="text-center py-8 text-gray-400">
                Nenhum problema selecionado.
            </div>
        );
    }

    return (
        <div className="bg-gray-800 min-w-10/12 p-8 rounded-lg shadow-lg w-full max-w-xl mx-auto flex flex-col items-center">
            <h2 className="text-2xl font-bold mb-4 text-center">{problema.title}</h2>
            <div className="mb-4 text-center w-full">
                <span className="font-semibold">ID:</span> {problema.id}
            </div>
            <div className="mb-4 text-center w-full">
                <span className="font-semibold">Descrição:</span>
                <p className="mt-1 text-gray-300">{problema.description}</p>
            </div>
            <div className="mb-4 text-center w-full">
                <span className="font-semibold">Criado em:</span> {problema.create_date}
            </div>
            <div className="mb-4 text-center w-full">
                <span className="font-semibold">Última edição:</span> {problema.last_edition_date}
            </div>
            <div className="mb-4 text-center w-full flex flex-col items-center">
                <span className="font-semibold">Imagem:</span>
                {problema.image ? (
                    (() => {
                        const baseUrl = import.meta.env.VITE_API_URL.replace(/\/$/, '');
                        const imagePath = problema.image.startsWith('/') ? problema.image : `/${problema.image}`;
                        const imageUrl = `${baseUrl}${imagePath}`;
                        return (
                            <img
                                src={imageUrl}
                                alt="Imagem do problema"
                                className="mt-2 max-h-64 rounded border border-gray-700 mx-auto"
                            />
                        );
                    })()
                ) : (
                    <span className="ml-2 text-gray-400">Nenhuma imagem</span>
                )}
            </div>
        </div>
    );
};

export default DetalhesProblemas;