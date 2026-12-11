import Header from './components/Header';
import Footer from './components/Footer';
import Login from './pages/Login';
import Register from './pages/Register';
import Logout from './pages/Logout';
import Home from './pages/Home';
import ChangePassword from './pages/ChangePassword';

import { useContext, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';

// Componentes das páginas
import Anotacoes from './pages/Anotacoes/Anotacoes';
import NovaAnotacao from './pages/Anotacoes/NovaAnotacao';
import EditarAnotacao from './pages/Anotacoes/EditarAnotacao';
import Tarefas from './pages/Tarefas/Tarefas';
import NovaTarefa from './pages/Tarefas/NovaTarefa';
import EditarTarefa from './pages/Tarefas/EditarTarefa';
import Protocolos from './pages/Protocolos/Protocolos';
import NovoProtocolo from './pages/Protocolos/NovoProtocolo';
import EditarProtocolo from './pages/Protocolos/EditarProtocolo';
import Catalogo from './pages/Catalogo';
import CatalogoDetalhes from './pages/CatalogoDetalhes';
import NovoProblema from './pages/Problemas/NovoProblema';
import EditarProblema from './pages/Problemas/EditarProblema';
import NovaSolucao from './pages/Solucoes/NovaSolucao';
import EditarSolucao from './pages/Solucoes/EditarSolucao';
import Diario from './pages/Diario';
import Config from './pages/Config';
import Kanban from './pages/Kanban/Kanban';
import NovaColuna from './pages/Kanban/Coluna/NovaColuna';
import EditarColuna from './pages/Kanban/Coluna/EditarColuna';
import NovoCartao from './pages/Kanban/Cartao/NovoCartao';
import EditarCartao from './pages/Kanban/Cartao/EditarCartao';
import Grupos from './pages/Tarefas/Grupos';
import NovoGrupo from './pages/Tarefas/NovoGrupo';
import EditarGrupo from './pages/Tarefas/EditarGrupo';

// Mapeamento dos componentes para rotas dinâmicas
const routeComponents = {
  '/anotacoes': Anotacoes,
  '/anotacoes/nova': NovaAnotacao,
  '/anotacoes/:id/editar': EditarAnotacao,
  '/grupos': Grupos,
  '/grupos/novo': NovoGrupo,
  '/grupos/:id/editar': EditarGrupo,
  '/grupos/:id/tarefas': Tarefas,
  '/grupos/:id/tarefas/novo': NovaTarefa,
  '/grupos/:id/tarefas/:taskId/editar': EditarTarefa,
  '/protocolos': Protocolos,
  '/protocolos/novo': NovoProtocolo,
  '/protocolos/:id/editar': EditarProtocolo,
  '/catalogo': Catalogo,
  '/catalogo/detalhes/:id': CatalogoDetalhes,
  '/catalogo/problema/novo': NovoProblema,
  '/catalogo/problema/:id/editar': EditarProblema,
  '/catalogo/solucao/nova/problema/:id': NovaSolucao,
  '/catalogo/solucao/:id/editar': EditarSolucao,
  '/diario': Diario,
  '/config': Config,
  '/kanban': Kanban,
  '/kanban/coluna/nova': NovaColuna,
  '/kanban/coluna/:id/editar': EditarColuna,
  '/kanban/cartao/novo': NovoCartao,
  '/kanban/cartao/:id/editar': EditarCartao
};

function PrivateRoute({ children, allowDuringForcedChange = false }) {
  const { decodedToken } = useContext(AuthContext);
  if (!decodedToken) return <Navigate to="/login" />;
  const mustChange = localStorage.getItem('mustChangePassword') === 'true';
  if (mustChange && !allowDuringForcedChange) {
    return <Navigate to="/alterar-senha" replace />;
  }
  return children;
}

function App() {
  const { tabs, tabsLoading } = useContext(AuthContext);

  // useEffect(() => {
  //   console.log('Tabs do usuário:', tabs);
  //   if (!tabs) {
  //     console.error('Tabs não carregadas corretamente no AuthContext');
  //   }
  //   else {
  //     console.log('Tabs carregadas:', tabs);
  //   }
  // }, [tabs]);

  return (
    <Router>
      <div className="bg-gray-900 text-gray-300 flex flex-col min-h-screen">
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/alterar-senha"
            element={
              <PrivateRoute allowDuringForcedChange>
                <ChangePassword />
              </PrivateRoute>
            }
          />
          <Route path="/logout" element={
            <PrivateRoute allowDuringForcedChange>
              <Logout />
            </PrivateRoute>
          } />
          {/* Rotas dinâmicas baseadas nas tabs do usuário */}
          {(tabs || []).map(tab => {
            // console.log(tab);
            const Component = routeComponents[tab.route];
            if (!Component) return null;
            return (
              <Route
                key={tab.name}
                path={tab.route}
                element={
                  <PrivateRoute>
                    <Component />
                  </PrivateRoute>
                }
              />
            );
          })}
          <Route
            path="*"
            element={
              tabsLoading ? (
                <div className="flex-1 flex items-center justify-center text-gray-400 py-16">
                  Carregando...
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-gray-400 py-16">
                  Página não encontrada!
                </div>
              )
            }
          />
        </Routes>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
