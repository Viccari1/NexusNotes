import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const DetalhesProblemas = ({ problema }) => {
    const navigate = useNavigate();

    if (!problema) {
        return (
            <div className="text-center py-8 text-gray-400">
                Nenhum problema selecionado.
            </div>
        );
    }

    // Get image URL if exists
    let imageUrl = null;
    if (problema.image) {
        const baseUrl = import.meta.env.VITE_API_URL.replace(/\/$/, '');
        const imagePath = problema.image.startsWith('/') ? problema.image : `/${problema.image}`;
        imageUrl = `${baseUrl}${imagePath}`;
    }

    return (
        <div className="bg-gray-800 min-w-10/12 mt-4 p-8 rounded-2xl shadow-2xl w-full max-w-xl mx-auto flex flex-col items-center">
            {console.log(problema)}
            <button
                onClick={() => navigate('/catalogo')}
                className="self-start mb-6 text-gray-300 hover:text-white flex items-center transition-colors"
                aria-label="Voltar"
            >
                <ArrowLeft className="w-6 h-6 mr-2" />
                <span className="font-medium">Voltar</span>
            </button>
            <h2 className="text-3xl font-extrabold mb-2 text-center text-white">{problema.title}</h2>
            <div className="flex flex-col md:flex-row gap-6 w-full mt-4">
                <div className="flex-1 flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-400">ID:</span>
                        <span className="text-gray-200">{problema.id}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-400">Criado por:</span>
                        <span className="text-gray-200">{problema.owner?.username || '-'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-400">Criado em:</span>
                        <span className="text-gray-200">{problema.create_date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-400">Última edição:</span>
                        <span className="text-gray-200">{problema.last_edition_date}</span>
                    </div>
                </div>
                <div className="flex-1 flex flex-col items-center">
                    <span className="font-semibold text-gray-400 mb-1">Imagem:</span>
                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt="Imagem do problema"
                            className="mt-1 max-h-48 rounded-lg shadow-md object-contain bg-gray-800"
                        />
                    ) : (
                        <span className="text-gray-500 italic">Nenhuma imagem</span>
                    )}
                </div>
            </div>
            <div className="w-full mt-8">
                <span className="font-semibold text-gray-100">Descrição:</span>
                <div className="mt-2 p-4 bg-gray-700 rounded-lg text-gray-100 text-justify whitespace-pre-line shadow-inner">
                    {problema.description}
                </div>
            </div>
        </div>
    );
};

export default DetalhesProblemas;