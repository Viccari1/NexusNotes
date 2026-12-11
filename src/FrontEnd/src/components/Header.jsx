import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import Logo from '../assets/nexusnotes-logo.svg';
import { AuthContext } from '../context/AuthContext';

function Header() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [userName, setUserName] = useState('Conta');
  const { decodedToken, tabs } = useContext(AuthContext);

  useEffect(() => {
    if (decodedToken) {
      setUserName(decodedToken.username);
    } else {
      setUserName('Conta');
    }
  }, [decodedToken]);

  const headerTabs = (tabs || [])
    .filter((tab) => tab.is_header)
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="bg-gray-900 text-gray-300 shadow-md w-full">
      <header className="bg-gray-800 text-gray-300 shadow-md w-full">
        <div className="container mx-auto flex items-center justify-between p-4 gap-4">
          <div className="flex items-center space-x-6">
            <Link to="/" className="flex items-center space-x-2 shrink-0">
              <img src={Logo} alt="Logo NexusNotes" className="w-8 h-8" />
              <h1 className="text-xl font-bold text-white">NexusNotes</h1>
            </Link>

            {decodedToken && headerTabs.length > 0 && (
              <nav className="hidden lg:flex items-center space-x-4 text-sm">
                {headerTabs.map((tab) => (
                  <Link
                    key={tab.route}
                    to={tab.route}
                    className="px-2 py-1 rounded hover:bg-gray-700 hover:text-white transition"
                  >
                    {tab.name}
                  </Link>
                ))}
              </nav>
            )}
          </div>

          <nav className="flex items-center space-x-6">
            <div className="relative">
              <button
                type="button"
                className="flex items-center space-x-1 hover:text-white cursor-pointer"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <span>{userName}</span>
                <ChevronDown size={16} />
              </button>
              {isDropdownOpen ? (
                !decodedToken ? (
                  <div className="absolute right-0 mt-2 w-48 bg-gray-700 text-gray-300 rounded shadow-lg z-50">
                    <Link
                      to="/login"
                      onClick={() => setIsDropdownOpen(false)}
                      className="block px-4 py-2 hover:bg-gray-600"
                    >
                      Login
                    </Link>
                  </div>
                ) : (
                  <div className="absolute right-0 mt-2 w-48 bg-gray-700 text-gray-300 rounded shadow-lg z-50">
                    {headerTabs.map((tab) => (
                      <Link
                        key={tab.route}
                        to={tab.route}
                        onClick={() => setIsDropdownOpen(false)}
                        className="block px-4 py-2 hover:bg-gray-600"
                      >
                        {tab.name}
                      </Link>
                    ))}
                    <Link
                      to="/alterar-senha"
                      onClick={() => setIsDropdownOpen(false)}
                      className="block px-4 py-2 hover:bg-gray-600 border-t border-gray-600"
                    >
                      Alterar senha
                    </Link>
                    <Link
                      to="/logout"
                      onClick={() => setIsDropdownOpen(false)}
                      className="block px-4 py-2 text-red-300 hover:bg-gray-600"
                    >
                      Sair
                    </Link>
                  </div>
                )
              ) : null}
            </div>
          </nav>
        </div>
      </header>
    </div>
  );
}

export default Header;
