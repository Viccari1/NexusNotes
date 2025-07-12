import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import DetalhesProblema from '../components/DetalhesProblemas';
import ListSolucoes from '../components/ListSolucoes';

const CatalogoDetalhes = () => {
    const { id } = useParams();
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState(null);
    const [problema, setProblema] = useState(null);

    useEffect(() => {
        const fetchProblema = async () => {
            setLoading(true);
            setErro(null);
            try {
                console.log(id);
                const response = await api.get(`/api/catalogo/problemas/problema`, {
                    params: { id }
                });
                setProblema(response.data);
            } catch (error) {
                setErro('Erro ao carregar dados do problema: ' + (error.response ? `${error.response.status}: ${error.response.statusText}` : error.message));
            }
            setLoading(false);
        };
        fetchProblema();
    }, [id]);

    if (loading) {
        return (
            <div className="bg-gray-900 text-gray-300 min-h-screen flex flex-col items-center pt-24">
                <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-xl text-center">
                    Carregando...
                </div>
            </div>
        );
    }

    if (erro) {
        return (
            <div className="bg-gray-900 text-gray-300 min-h-screen flex flex-col items-center pt-24">
                <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-xl text-center">
                    {erro}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-gray-900 text-gray-300 min-h-screen flex flex-col items-center pt-24 pb-24">
            <DetalhesProblema problema={problema} />
            <hr />
            <ListSolucoes problema_id={problema.id} />
        </div>
    );
};

export default CatalogoDetalhes;
