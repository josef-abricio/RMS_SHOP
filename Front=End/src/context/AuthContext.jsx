import { createContext, useContext, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const STORAGE_TOKEN_KEY = 'ramos_shop_token';
const STORAGE_USER_KEY = 'ramos_shop_user';

const AuthContext = createContext({
  user: null,
  token: null,
  login: async () => {},
  register: async () => {},
  loginWithGoogle: async () => {},
  logout: () => {},
});

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    localStorage.getItem(STORAGE_TOKEN_KEY)
  );
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const saveSession = (nextToken, nextUser) => {
    localStorage.setItem(STORAGE_TOKEN_KEY, nextToken);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
    setToken(null);
    setUser(null);
  };

  const updateUser = (partial) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...partial };
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(next));
      return next;
    });
  };

  const requestAuth = async (path, body, fallbackError) => {
    let res;
    try {
      res = await fetch(`${API_URL}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch {
      throw new Error(
        'Não foi possível conectar ao servidor (Back-End). Verifique se ele está rodando na porta 3001.'
      );
    }
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.erro || fallbackError);
    }
    saveSession(data.token, data.usuario);
    return data.usuario;
  };

  const login = (email, senha) =>
    requestAuth('/api/auth/login', { email, senha }, 'Não foi possível entrar.');

  const register = (nome_completo, email, senha) =>
    requestAuth(
      '/api/auth/register',
      { nome_completo, email, senha },
      'Não foi possível cadastrar.'
    );

  const loginWithGoogle = (payload) =>
    requestAuth(
      '/api/auth/google',
      payload,
      'Falha na autenticação com o Google.'
    );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        register,
        loginWithGoogle,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
