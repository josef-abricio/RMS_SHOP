import { createContext, useContext, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Navbar from './Navbar';
import RodapePage from './Rodape';
import Cadastro from './Pop_entrar';
import ProductModal from './ProductModal';
import PaymentModal from './PaymentModal';
import { PRODUCTS } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const ProductModalContext = createContext({
  openProduct: () => {},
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
  const [favoriteIds, setFavoriteIds] = useState(() =>
    PRODUCTS.filter((p) => p.favorite).map((p) => p.id)
  );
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

  const toggleFavorite = (id) => {
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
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
      value={{ openProduct: (product) => setSelectedProduct(product) }}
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
