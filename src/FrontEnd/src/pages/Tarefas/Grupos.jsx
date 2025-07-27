import React from 'react';
import api from '../../utils/api';
import Item from '../../components/Itens/Item';
import Lista from '../../components/Lista';

const Grupos = () => {
    const handleView = (grupo) => {
        // Redireciona para a tela de tarefas do grupo
        window.location.href = `/grupos/${grupo.id}/tarefas`;
    };

    return (
        <Lista
            titulo="Meus Grupos de Tarefas"
            fetchUrl={async () => {
                const response = await api.get('/api/grupos/');
                return response.data.grupos;
            }}
            addUrl="/grupos/novo"
            editUrlPrefix="/grupos/"
            viewUrlPrefix={null}
            deleteUrl={async (id) => {
                if (!window.confirm('Você tem certeza que deseja excluir este grupo? Todas as tarefas associadas também serão excluídas. ESSA AÇÃO É IRREVERSÍVEL!')) {
                    return 1;
                }
                await api.delete(`/api/grupos/delete`, { params: { id } });
            }}
            itemKey="id"
            renderItemContent={(grupo) => (
                <div>
                    <h3 className="font-semibold text-lg">{grupo.title}</h3>
                    <p className="text-gray-400 text-sm mt-1">{grupo.description}</p>
                </div>
            )}
            onView={handleView}
            searchFields={["title", "description"]}
            CardComponent={(props) => <Item {...props} onView={handleView} />}
            grid={false}
        />
    );
};

export default Grupos;
