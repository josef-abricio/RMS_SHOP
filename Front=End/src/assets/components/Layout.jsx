import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import RodapePage from './Rodape';
import Cadastro from './Pop_entrar';
import ProductModal from './ProductModal';
import PaymentModal from './PaymentModal';
import { useAuth } from '../../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const ProductModalContext = createContext({
  openProduct: () => {},
  isFavorite: () => false,
  toggleFavorite: () => {},
});

export function useProductModal() {
  return useContext(ProductModalContext);
}

export default function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [authModal, setAuthModal] = useState(() => ({
    open: Boolean(location.state?.requireLogin && !user),
    mode: 'login',
  }));
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [checkoutItem, setCheckoutItem] = useState(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const openAuth = (mode = 'login') => {
    setAuthModal({ open: true, mode });
  };

  const closeAuth = () => {
    setAuthModal((prev) => ({ ...prev, open: false }));
  };

  const loadFavorites = useCallback(async () => {
    if (!token) {
      setFavoriteIds([]);
      return;
    }
    try {
      const res = await fetch(`${API_URL}/api/favoritos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const rows = await res.json();
        if (Array.isArray(rows)) setFavoriteIds(rows.map((row) => row.id));
      }
    } catch {
      // keep current list when offline
    }
  }, [token]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  const isFavorite = (id) => favoriteIds.includes(id);

  const toggleFavorite = async (id) => {
    if (!token || !user) {
      showToast('Faça login para salvar favoritos.');
      openAuth('login');
      return;
    }

    const wasFavorite = favoriteIds.includes(id);
    setFavoriteIds((prev) =>
      wasFavorite ? prev.filter((item) => item !== id) : [...prev, id]
    );

    try {
      const res = await fetch(`${API_URL}/api/favoritos/${id}`, {
        method: wasFavorite ? 'DELETE' : 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('request failed');
      showToast(
        wasFavorite ? 'Removido dos favoritos.' : 'Adicionado aos favoritos.'
      );
    } catch {
      setFavoriteIds((prev) =>
        wasFavorite ? [...prev, id] : prev.filter((item) => item !== id)
      );
      showToast('Não foi possível atualizar os favoritos.');
    }
  };

  const handleOpenPayment = (product, size) => {
    if (!token || !user) {
      showToast('Faça login para selecionar a forma de pagamento.');
      openAuth('login');
      return;
    }
    setCheckoutItem({ product, size });
  };

  const handleConfirmOrder = async (formaPagamento) => {
    if (!checkoutItem?.product || !token) return;
    setSubmittingOrder(true);
    try {
      const res = await fetch(`${API_URL}/api/pedidos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          forma_pagamento: formaPagamento,
          frete: Math.max(
            0,
            Number(checkoutItem.product.shipping ?? checkoutItem.product.frete ?? 0) || 0
          ),
          itens: [
            {
              produto_id: checkoutItem.product.id,
              quantidade: 1,
              tamanho: checkoutItem.size || 'M',
              preco_unitario: checkoutItem.product.price,
            },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.erro || 'Erro ao registrar pedido.');
        return;
      }
      setCheckoutItem(null);
      showToast(`Pedido ${data.codigo} registrado (${formaPagamento})!`);
      navigate('/pedidos');
    } catch {
      showToast('Não foi possível conectar ao servidor.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <ProductModalContext.Provider
      value={{
        openProduct: (product) => setSelectedProduct(product),
        isFavorite,
        toggleFavorite,
      }}
    >
      <div className="page-shell">
        <Navbar onOpenAuth={openAuth} />
        <main className="page-main">{children}</main>
        <RodapePage />
        <Cadastro
          key={`${authModal.mode}-${authModal.open}`}
          visible={authModal.open}
          initialMode={authModal.mode}
          onClose={closeAuth}
          onSuccess={showToast}
        />
        <ProductModal
          key={selectedProduct?.id || 'closed'}
          product={selectedProduct}
          isFavorite={
            selectedProduct ? favoriteIds.includes(selectedProduct.id) : false
          }
          onToggleFavorite={toggleFavorite}
          onAddToBag={handleOpenPayment}
          onClose={() => setSelectedProduct(null)}
        />
        <PaymentModal
          item={checkoutItem}
          submitting={submittingOrder}
          onConfirmOrder={handleConfirmOrder}
          onClose={() => setCheckoutItem(null)}
        />
        {toast && <div className="toast-banner">{toast}</div>}
      </div>
    </ProductModalContext.Provider>
  );
}
