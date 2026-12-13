import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from 'react-router-dom';
import './assets/theme.css';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Home from './Pags/home.jsx';
import Roupas from './Pags/Roupas.jsx';
import Pedidos from './Pags/Pedidos.jsx';
import Favoritos from './Pags/Favoritos.jsx';
import Dados from './Pags/Dados.jsx';
import Admin from './Pags/Admin.jsx';
import Privacidade from './Pags/Privacidade.jsx';
import { isAdminEmail } from './data/mockData.js';

function ProtectedRoute({ children }) {
  const { user, token } = useAuth();
  if (!user || !token) {
    return <Navigate to="/" replace state={{ requireLogin: true }} />;
  }
  return children;
}

function AdminRoute({ children }) {
  const { user, token } = useAuth();
  if (!user || !token) {
    return <Navigate to="/" replace state={{ requireLogin: true }} />;
  }
  if (!isAdminEmail(user.email)) {
    return <Navigate to="/" replace />;
  }
  return children;
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />,
  },
  {
    path: '/roupas',
    element: <Roupas />,
  },
  {
    path: '/pedidos',
    element: (
      <ProtectedRoute>
        <Pedidos />
      </ProtectedRoute>
    ),
  },
  {
    path: '/favoritos',
    element: (
      <ProtectedRoute>
        <Favoritos />
      </ProtectedRoute>
    ),
  },
  {
    path: '/dados',
    element: (
      <ProtectedRoute>
        <Dados />
      </ProtectedRoute>
    ),
  },
  {
    path: '/admin',
    element: (
      <AdminRoute>
        <Admin />
      </AdminRoute>
    ),
  },
  {
    path: '/privacidade',
    element: <Privacidade />,
  },
]);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </StrictMode>
);
