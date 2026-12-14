import { useRef, useState } from 'react';
import {
  formatBRL,
  resolveColorHex,
  resolveColorLabel,
} from '../../data/mockData';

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
  const [activeImage, setActiveImage] = useState(0);
  const galleryRef = useRef(null);

  if (!product) return null;

  const sizes = product.sizes?.length ? product.sizes : ['P', 'M', 'G'];

  const images = product.images?.length
    ? product.images
    : product.image
      ? [product.image]
      : [];

  const colors = product.colors?.length
    ? product.colors
    : [product.color || 'rose'];

  const goToImage = (index) => {
    const track = galleryRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(index, images.length - 1));
    track.scrollTo({ left: clamped * track.clientWidth, behavior: 'smooth' });
    setActiveImage(clamped);
  };

  const handleGalleryScroll = () => {
    const track = galleryRef.current;
    if (!track) return;
    const index = Math.round(track.scrollLeft / track.clientWidth);
    setActiveImage((prev) => (prev === index ? prev : index));
  };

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
          <div className="product-modal-gallery">
            <div
              className="product-modal-gallery-track"
              ref={galleryRef}
              onScroll={handleGalleryScroll}
            >
              {images.map((src, index) => (
                <div className="product-modal-slide" key={index}>
                  <img
                    src={src}
                    alt={`${product.name} - foto ${index + 1}`}
                    draggable="false"
                  />
                </div>
              ))}
            </div>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  className="product-modal-nav prev"
                  onClick={() => goToImage(activeImage - 1)}
                  disabled={activeImage === 0}
                  aria-label="Foto anterior"
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="product-modal-nav next"
                  onClick={() => goToImage(activeImage + 1)}
                  disabled={activeImage === images.length - 1}
                  aria-label="Próxima foto"
                >
                  ›
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="product-modal-thumbs">
              {images.map((src, index) => (
                <button
                  key={index}
                  type="button"
                  className={`product-modal-thumb ${
                    activeImage === index ? 'active' : ''
                  }`}
                  onClick={() => goToImage(index)}
                  aria-label={`Ver foto ${index + 1}`}
                >
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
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
              {sizes.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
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
