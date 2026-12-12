import { useEffect, useState } from 'react';
import '../assets/Pedidos.css';
import Layout from '../assets/components/Layout';
import NavegationPedidos from '../assets/components/NavegationPedidos';
import { formatBRL } from '../data/mockData';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const STEPS = [
  { id: 1, label: 'Confirmado' },
  { id: 2, label: 'Em preparo' },
  { id: 3, label: 'Em entrega' },
  { id: 4, label: 'Entregue' },
];

function StepIcon({ stepId, isDone, isCurrent }) {
  if (stepId === 3 && isCurrent) {
    return (
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="1" y="3" width="15" height="13" />
        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </svg>
    );
  }

  if (stepId === 4 && !isDone && !isCurrent) {
    return (
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    );
  }

  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export default function Pedidos() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    if (!token) {
      setOrders([]);
      return;
    }

    let cancelled = false;
    async function loadOrders() {
      try {
        const res = await fetch(`${API_URL}/api/pedidos`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data)) {
          setOrders(data);
        }
      } catch {
        // Keep empty state if server unreachable
      }
    }

    loadOrders();
    return () => {
      cancelled = true;
    };
  }, [token]);

  return (
    <Layout>
      <div className="account-layout">
        <NavegationPedidos />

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
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                  <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                  <line x1="12" y1="22.08" x2="12" y2="12" />
                </svg>
              </div>
              <div>
                <h1 className="account-section-title">Meus pedidos</h1>
                <p className="account-section-subtitle">
                  Acompanhe o status das suas compras e veja o histórico de
                  pedidos.
                </p>
              </div>
            </div>
          </div>

          <div className="orders-list">
            {orders.length === 0 ? (
              <div className="roupas-empty">
                <p>Você ainda não possui pedidos.</p>
              </div>
            ) : (
              orders.map((order) => {
                const isDelivered = order.status === 'Entregue';
                const isExpanded = expandedId === order.id;
                const items = order.itens || [];
                const formattedDate = order.data_pedido
                  ? new Date(order.data_pedido).toLocaleDateString('pt-BR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })
                  : '';

                return (
                  <article
                    key={order.id}
                    className={`order-card ${isDelivered ? 'is-delivered' : ''}`}
                  >
                    <div className="order-card-top">
                      <div className="order-meta">
                        <div className="order-meta-group">
                          <span className="order-meta-label">Pedido</span>
                          <span className="order-meta-value">
                            {order.codigo}
                          </span>
                        </div>

                        <div className="order-date">
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect
                              x="3"
                              y="4"
                              width="18"
                              height="18"
                              rx="2"
                              ry="2"
                            />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                          <span>{formattedDate}</span>
                        </div>

                        <div className="order-meta-group">
                          <span className="order-meta-label">Total</span>
                          <span className="order-meta-total">
                            {formatBRL(Number(order.total))}
                          </span>
                        </div>

                        <div className="order-meta-group">
                          <span className="order-meta-label">Pagamento</span>
                          <span className="order-meta-value">
                            {order.forma_pagamento || 'Pix'} •{' '}
                            {order.status_pagamento || 'Aguardando pagamento'}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`order-status-badge ${
                          isDelivered ? 'delivered' : 'in-delivery'
                        }`}
                      >
                        Status: {order.status}
                      </span>
                    </div>

                    <div className="order-card-bottom">
                      <div className="order-stepper">
                        {STEPS.map((step) => {
                          const isDone =
                            step.id < order.etapa ||
                            (isDelivered && step.id === order.etapa);
                          const isCurrent = step.id === order.etapa;

                          return (
                            <div
                              key={step.id}
                              className={`stepper-step ${isDone ? 'done' : ''} ${
                                isCurrent ? 'current' : ''
                              }`}
                            >
                              <div className="stepper-circle">
                                <StepIcon
                                  stepId={step.id}
                                  isDone={isDone}
                                  isCurrent={isCurrent}
                                />
                              </div>
                              <span className="stepper-label">
                                {step.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="order-right-actions">
                        {items.map((item, idx) => (
                          <div
                            key={idx}
                            className="order-thumb"
                            title={item.nome}
                          >
                            {item.imagem_url && (
                              <img src={item.imagem_url} alt={item.nome} />
                            )}
                          </div>
                        ))}

                        <button
                          type="button"
                          className="btn-soft-pill"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : order.id)
                          }
                        >
                          <span>
                            {isExpanded ? 'Ocultar detalhes' : 'Ver detalhes'}
                          </span>
                          <span aria-hidden="true">›</span>
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="order-details-expanded">
                        {items.map((item, idx) => (
                          <div key={idx} className="order-detail-item">
                            <span>
                              <strong>{item.quantidade}x</strong> {item.nome}{' '}
                              (Tam. {item.tamanho})
                            </span>
                            <strong>
                              {formatBRL(Number(item.preco_unitario))}
                            </strong>
                          </div>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </section>
      </div>
    </Layout>
  );
}
