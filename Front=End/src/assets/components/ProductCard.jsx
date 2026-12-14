import { formatBRL } from '../../data/mockData';
import { useProductModal } from './Layout';

export default function ProductCard({
  product,
  showFavoriteBtn = false,
  isFavorite,
  onToggleFavorite,
  showAddToBag = false,
  onAddToBag,
}) {
  const {
    openProduct,
    isFavorite: isFavoriteFromContext,
    toggleFavorite: toggleFavoriteFromContext,
  } = useProductModal();

  const favorite =
    isFavorite ?? isFavoriteFromContext?.(product.id) ?? false;
  const handleToggleFavorite =
    onToggleFavorite ?? toggleFavoriteFromContext;

  return (
    <article
      className="product-card"
      onClick={() => openProduct(product)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openProduct(product);
        }
      }}
    >
      <div className="product-card-img-wrap">
        <img src={product.image} alt={product.name} />
        {showFavoriteBtn && (
          <button
            type="button"
            className="product-fav-btn"
            onClick={(e) => {
              e.stopPropagation();
              handleToggleFavorite?.(product.id);
            }}
            aria-label={
              favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'
            }
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill={favorite ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </button>
        )}
      </div>

      <span className="product-card-category">{product.category}</span>
      <h3 className="product-card-title">{product.name}</h3>
      <p className="product-card-price">{formatBRL(product.price)}</p>

      {showAddToBag && (
        <button
          type="button"
          className="product-card-bag-btn"
          onClick={(e) => {
            e.stopPropagation();
            onAddToBag?.(product);
          }}
        >
          <svg
            width="14"
            height="14"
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
      )}
    </article>
  );
}
