import { useState, useEffect } from 'react'
import Logo from './../assets/react.svg'
import { ChevronDown } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useContext } from 'react';

function Header({token}) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [userName, setUserName] = useState('Conta');
  const { decodedToken, tabs } = useContext(AuthContext);

  useEffect(() => {
    if (decodedToken) {
      setUserName(decodedToken.username);
    }
  }
  , [decodedToken]);

  return (
    <div className="bg-gray-900 text-gray-300 shadow-md w-full">
      <header className="bg-gray-800 text-gray-300 shadow-md w-full">
        <div className="container mx-auto flex items-center justify-between p-4">
          <div className="flex items-center space-x-4">
            <a href="/" className="flex items-center space-x-2">
              <img src={Logo} alt="Logo" className="w-8 h-8" />
              <h1 className="text-xl font-bold">NexusNotes</h1>
            </a>
          </div>
          <nav className="flex items-center space-x-6">
            <div className="relative">
              <button
                className="flex items-center space-x-1 hover:text-white"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <span>{userName}</span>
                <ChevronDown size={16} />
              </button>
              {isDropdownOpen ? (
                !decodedToken ? (
                  <div className="absolute right-0 mt-2 w-48 bg-gray-700 text-gray-300 rounded shadow-lg z-50">
                    <a href="/login" className="block px-4 py-2 hover:bg-gray-600">Login</a>
                  </div>
                ) : (
                  <div className="absolute right-0 mt-2 w-48 bg-gray-700 text-gray-300 rounded shadow-lg z-50">
                    {tabs && tabs
                      .filter(tab => tab.is_header)
                      .sort((a, b) => a.name.localeCompare(b.name))
                      .map(tab => (
                        <a
                          key={tab.route}
                          href={tab.route}
                          className="block px-4 py-2 hover:bg-gray-600"
                        >
                          {tab.name}
                        </a>
                      ))}
                    <a href="/logout" className="block px-4 py-2 hover:bg-gray-600">Sair</a>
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

export default Header