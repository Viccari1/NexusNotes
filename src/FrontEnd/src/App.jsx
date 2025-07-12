import Header from './components/Header';
import Footer from './components/Footer';
import Login from './pages/Login';
import Register from './pages/Register';
import Logout from './pages/Logout';
import Config from './pages/Config';
import Home from './pages/Home';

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

import { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import Diario from './pages/Diario';

// import './index.css';

function App() {
  const { decodedToken } = useContext(AuthContext);

  return (
      <div className="bg-gray-900 text-gray-300 flex flex-col min-h-screen">
        <Header />
        <Router>
          <Routes>
            <Route path="/" element={<Home />} />
            {decodedToken ? (
              <>
                <Route path="/logout" element={<Logout />} />
                {decodedToken.isSuperUser ? (
                  <>
                    <Route path="/anotacoes" element={<Anotacoes />} />
                    <Route path="/anotacoes/nova" element={<NovaAnotacao />} />
                    <Route path="/anotacoes/:id/editar" element={<EditarAnotacao />} />

                    <Route path="/tarefas" element={<Tarefas />} />
                    <Route path="/tarefas/nova" element={<NovaTarefa />} />
                    <Route path="/tarefas/:id/editar" element={<EditarTarefa />} />

                    <Route path="/protocolos" element={<Protocolos />} />
                    <Route path="/protocolos/novo" element={<NovoProtocolo />} />
                    <Route path="/protocolos/:id/editar" element={<EditarProtocolo />} />
                    
                    <Route path="/catalogo" element={<Catalogo />} />
                    <Route path="/catalogo/detalhes/:id" element={<CatalogoDetalhes />} />

                    <Route path="/catalogo/problema/novo" element={<NovoProblema />} />
                    <Route path="/catalogo/problema/:id/editar" element={<EditarProblema />} />  
                    
                    <Route path="/catalogo/solucao/novo/problema/:id" element={<NovaSolucao />} />
                    <Route path="/catalogo/solucao/:id/editar" element={<EditarSolucao />} />

                    <Route path="/diario" element={<Diario />} />
                    <Route path="/catalogo" element={<Config />} />
                    <Route path="/config" element={<Config />} />
                  </>
                ) : null}
              </>
            ) : (
              <>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
              </>
            )}
            <Route path="*" element={<div className='text-center'>Pagina não encontrada!</div>} />
          </Routes>
        </Router>
        <Footer />
      </div>
  )
}

export default App
