import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';

const Lista = ({
    titulo,
    fetchUrl,
    addUrl,
    editUrlPrefix,
    viewUrlPrefix,
    deleteUrl,
    itemKey = 'id',
    renderItemContent,
    searchFields = [],
    CardComponent,
    popupComponent: PopupComponent,
    imageField,
    imageBaseUrl,
    grid = false,
}) => {
    const [itens, setItens] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showMenuId, setShowMenuId] = useState(null);
    const [error, setError] = useState('');
    const [selectedItem, setSelectedItem] = useState(null);
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchItens();
        // eslint-disable-next-line
    }, []);

    const fetchItens = async () => {
        setLoading(true);
        setError('');
        try {
            const response = await fetchUrl();
            setItens(response);
        } catch (err) {
            setError('Erro ao carregar itens.');
        }
        setLoading(false);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Tem certeza que deseja excluir este item?')) return;
        try {
            const retorno = await deleteUrl(id);
            if (retorno && retorno === 1) {
                return; // Se deleteUrl retornar 1, não faz nada
            }
            setItens(itens.filter(item => item[itemKey] !== id));
        } catch {
            setError('Erro ao excluir item.');
        }
    };

    const handleEdit = (id) => {
        window.location.href = `${editUrlPrefix}${id}/editar`;
    };

    const handleAdd = () => {
        window.location.href = addUrl;
    };

    const handleView = (item) => {
        if (PopupComponent) {
            setSelectedItem(item);
            setIsPopupOpen(true);
        } else if (viewUrlPrefix) {
            window.location.href = `${viewUrlPrefix}${item[itemKey]}`;
        }
    };

    const closePopup = () => {
        setIsPopupOpen(false);
        setSelectedItem(null);
    };

    // Atualiza um item individualmente no estado
    const updateItem = (updatedItem) => {
        setItens(prevItens => prevItens.map(item => item[itemKey] === updatedItem[itemKey] ? updatedItem : item));
    };

    // Filtra os itens pelo campo de pesquisa
    const filteredItens = itens.filter(item =>
        searchFields.some(field =>
            (item[field] || '').toLowerCase().includes(search.toLowerCase())
        )
    );

    return (
        <div className="bg-gray-900 text-gray-300 min-h-screen flex flex-col items-center pt-24 pb-24">
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">{titulo}</h2>
                    <button
                        onClick={handleAdd}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <Plus size={20} /> Novo
                    </button>
                </div>
                <div className="mb-6">
                    <input
                        type="text"
                        placeholder={`Pesquisar...`}
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full px-4 py-2 rounded bg-gray-700 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                {error && <p className="text-red-500 mb-4">{error}</p>}
                {loading ? (
                    <p>Carregando...</p>
                ) : grid ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {filteredItens.length === 0 && (
                            <div className="text-gray-400 text-center col-span-2">Nenhum item encontrado.</div>
                        )}
                        {filteredItens.map(item => {
                            let imagemUrl = imageField && item[imageField]
                                ? `${imageBaseUrl}${item[imageField].startsWith('/') ? item[imageField] : `/${item[imageField]}`}`
                                : 'https://placehold.co/600x400?text=Erro+sem+imagem';
                            return (
                                <CardComponent
                                    key={item[itemKey]}
                                    problema={item}
                                    imagemUrl={imagemUrl}
                                    onView={handleView}
                                    onEdit={handleEdit}
                                    onDelete={handleDelete}
                                    showMenu={showMenuId === item[itemKey]}
                                    setShowMenuId={setShowMenuId}
                                    showMenuId={showMenuId}
                                />
                            );
                        })}
                    </div>
                ) : (
                    <ul className="space-y-4">
                        {filteredItens.length === 0 && (
                            <li className="text-gray-400 text-center">Nenhum item encontrado.</li>
                        )}
                        {filteredItens.map(item => (
                            <CardComponent
                                key={item[itemKey]}
                                item={item}
                                onView={handleView}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                                showMenuId={showMenuId}
                                setShowMenuId={setShowMenuId}
                            >
                                {renderItemContent(item, handleView, updateItem)}
                            </CardComponent>
                        ))}
                    </ul>
                )}
            </div>
            {PopupComponent && isPopupOpen && (
                <PopupComponent isOpen={isPopupOpen} onClose={closePopup} noteDetails={selectedItem} />
            )}
        </div>
    );
};

export default Lista;