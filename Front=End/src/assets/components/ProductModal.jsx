import { useState } from 'react';
import {
  formatBRL,
  resolveColorHex,
  resolveColorLabel,
} from '../../data/mockData';

const ALL_SIZES = ['P', 'M', 'G', 'GG'];

export default function ProductModal({
  product,
  isFavorite,
  onToggleFavorite,
  onAddToBag,
  onClose,
}) {
  const [selectedSize, setSelectedSize] = useState(
    product?.sizes?.[1] || product?.sizes?.[0] || 'M'
  );

  if (!product) return null;

  const colors = product.colors?.length
    ? product.colors
    : [product.color || 'rose'];

  return (
    <div
      className="product-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className="product-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
      >
        <div className="product-modal-left">
          <div className="product-modal-image-box">
            <img src={product.image} alt={product.name} />
          </div>
        </div>

        <div className="product-modal-right">
          <div className="product-modal-top">
            <span className="product-modal-badge">
              {product.category} • Moda casual
            </span>
            <button
              type="button"
              className="product-modal-close"
              onClick={onClose}
              aria-label="Fechar"
            >
              ×
            </button>
          </div>

          <h2 id="product-modal-title" className="product-modal-title">
            {product.name}
          </h2>
          <p className="product-modal-price">{formatBRL(product.price)}</p>

          <div className="product-modal-divider" />

          <h3 className="product-modal-section-label">Descrição técnica</h3>
          <p className="product-modal-desc">{product.description}</p>

          <div className="product-modal-size-section" style={{ marginBottom: '14px' }}>
            <span className="product-modal-size-label">Tamanho</span>
            <div className="product-modal-sizes">
              {ALL_SIZES.map((size) => {
                const available = product.sizes?.includes(size);
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={!available}
                    className={`product-modal-size-btn ${active ? 'active' : ''}`}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="product-modal-size-section">
            <span className="product-modal-size-label">Cores disponíveis</span>
            <div className="color-swatches" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {colors.map((c) => (
                <span
                  key={c}
                  title={resolveColorLabel(c)}
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    backgroundColor: resolveColorHex(c),
                    border: '2px solid #E5D4D8',
                    display: 'inline-block',
                  }}
                />
              ))}
            </div>
          </div>

          <div className="product-modal-divider" />

          <div className="product-modal-actions">
            <button
              type="button"
              className="btn-primary-pill product-modal-bag-btn"
              onClick={() => {
                onAddToBag?.(product, selectedSize);
                onClose?.();
              }}
            >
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
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <span>Selecionar a forma de pagamento</span>
            </button>

            <button
              type="button"
              className={`product-modal-fav-btn ${isFavorite ? 'active' : ''}`}
              onClick={() => onToggleFavorite?.(product.id)}
              aria-label={
                isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'
              }
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill={isFavorite ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
