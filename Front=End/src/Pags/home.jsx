import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../assets/Home.css';
import Layout from '../assets/components/Layout';
import ProductCard from '../assets/components/ProductCard';
import { mapApiProduct } from '../data/mockData';
import cabideImg from '../img/cabide.png';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function Home() {
  const navigate = useNavigate();
  const [storyOpen, setStoryOpen] = useState(false);
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_URL}/api/produtos?destaque=1`)
      .then((res) => (res.ok ? res.json() : []))
      .then((rows) => {
        if (!cancelled && Array.isArray(rows)) {
          setFeaturedProducts(rows.slice(0, 8).map(mapApiProduct));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Layout>
      <section className="hero-card">
        <div className="hero-copy">
          <span className="hero-badge">Moda casual</span>
          <h1 className="hero-title">
            Sua nova loja de roupas on-line favorita!
          </h1>
          <p className="hero-subtitle">
            Aqui você encontra as melhores peças para acompanhar sua rotina,
            seja no trabalho ou naquele compromisso especial — porque se sentir
            linda é a melhor forma de se sentir confiante.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn-primary-pill"
              onClick={() => navigate('/roupas')}
            >
              Explorar coleção
            </button>
            <button
              type="button"
              className="btn-soft-pill"
              onClick={() => setStoryOpen(true)}
            >
              Nossa história
            </button>
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="hero-circle">
            <span className="hero-sparkle top">✦</span>
            <span className="hero-sparkle bottom">✦</span>
            <img src={cabideImg} alt="Cabide com laço rosa" />
          </div>
        </div>

        <div className="hero-features">
          <div className="hero-feature-card">
            <div className="hero-feature-icon" aria-hidden="true">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 11V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4" />
                <path d="M2 11h20v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5z" />
                <path d="M6 18v2M18 18v2" />
              </svg>
            </div>
            <div>
              <div className="hero-feature-title">Conforto</div>
              <div className="hero-feature-desc">
                Tecidos leves para o dia todo
              </div>
            </div>
          </div>

          <div className="hero-feature-card">
            <div className="hero-feature-icon" aria-hidden="true">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <polyline points="9 12 11 14 15 10" />
              </svg>
            </div>
            <div>
              <div className="hero-feature-title">Segurança</div>
              <div className="hero-feature-desc">
                Compra protegida e troca fácil
              </div>
            </div>
          </div>

          <div className="hero-feature-card">
            <div className="hero-feature-icon" aria-hidden="true">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 3h12l3 6-9 12L3 9l3-6z" />
              </svg>
            </div>
            <div>
              <div className="hero-feature-title">Estilo</div>
              <div className="hero-feature-desc">
                Curadoria feminina e versátil
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="section-header">
          <h2 className="section-title">Roupas em estoque</h2>
          <button
            type="button"
            className="section-link"
            onClick={() => navigate('/roupas')}
          >
            <span>Ver todas as peças</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>

        {featuredProducts.length > 0 ? (
          <div className="home-products-grid">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                showFavoriteBtn
              />
            ))}
          </div>
        ) : (
          <div className="roupas-empty">
            <p>Nenhuma peça em destaque no momento.</p>
          </div>
        )}
      </section>

      {storyOpen && (
        <div
          className="story-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setStoryOpen(false);
          }}
        >
          <div className="story-modal-card" role="dialog" aria-modal="true">
            <h3>Nossa história</h3>
            <p>
              A Ramos Shop nasceu do desejo de unir leveza, caimento impecável e
              preços justos em peças que acompanham você em todos os momentos.
              Cada coleção é pensada com carinho para valorizar seu estilo com
              conforto e autenticidade.
            </p>
            <button
              type="button"
              className="btn-primary-pill"
              onClick={() => setStoryOpen(false)}
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
}
