import { useEffect, useState } from 'react';
import '../assets/Pedidos.css';
import Layout from '../assets/components/Layout';
import NavegationPedidos from '../assets/components/NavegationPedidos';
import ProductCard from '../assets/components/ProductCard';
import { parseProductImages } from '../data/mockData';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function Favoritos() {
  const { token } = useAuth();
  const [favoriteProducts, setFavoriteProducts] = useState([]);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!token) {
      setFavoriteProducts([]);
      return;
    }

    let cancelled = false;
    async function loadFavorites() {
      try {
        const res = await fetch(`${API_URL}/api/favoritos`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && Array.isArray(data)) {
          setFavoriteProducts(
            data.map((p) => {
              const images = parseProductImages(p);
              return {
                id: p.id,
                name: p.nome,
                category: p.categoria,
                type: p.tipo,
                price: Number(p.preco),
                sizes: p.tamanhos ? p.tamanhos.split(',') : ['P', 'M', 'G'],
                color: p.cor,
                image: images[0] || '',
                images,
              };
            })
          );
        }
      } catch {
        // Keep empty state if server unreachable
      }
    }

    loadFavorites();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleToggleFavorite = async (id) => {
    const removed = favoriteProducts.find((item) => item.id === id);
    setFavoriteProducts((prev) => prev.filter((item) => item.id !== id));
    if (!token) return;
    try {
      const res = await fetch(`${API_URL}/api/favoritos/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('request failed');
    } catch {
      if (removed) {
        setFavoriteProducts((prev) =>
          prev.some((item) => item.id === id) ? prev : [removed, ...prev]
        );
      }
      setToast('Não foi possível remover dos favoritos.');
      setTimeout(() => setToast(''), 2500);
    }
  };

  const handleAddToBag = (product) => {
    setToast(`${product.name} adicionado à sacola!`);
    setTimeout(() => setToast(''), 2500);
  };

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
                  fill="currentColor"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </div>
              <div>
                <h1 className="account-section-title">Favoritos</h1>
                <p className="account-section-subtitle">
                  Suas peças salvas para conferir e comprar quando quiser.
                </p>
              </div>
            </div>

            <span className="favoritos-count">
              {favoriteProducts.length}{' '}
              {favoriteProducts.length === 1 ? 'peça salva' : 'peças salvas'}
            </span>
          </div>

          {favoriteProducts.length > 0 ? (
            <div className="favoritos-grid">
              {favoriteProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  showFavoriteBtn
                  isFavorite
                  onToggleFavorite={handleToggleFavorite}
                  showAddToBag
                  onAddToBag={handleAddToBag}
                />
              ))}
            </div>
          ) : (
            <div className="roupas-empty">
              <p>Você ainda não tem peças salvas nos favoritos.</p>
            </div>
          )}
        </section>
      </div>

      {toast && <div className="toast-banner">{toast}</div>}
    </Layout>
  );
}
