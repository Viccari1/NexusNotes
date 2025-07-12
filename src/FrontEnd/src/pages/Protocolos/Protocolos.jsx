import React from 'react';
import api from '../../utils/api';
import PopupView from '../../components/PopUp_View';
import Item from '../../components/Itens/Item';
import Lista from '../../components/Lista';

const Protocolos = () => {
    return (
        <Lista
            titulo="Meus Protocolos"
            fetchUrl={async () => {
                const response = await api.get('/api/protocolos/');
                return response.data.protocolos;
            }}
            addUrl="/protocolos/novo"
            editUrlPrefix="/protocolos/"
            viewUrlPrefix={null}
            deleteUrl={async (id) => {
                await api.delete(`/api/protocolos/delete`, { params: { id } });
            }}
            itemKey="id"
            renderItemContent={(protocolo, handleView) => (
                <div onClick={() => handleView(protocolo)} className="cursor-pointer">
                    <h3 className="font-semibold text-lg">{protocolo.title}</h3>
                    <p className="text-gray-400 text-sm mt-1">{protocolo.description}</p>
                </div>
            )}
            searchFields={['title', 'description', 'to_do']}
            CardComponent={Item}
            popupComponent={PopupView}
            grid={false}
        />
    );
};

export default Protocolos;
