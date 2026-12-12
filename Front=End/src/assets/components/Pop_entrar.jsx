import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../assets/Login.css';
import Laco from '../../img/Laço rosa brilhante com brilhos.png';
import { useAuth } from '../../context/AuthContext';
import { ADMIN_EMAIL } from '../../data/mockData';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function Cadastro({
  visible,
  onClose,
  initialMode = 'login',
  onSuccess,
}) {
  const navigate = useNavigate();
  const { login, register, loginWithGoogle } = useAuth();
  const [mode, setMode] = useState(initialMode); // 'login' | 'register' | 'forgot' | 'reset'
  const [showPassword, setShowPassword] = useState(false);

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [codigo, setCodigo] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');
  const [info, setInfo] = useState('');

  if (!visible) return null;

  const isRegister = mode === 'register';
  const isForgot = mode === 'forgot';
  const isReset = mode === 'reset';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setInfo('');
    setLoading(true);
    try {
      if (isForgot) {
        const res = await fetch(`${API_URL}/api/auth/forgot-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.erro || 'Erro ao solicitar código.');
        }
        setInfo(
          data.codigo_dev
            ? `Código gerado: ${data.codigo_dev} (válido por 15 min)`
            : data.mensagem
        );
        setMode('reset');
        return;
      }

      if (isReset) {
        const res = await fetch(`${API_URL}/api/auth/reset-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, codigo, nova_senha: novaSenha }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.erro || 'Erro ao redefinir senha.');
        }
        setCodigo('');
        setNovaSenha('');
        setSenha('');
        setMode('login');
        setInfo('Senha redefinida com sucesso! Agora você já pode entrar.');
        return;
      }

      const usuario = isRegister
        ? await register(nome, email, senha)
        : await login(email, senha);
      onSuccess?.(
        isRegister
          ? `Bem-vinda, ${usuario.nome_completo.split(' ')[0]}!`
          : `Olá, ${usuario.nome_completo.split(' ')[0]}!`
      );
      onClose?.();
      if (usuario.email?.toLowerCase() === ADMIN_EMAIL) {
        navigate('/admin');
      }
    } catch (err) {
      setErro(err.message || 'Erro ao processar solicitação.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    setErro('');
    setInfo('');
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    if (!clientId || clientId.includes('seu_client_id')) {
      setErro(
        'Configure VITE_GOOGLE_CLIENT_ID no arquivo .env do Front-End para ativar o login com Google.'
      );
      return;
    }

    if (!window.google?.accounts?.oauth2) {
      setErro(
        'Serviço do Google ainda não carregou. Tente novamente em instantes.'
      );
      return;
    }

    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'openid email profile',
      callback: async (tokenResponse) => {
        if (tokenResponse.error || !tokenResponse.access_token) {
          setErro('Não foi possível autorizar com o Google.');
          return;
        }
        setLoading(true);
        try {
          const usuario = await loginWithGoogle({
            access_token: tokenResponse.access_token,
          });
          onSuccess?.(`Olá, ${usuario.nome_completo.split(' ')[0]}!`);
          onClose?.();
          if (usuario.email?.toLowerCase() === ADMIN_EMAIL) {
            navigate('/admin');
          }
        } catch (err) {
          setErro(err.message || 'Erro ao entrar com Google.');
        } finally {
          setLoading(false);
        }
      },
    });

    tokenClient.requestAccessToken();
  };

  const title = isForgot
    ? 'Recuperar senha'
    : isReset
      ? 'Criar nova senha'
      : isRegister
        ? 'Criar sua conta'
        : 'Entrar na sua conta';

  const subtitle = isForgot
    ? 'Informe seu e-mail cadastrado para receber o código de verificação.'
    : isReset
      ? 'Digite o código de 6 dígitos e escolha sua nova senha.'
      : isRegister
        ? 'Cadastre-se para salvar favoritos e acompanhar seus pedidos!'
        : 'Acesse sua conta para uma experiência ainda melhor!';

  return (
    <div
      className="modalBackground"
      id="Modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="modalLogin" role="dialog" aria-modal="true">
        <button
          className="modalClose"
          type="button"
          onClick={onClose}
          aria-label="Fechar"
        >
          &times;
        </button>

        <div className="modalHeader">
          <div className="modalLogo">
            <img src={Laco} alt="Laço rosa com brilhos" />
          </div>

          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>

        {erro && <div className="authError">{erro}</div>}
        {info && <div className="authSuccess">{info}</div>}

        <form className="formLogin" onSubmit={handleSubmit}>
          {isRegister && (
            <div className="inputGroup">
              <span className="inputIcon" aria-hidden="true">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Seu nome completo"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
            </div>
          )}

          <div className="inputGroup">
            <span className="inputIcon" aria-hidden="true">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </span>
            <input
              type="email"
              placeholder="Seu e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              readOnly={isReset}
              required
            />
          </div>

          {isReset && (
            <>
              <div className="inputGroup">
                <span className="inputIcon" aria-hidden="true">
                  #
                </span>
                <input
                  type="text"
                  placeholder="Código de 6 dígitos"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
                  maxLength={6}
                  required
                />
              </div>

              <div className="inputGroup">
                <span className="inputIcon" aria-hidden="true">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Nova senha (mín. 6 caracteres)"
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  className="passwordToggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Mostrar ou ocultar senha"
                >
                  {showPassword ? 'Ocultar' : 'Ver'}
                </button>
              </div>
            </>
          )}

          {!isForgot && !isReset && (
            <div className="inputGroup">
              <span className="inputIcon" aria-hidden="true">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Sua senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                minLength={6}
                required
              />
              <button
                type="button"
                className="passwordToggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label="Mostrar ou ocultar senha"
              >
                {showPassword ? 'Ocultar' : 'Ver'}
              </button>
            </div>
          )}

          {mode === 'login' && (
            <div className="forgotPassword">
              <button
                type="button"
                style={{
                  color: '#8A3B4B',
                  fontSize: '13px',
                  fontWeight: 500,
                }}
                onClick={() => {
                  setErro('');
                  setInfo('');
                  setMode('forgot');
                }}
              >
                Esqueceu sua senha?
              </button>
            </div>
          )}

          <button type="submit" className="loginButton" disabled={loading}>
            {loading
              ? 'Aguarde...'
              : isForgot
                ? 'Enviar código'
                : isReset
                  ? 'Redefinir senha'
                  : isRegister
                    ? 'Cadastrar-se'
                    : 'Entrar'}
          </button>
        </form>

        {!isForgot && !isReset && (
          <>
            <div className="modalDivider">
              <span></span>
              <p>ou</p>
              <span></span>
            </div>

            <button
              className="googleButton"
              type="button"
              disabled={loading}
              onClick={handleGoogleLogin}
            >
              <span className="googleIcon">G</span>
              {isRegister ? 'Cadastrar com Google' : 'Entrar com Google'}
            </button>
          </>
        )}

        <div className="modalFooter">
          {isForgot || isReset ? (
            <p>
              Lembrou da senha?
              <button
                type="button"
                style={{
                  color: '#8A3B4B',
                  fontWeight: 700,
                  marginLeft: '6px',
                  textDecoration: 'underline',
                }}
                onClick={() => {
                  setErro('');
                  setInfo('');
                  setMode('login');
                }}
              >
                Voltar para o login
              </button>
            </p>
          ) : (
            <p>
              {isRegister ? 'Já tem uma conta?' : 'Não tem uma conta?'}
              <button
                type="button"
                style={{
                  color: '#8A3B4B',
                  fontWeight: 700,
                  marginLeft: '6px',
                  textDecoration: 'underline',
                }}
                onClick={() => {
                  setErro('');
                  setInfo('');
                  setMode(isRegister ? 'login' : 'register');
                }}
              >
                {isRegister ? 'Entrar' : 'Cadastre-se'}
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
