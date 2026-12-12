import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function NavegationPedidos({ userName, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const displayName =
    userName || user?.nome_completo?.split(' ')[0] || 'Visitante';

  const isDados = location.pathname.startsWith('/dados');
  const isPedidos = location.pathname.startsWith('/pedidos');
  const isFavoritos = location.pathname.startsWith('/favoritos');

  return (
    <aside className="account-sidebar">
      <div className="account-user-header">
        <div className="account-avatar" aria-hidden="true">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        </div>
        <div>
          <div className="account-user-name">Olá, {displayName}</div>
          <div className="account-user-sub">Minha conta</div>
        </div>
      </div>

      <nav className="account-nav" aria-label="Menu da conta">
        <button
          type="button"
          className={`account-nav-btn ${isDados ? 'active' : ''}`}
          onClick={() => navigate('/dados')}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <circle cx="9" cy="10" r="2" />
            <line x1="14" y1="9" x2="18" y2="9" />
            <line x1="14" y1="13" x2="18" y2="13" />
            <path d="M6.5 16a2.5 2.5 0 0 1 5 0" />
          </svg>
          <span>Meus dados</span>
        </button>

        <button
          type="button"
          className={`account-nav-btn ${isPedidos ? 'active' : ''}`}
          onClick={() => navigate('/pedidos')}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
            <line x1="12" y1="22.08" x2="12" y2="12" />
          </svg>
          <span>Meus pedidos</span>
        </button>

        <button
          type="button"
          className={`account-nav-btn ${isFavoritos ? 'active' : ''}`}
          onClick={() => navigate('/favoritos')}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill={isFavoritos ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
          <span>Favoritos</span>
        </button>

        <div className="account-nav-divider" />

        <button
          type="button"
          className="account-nav-btn"
          onClick={() => {
            if (onLogout) {
              onLogout();
            } else {
              logout();
              navigate('/');
            }
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span>Sair</span>
        </button>
      </nav>
    </aside>
  );
}
