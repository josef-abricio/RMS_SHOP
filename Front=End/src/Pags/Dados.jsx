import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../assets/Pedidos.css';
import Layout from '../assets/components/Layout';
import NavegationPedidos from '../assets/components/NavegationPedidos';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function Dados() {
  const navigate = useNavigate();
  const { user, token, updateUser, logout } = useAuth();

  const [personal, setPersonal] = useState({
    fullName: user?.nome_completo || '',
    email: user?.email || '',
    whatsapp: '',
    cpf: '',
    birthDate: '',
  });

  const [address, setAddress] = useState({
    cep: '',
    neighborhood: '',
    street: '',
    complement: '',
    cityState: '',
  });

  const [savingPersonal, setSavingPersonal] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  useEffect(() => {
    if (!token) {
      setPersonal({
        fullName: '',
        email: '',
        whatsapp: '',
        cpf: '',
        birthDate: '',
      });
      setAddress({
        cep: '',
        neighborhood: '',
        street: '',
        complement: '',
        cityState: '',
      });
      return;
    }

    let cancelled = false;

    async function loadUserData() {
      try {
        const res = await fetch(`${API_URL}/api/usuario/dados`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;

        if (data.usuario) {
          setPersonal({
            fullName: data.usuario.nome_completo || '',
            email: data.usuario.email || '',
            whatsapp: data.usuario.whatsapp || '',
            cpf: data.usuario.cpf || '',
            birthDate: data.usuario.data_nascimento || '',
          });
        }
        if (data.endereco) {
          setAddress({
            cep: data.endereco.cep || '',
            neighborhood: data.endereco.bairro || '',
            street: data.endereco.logradouro || '',
            complement: data.endereco.complemento || '',
            cityState: data.endereco.cidade_uf || '',
          });
        }
      } catch {
        // Keep current state if server is unreachable
      }
    }

    loadUserData();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleSavePersonal = async (e) => {
    e.preventDefault();
    if (!token) {
      showToast('Faça login para salvar suas informações.');
      return;
    }

    setSavingPersonal(true);
    try {
      const res = await fetch(`${API_URL}/api/usuario/dados`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nome_completo: personal.fullName,
          email: personal.email,
          whatsapp: personal.whatsapp,
          cpf: personal.cpf,
          data_nascimento: personal.birthDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.erro || 'Erro ao salvar informações.');
        return;
      }
      updateUser({
        nome_completo: personal.fullName,
        email: personal.email,
      });
      showToast('Informações pessoais salvas com sucesso!');
    } catch {
      showToast('Não foi possível conectar ao servidor.');
    } finally {
      setSavingPersonal(false);
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (!token) {
      showToast('Faça login para atualizar seu endereço.');
      return;
    }

    setSavingAddress(true);
    try {
      const res = await fetch(`${API_URL}/api/usuario/endereco`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          cep: address.cep,
          bairro: address.neighborhood,
          logradouro: address.street,
          complemento: address.complement,
          cidade_uf: address.cityState,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.erro || 'Erro ao atualizar endereço.');
        return;
      }
      showToast('Endereço de entrega atualizado!');
    } catch {
      showToast('Não foi possível conectar ao servidor.');
    } finally {
      setSavingAddress(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!token) return;
    const confirmed = window.confirm(
      'Tem certeza de que deseja excluir permanentemente sua conta e todos os seus dados (LGPD)? Essa ação não pode ser desfeita.'
    );
    if (!confirmed) return;

    setDeletingAccount(true);
    try {
      const res = await fetch(`${API_URL}/api/usuario/conta`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.erro || 'Erro ao excluir conta.');
        return;
      }
      logout();
      navigate('/');
    } catch {
      showToast('Não foi possível conectar ao servidor.');
    } finally {
      setDeletingAccount(false);
    }
  };

  const firstName =
    personal.fullName.trim().split(' ')[0] ||
    user?.nome_completo?.split(' ')[0] ||
    'Visitante';

  return (
    <Layout>
      <div className="account-layout">
        <NavegationPedidos userName={firstName} />

        <section>
          <div className="account-section-header">
            <div className="account-section-title-group">
              <div className="account-section-icon" aria-hidden="true">
                <svg
                  width="19"
                  height="19"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="18" height="16" rx="2" />
                  <circle cx="9" cy="10" r="2" />
                  <line x1="14" y1="9" x2="18" y2="9" />
                  <line x1="14" y1="13" x2="18" y2="13" />
                  <path d="M6.5 16a2.5 2.5 0 0 1 5 0" />
                </svg>
              </div>
              <div>
                <h1 className="account-section-title">Meus dados</h1>
                <p className="account-section-subtitle">
                  Gerencie suas informações pessoais e endereço principal de
                  entrega.
                </p>
              </div>
            </div>
          </div>

          {!token ? (
            <div className="roupas-empty">
              <p>
                Entre na sua conta para visualizar e editar seus dados
                pessoais.
              </p>
            </div>
          ) : (
            <div className="dados-cards">
              <form className="dados-card" onSubmit={handleSavePersonal}>
                <div className="dados-card-header">
                  <h2>Informações pessoais</h2>
                </div>

                <div className="dados-form-grid">
                  <div className="dados-field full">
                    <label htmlFor="fullName">Nome completo</label>
                    <input
                      id="fullName"
                      type="text"
                      placeholder="Seu nome completo"
                      value={personal.fullName}
                      onChange={(e) =>
                        setPersonal({ ...personal, fullName: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="dados-field">
                    <label htmlFor="email">E-mail</label>
                    <input
                      id="email"
                      type="email"
                      placeholder="seu@email.com"
                      value={personal.email}
                      onChange={(e) =>
                        setPersonal({ ...personal, email: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="dados-field">
                    <label htmlFor="whatsapp">WhatsApp</label>
                    <input
                      id="whatsapp"
                      type="text"
                      placeholder="(00) 00000-0000"
                      value={personal.whatsapp}
                      onChange={(e) =>
                        setPersonal({ ...personal, whatsapp: e.target.value })
                      }
                    />
                  </div>

                  <div className="dados-field">
                    <label htmlFor="cpf">CPF</label>
                    <input
                      id="cpf"
                      type="text"
                      placeholder="000.000.000-00"
                      value={personal.cpf}
                      onChange={(e) =>
                        setPersonal({ ...personal, cpf: e.target.value })
                      }
                    />
                  </div>

                  <div className="dados-field">
                    <label htmlFor="birthDate">Data de nascimento</label>
                    <input
                      id="birthDate"
                      type="text"
                      placeholder="DD/MM/AAAA"
                      value={personal.birthDate}
                      onChange={(e) =>
                        setPersonal({ ...personal, birthDate: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="dados-card-footer">
                  <button
                    type="submit"
                    className="btn-primary-pill"
                    disabled={savingPersonal}
                  >
                    {savingPersonal ? 'Salvando...' : 'Salvar alterações'}
                  </button>
                </div>
              </form>

              <form className="dados-card" onSubmit={handleSaveAddress}>
                <div className="dados-card-header">
                  <h2>Endereço de entrega</h2>
                  <span className="dados-badge">Principal</span>
                </div>

                <div className="dados-form-grid">
                  <div className="dados-field">
                    <label htmlFor="cep">CEP</label>
                    <input
                      id="cep"
                      type="text"
                      placeholder="00000-000"
                      value={address.cep}
                      onChange={(e) =>
                        setAddress({ ...address, cep: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="dados-field">
                    <label htmlFor="neighborhood">Bairro</label>
                    <input
                      id="neighborhood"
                      type="text"
                      placeholder="Seu bairro"
                      value={address.neighborhood}
                      onChange={(e) =>
                        setAddress({ ...address, neighborhood: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="dados-field full">
                    <label htmlFor="street">Logradouro</label>
                    <input
                      id="street"
                      type="text"
                      placeholder="Rua, número"
                      value={address.street}
                      onChange={(e) =>
                        setAddress({ ...address, street: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="dados-field">
                    <label htmlFor="complement">Complemento</label>
                    <input
                      id="complement"
                      type="text"
                      placeholder="Apto, bloco, etc."
                      value={address.complement}
                      onChange={(e) =>
                        setAddress({ ...address, complement: e.target.value })
                      }
                    />
                  </div>

                  <div className="dados-field">
                    <label htmlFor="cityState">Cidade / UF</label>
                    <input
                      id="cityState"
                      type="text"
                      placeholder="Cidade — UF"
                      value={address.cityState}
                      onChange={(e) =>
                        setAddress({ ...address, cityState: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>

                <div className="dados-card-footer">
                  <button
                    type="submit"
                    className="btn-soft-pill"
                    disabled={savingAddress}
                  >
                    {savingAddress ? 'Atualizando...' : 'Atualizar endereço'}
                  </button>
                </div>
              </form>

              <div className="dados-card">
                <div className="dados-card-header">
                  <h2>Privacidade e exclusão de conta</h2>
                  <span className="dados-badge">LGPD</span>
                </div>
                <p
                  style={{
                    fontSize: '13.5px',
                    lineHeight: 1.6,
                    color: 'var(--text-secondary)',
                    marginBottom: '16px',
                  }}
                >
                  De acordo com a LGPD (Lei nº 13.709/2018), você pode consultar
                  nossa{' '}
                  <a
                    href="/privacidade"
                    style={{
                      color: 'var(--accent)',
                      fontWeight: 600,
                      textDecoration: 'underline',
                    }}
                  >
                    Política de Privacidade
                  </a>{' '}
                  ou excluir permanentemente sua conta e todos os dados
                  vinculados a ela.
                </p>
                <div className="dados-card-footer" style={{ marginTop: 0 }}>
                  <button
                    type="button"
                    className="btn-soft-pill"
                    disabled={deletingAccount}
                    onClick={handleDeleteAccount}
                  >
                    {deletingAccount
                      ? 'Excluindo...'
                      : 'Excluir minha conta'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {toast && <div className="toast-banner">{toast}</div>}
    </Layout>
  );
}
