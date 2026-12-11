import React, { useState, useEffect } from "react";
import api from '../utils/api';

const Diario = () => {
    const [pages, setPages] = useState([]);
    const [currentPage, setCurrentPage] = useState(0);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const handleContentChange = (e) => {
        const updatedPages = [...pages];
        updatedPages[currentPage].text = e.target.value;
        setPages(updatedPages);
    };

    const handleTitleChange = (e) => {
        const updatedPages = [...pages];
        updatedPages[currentPage].title = e.target.value;
        setPages(updatedPages);
    };

    const addPage = () => {
        setPages([
            ...pages,
            { title: `Página ${pages.length + 1}`, text: "", page: pages.length }
        ]);
        setCurrentPage(pages.length);
    };

    const deletePage = async () => {
        if (pages.length === 1) return;
        const confirmDelete = window.confirm('Tem certeza que deseja excluir esta página? Esta ação não pode ser desfeita.');
        if (!confirmDelete) return;
        const pageToDelete = pages[currentPage];
        if (!pageToDelete.id) {
            // Página ainda não existe no banco, apenas remove do estado local
            const updatedPages = pages.filter((_, idx) => idx !== currentPage)
                .map((p, idx) => ({ ...p, page: idx }));
            setPages(updatedPages);
            setCurrentPage(prev => Math.max(0, prev - 1));
            return;
        }
        try {
            await api.delete(`/api/diario/delete?id=${pageToDelete.id}`);
        } catch (err) {
            alert('Erro ao excluir página: ' + (err.response ? `${err.response.status}: ${err.response.statusText}` : err.message));
            return;
        }
        const updatedPages = pages.filter((_, idx) => idx !== currentPage)
            .map((p, idx) => ({ ...p, page: idx }));
        setPages(updatedPages);
        setCurrentPage(prev => Math.max(0, prev - 1));
    };

    const goToPage = (idx) => setCurrentPage(idx);

    // Busca páginas do diário ao abrir
    useEffect(() => {
        setLoading(true);
        api.get('/api/diario/')
            .then(res => {
                const paginas = res.data.paginas;
                if (paginas && paginas.length > 0) {
                    setPages(paginas);
                    setCurrentPage(0);
                } else {
                    setPages([{ title: "Página 1", text: "", page: 0 }]);
                    setCurrentPage(0);
                }
            })
            .catch(err => {
                alert('Erro ao carregar páginas do diário.');
                setPages([{ title: "Página 1", text: "", page: 0 }]);
            })
            .finally(() => setLoading(false));
    }, []);

    // Corrige caso currentPage fique fora do índice após exclusão
    useEffect(() => {
        if (currentPage >= pages.length) {
            setCurrentPage(pages.length - 1);
        }
    }, [pages, currentPage]);

    // Função para salvar todas as páginas
    const handleSaveAll = () => {
        setSaving(true);
        api.post('/api/diario/save', { pages })
            .then(() => {
                alert('Diário salvo com sucesso!');
            })
            .catch(err => {
                if (err.response && err.response.data) {
                    alert('Erro ao salvar diário: ' + JSON.stringify(err.response.data));
                } else {
                    alert('Erro ao salvar diário. ' + (err.response ? `${err.response.status}: ${err.response.statusText}` : err.message));
                }
            })
            .finally(() => setSaving(false));
    };

    return (
        <div className="bg-gray-900 text-gray-300 min-h-screen flex flex-col items-center pt-24 pb-24">
            <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-xl">
                <h2 className="text-2xl font-bold mb-6">Diário</h2>
                {loading ? (
                    <div className="text-center">Carregando páginas...</div>
                ) : (
                    <>
                        <div className="flex flex-wrap gap-2 mb-6">
                            {pages.map((page, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => goToPage(idx)}
                                    className={`px-3 py-1 rounded font-semibold focus:outline-none ${
                                        idx === currentPage
                                            ? "bg-blue-600 text-white"
                                            : "bg-gray-700 text-gray-200 hover:bg-gray-600"
                                    }`}
                                >
                                    {page.title}
                                </button>
                            ))}
                            <button
                                onClick={addPage}
                                className="px-3 py-1 rounded bg-green-600 text-white font-semibold hover:bg-green-700 focus:outline-none"
                            >
                                Nova Página
                            </button>
                            <button
                                onClick={deletePage}
                                disabled={pages.length === 1}
                                className="px-3 py-1 rounded bg-red-600 text-white font-semibold hover:bg-red-700 focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                Excluir Página
                            </button>
                        </div>
                        <form className="space-y-6">
                            <div>
                                <label className="block mb-2 font-semibold" htmlFor="titulo">
                                    Título da Página
                                </label>
                                <input
                                    id="titulo"
                                    type="text"
                                    className="w-full px-4 py-2 rounded bg-gray-700 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={pages[currentPage]?.title || ""}
                                    onChange={handleTitleChange}
                                    maxLength={100}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block mb-2 font-semibold" htmlFor="conteudo">
                                    Conteúdo
                                </label>
                                <textarea
                                    id="conteudo"
                                    className="w-full px-4 py-2 rounded bg-gray-700 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={pages[currentPage]?.text || ""}
                                    onChange={handleContentChange}
                                    rows={8}
                                    required
                                    placeholder="Escreva seu diário aqui..."
                                />
                            </div>
                        </form>
                        <div className="flex justify-end mt-6">
                            <button
                                onClick={handleSaveAll}
                                disabled={saving}
                                className="px-4 py-2 rounded bg-blue-600 text-white font-semibold hover:bg-blue-700 focus:outline-none disabled:opacity-60"
                            >
                                {saving ? "Salvando..." : "Salvar"}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Diario;