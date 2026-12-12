import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import logoImg from '../../img/logo.png';
import { useAuth } from '../../context/AuthContext';
import { ADMIN_EMAIL } from '../../data/mockData';

const CATEGORIES = [
  { label: 'Todas as peças', value: '' },
  { label: 'Vestidos', value: 'Vestidos' },
  { label: 'Conjuntos', value: 'Conjuntos' },
  { label: 'Blusas', value: 'Blusas' },
  { label: 'Formal', value: 'Formal' },
];

export default function Navbar({ onOpenAuth }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [search, setSearch] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const isHome = location.pathname === '/';
  const isRoupas = location.pathname.startsWith('/roupas');
  const isAccount =
    location.pathname.startsWith('/pedidos') ||
    location.pathname.startsWith('/favoritos') ||
    location.pathname.startsWith('/dados');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = search.trim();
    if (trimmed) {
      navigate(`/roupas?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/roupas');
    }
  };

  const handleCategoryClick = (tipo) => {
    setDropdownOpen(false);
    if (tipo) {
      navigate(`/roupas?tipo=${encodeURIComponent(tipo)}`);
    } else {
      navigate('/roupas');
    }
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-left">
          <button
            type="button"
            className="navbar-logo"
            onClick={() => navigate('/')}
            aria-label="Ramos Shop — Início"
          >
            <img src={logoImg} alt="Ramos Shop" />
          </button>

          <nav className="navbar-links" aria-label="Navegação principal">
            <button
              type="button"
              className={`nav-link ${isHome ? 'active' : ''}`}
              onClick={() => navigate('/')}
            >
              Início
            </button>

            <div
              className="nav-dropdown-wrap"
              onMouseLeave={() => setDropdownOpen(false)}
            >
              <button
                type="button"
                className={`nav-link ${isRoupas ? 'active' : ''}`}
                onClick={() => {
                  setDropdownOpen((prev) => !prev);
                }}
                onMouseEnter={() => setDropdownOpen(true)}
              >
                Roupas
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {dropdownOpen && (
                <div className="nav-dropdown-menu">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.label}
                      type="button"
                      className="nav-dropdown-item"
                      onClick={() => handleCategoryClick(cat.value)}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              className={`nav-link ${isAccount ? 'active' : ''}`}
              onClick={() => {
                if (!user) {
                  onOpenAuth('login');
                } else {
                  navigate('/pedidos');
                }
              }}
            >
              Meus pedidos
            </button>
          </nav>
        </div>

        <form className="navbar-search" onSubmit={handleSearchSubmit}>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Qual o produto para hoje?"
            aria-label="Buscar produtos"
          />
          <button
            type="submit"
            className="navbar-search-btn"
            aria-label="Pesquisar"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
        </form>

        <div className="navbar-actions">
          {user ? (
            <>
              {user.email?.toLowerCase() === ADMIN_EMAIL && (
                <button
                  type="button"
                  className="btn-primary-pill"
                  onClick={() => navigate('/admin')}
                >
                  Painel Admin
                </button>
              )}
              <button
                type="button"
                className="btn-soft-pill"
                onClick={() => navigate('/dados')}
              >
                Olá, {user.nome_completo.split(' ')[0]}
              </button>
              <button
                type="button"
                className="btn-register-link"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
              >
                Sair
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn-register-link"
                onClick={() => onOpenAuth('register')}
              >
                Cadastrar-se
              </button>
              <button
                type="button"
                className="btn-primary-pill"
                onClick={() => onOpenAuth('login')}
              >
                Entrar
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
