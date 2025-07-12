import React from 'react';
import api from '../../utils/api';
import PopupView from '../../components/PopUp_View';
import Item from '../../components/Itens/Item';
import Lista from '../../components/Lista';

const Anotacoes = () => {
    // Função para buscar as anotações
    const fetchUrl = async () => {
        const response = await api.get('/api/anotacoes/');
        return response.data.anotacoes;
    };

    // Função para deletar uma anotação
    const deleteUrl = async (id) => {
        await api.delete(`/api/anotacoes/delete`, { params: { id } });
    };

    // Renderização do conteúdo de cada item
    const renderItemContent = (anotacao, handleView) => (
        <div onClick={() => handleView(anotacao)} className="cursor-pointer">
            <h3 className="font-semibold text-lg">{anotacao.title}</h3>
            <p className="text-gray-400 text-sm mt-1">{anotacao.text}</p>
        </div>
    );

    return (
        <Lista
            titulo="Minhas Anotações"
            fetchUrl={fetchUrl}
            addUrl="/anotacoes/nova"
            editUrlPrefix="/anotacoes/"
            viewUrlPrefix={null}
            deleteUrl={deleteUrl}
            itemKey="id"
            renderItemContent={renderItemContent}
            searchFields={['title', 'text']}
            CardComponent={Item}
            popupComponent={PopupView}
            grid={false}
        />
    );
};

export default Anotacoes;
