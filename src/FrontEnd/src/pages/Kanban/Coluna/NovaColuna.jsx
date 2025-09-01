import React, { useState } from 'react';
import api from '../../../utils/api';
import { ArrowLeft, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const NovaColuna = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [bgColor, setBgColor] = useState('#FFFFFF');
    const [textColor, setTextColor] = useState('#000000');
    const [cardColor, setCardColor] = useState('#000000');
    const [textCardColor, setTextCardColor] = useState('#FFFFFF');
    const [position, setPosition] = useState(0);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            await api.post('/api/kanban/colunas/create', {
                title,
                description,
                bg_color: bgColor,
                text_color: textColor,
                position,
                card_color: cardColor,
                text_card_color: textCardColor,
            });
            alert('Coluna criada com sucesso!');
            navigate('/kanban');
        } catch (err) {
            setError('Erro ao criar coluna. ' + (err.response ? `${err.response.status}: ${err.response.statusText}` : err.message));
        }
        setSaving(false);
    };

    return (
        <div className="bg-gray-900 text-gray-300 min-h-screen flex flex-col items-center pt-24 pb-24">
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-xl">
                <div className="flex items-center mb-6">
                    <button
                        onClick={() => navigate('/kanban')}
                        className="mr-4 p-2 rounded hover:bg-gray-700 focus:outline-none"
                        aria-label="Voltar"
                    >
                        <ArrowLeft size={22} />
                    </button>
                    <h2 className="text-2xl font-bold">Nova Coluna</h2>
                </div>
                {error && <p className="text-red-500 mb-4">{error}</p>}
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block mb-2 font-semibold" htmlFor="titulo">
                            Título
                        </label>
                        <input
                            id="titulo"
                            type="text"
                            className="w-full px-4 py-2 rounded bg-gray-700 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            maxLength={100}
                            required
                        />
                    </div>
                    <div>
                        <label className="block mb-2 font-semibold" htmlFor="descricao">
                            Descrição
                        </label>
                        <textarea
                            id="descricao"
                            className="w-full px-4 py-2 rounded bg-gray-700 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            rows={3}
                        />
                    </div>
                    <div className="bg-gray-700 p-4 rounded">
                        <h1 className="text-center text-xl mb-2">Cor da Coluna</h1>
                        <hr className="mb-4 text-gray-500" />
                        <div className="flex items-center justify-center gap-6 mb-4 text-center">
                            <div>
                                <label className="block mb-2 font-semibold" htmlFor="bgColor">
                                    Cor de Fundo
                                </label>
                                <input
                                    id="bgColor"
                                    type="color"
                                    className="w-16 h-10 p-1 rounded bg-gray-700 border-0 focus:outline-none"
                                    value={bgColor}
                                    onChange={e => setBgColor(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block mb-2 font-semibold" htmlFor="textColor">
                                    Cor do Texto
                                </label>
                                <input
                                    id="textColor"
                                    type="color"
                                    className="w-16 h-10 p-1 rounded bg-gray-700 border-0 focus:outline-none"
                                    value={textColor}
                                    onChange={e => setTextColor(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="bg-gray-700 p-4 rounded">
                        <h1 className="text-center text-xl mb-2">Cor Padrão dos Cartões</h1>
                        <hr className="mb-4 text-gray-500" />
                        <div className="flex items-center justify-center gap-6 mb-4 text-center">
                            <div>
                                <label className="block mb-2 font-semibold" htmlFor="bgColor">
                                    Cor de Fundo
                                </label>
                                <input
                                    id="bgColor"
                                    type="color"
                                    className="w-16 h-10 p-1 rounded bg-gray-700 border-0 focus:outline-none"
                                    value={cardColor}
                                    onChange={e => setCardColor(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block mb-2 font-semibold" htmlFor="textColor">
                                    Cor do Texto
                                </label>
                                <input
                                    id="textColor"
                                    type="color"
                                    className="w-16 h-10 p-1 rounded bg-gray-700 border-0 focus:outline-none"
                                    value={textCardColor}
                                    onChange={e => setTextCardColor(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
                        >
                            <Save size={20} /> {saving ? 'Salvando...' : 'Salvar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NovaColuna;