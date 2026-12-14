import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import '../assets/Roupas.css';
import Layout from '../assets/components/Layout';
import ProductCard from '../assets/components/ProductCard';
import {
  COLOR_OPTIONS,
  formatBRL,
  mapApiProduct,
  resolveColorHex,
  resolveColorLabel,
} from '../data/mockData';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const CLOTHING_TYPES = ['Vestidos', 'Conjuntos', 'Blusas', 'Formal'];

export default function Roupas() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tipoParam = searchParams.get('tipo');
  const queryParam = searchParams.get('q') || '';
  const showAll = searchParams.get('all') === '1';

  const selectedType =
    tipoParam !== null ? tipoParam : queryParam || showAll ? '' : 'Vestidos';

  const [products, setProducts] = useState([]);
  const [paletteColors, setPaletteColors] = useState(COLOR_OPTIONS);
  const [selectedSize, setSelectedSize] = useState('');
  const [maxPrice, setMaxPrice] = useState(250);
  const [selectedColor, setSelectedColor] = useState('');
  const [sortBy, setSortBy] = useState('relevante');

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_URL}/api/produtos`)
      .then((res) => (res.ok ? res.json() : []))
      .then((rows) => {
        if (!cancelled && Array.isArray(rows)) {
          setProducts(rows.map(mapApiProduct));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_URL}/api/cores`)
      .then((res) => (res.ok ? res.json() : []))
      .then((rows) => {
        if (!cancelled && Array.isArray(rows) && rows.length > 0) {
          setPaletteColors(rows);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const handleTypeChange = (type) => {
    const next = new URLSearchParams(searchParams);
    next.delete('all');
    next.set('tipo', type);
    setSearchParams(next);
  };

  const availableColors = useMemo(() => {
    const map = new Map();
    paletteColors.forEach((c) => map.set(c.id, c));
    products.forEach((p) => {
      (p.colors || []).forEach((id) => {
        if (!map.has(id)) {
          map.set(id, {
            id,
            label: resolveColorLabel(id),
            hex: resolveColorHex(id),
          });
        }
      });
    });
    return Array.from(map.values());
  }, [paletteColors, products]);

  const availableSizes = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      (p.sizes || []).forEach((s) => set.add(s));
    });
    return Array.from(set);
  }, [products]);

  const priceCeiling = useMemo(() => {
    if (products.length === 0) return 250;
    const highest = products.reduce(
      (max, p) => Math.max(max, Number(p.price) || 0),
      0
    );
    return Math.max(1, Math.ceil(highest));
  }, [products]);

  useEffect(() => {
    setMaxPrice(priceCeiling);
  }, [priceCeiling]);

  const handleClear = () => {
    setSelectedSize('');
    setMaxPrice(priceCeiling);
    setSelectedColor('');
    setSortBy('relevante');
    setSearchParams({ all: '1' });
  };

  const filteredProducts = useMemo(() => {
    const q = queryParam.trim().toLowerCase();
    const list = products.filter((p) => {
      if (selectedType && p.type !== selectedType) return false;
      if (selectedSize && !p.sizes.includes(selectedSize)) return false;
      if (p.price > maxPrice) return false;
      if (
        selectedColor &&
        !(p.colors || [p.color]).includes(selectedColor)
      ) {
        return false;
      }
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q) &&
        !p.type.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'menor') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'maior') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'alfabetica') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [
    products,
    selectedType,
    selectedSize,
    maxPrice,
    selectedColor,
    sortBy,
    queryParam,
  ]);

  const headingText = queryParam
    ? `Resultados para "${queryParam}"`
    : selectedType
      ? `Resultados para ${selectedType.toLowerCase()}`
      : 'Todas as peças';

  return (
    <Layout>
      <div className="roupas-header">
        <div className="roupas-title-wrap">
          <h1 className="roupas-title">{headingText}</h1>
          <span className="roupas-count">
            {filteredProducts.length}{' '}
            {filteredProducts.length === 1 ? 'peça' : 'peças'}
          </span>
        </div>

        <div className="roupas-sort">
          <label htmlFor="ordem">Ordenar por:</label>
          <select
            id="ordem"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="relevante">Mais relevante</option>
            <option value="menor">Menor preço</option>
            <option value="maior">Maior preço</option>
            <option value="alfabetica">Ordem alfabética</option>
          </select>
        </div>
      </div>

      <div className="roupas-layout">
        <aside className="filter-card">
          <div className="filter-header">
            <h2>Filtrar por</h2>
            <button
              type="button"
              className="filter-clear-btn"
              onClick={handleClear}
            >
              Limpar
            </button>
          </div>

          <div className="filter-group">
            <div className="filter-group-title">Tipo de roupa</div>
            <div className="filter-radio-list">
              {CLOTHING_TYPES.map((type) => (
                <label key={type} className="filter-radio-item">
                  <input
                    type="radio"
                    name="tipo"
                    checked={selectedType === type}
                    onChange={() => handleTypeChange(type)}
                  />
                  <span>{type}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <div className="filter-group-title">Tamanho</div>
            <div className="size-pills">
              {availableSizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  className={`size-pill-btn ${selectedSize === size ? 'active' : ''}`}
                  onClick={() =>
                    setSelectedSize((prev) => (prev === size ? '' : size))
                  }
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <div className="filter-group-title">
              <span>Preço</span>
              <span className="price-value-label">
                Até {formatBRL(maxPrice)}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max={priceCeiling}
              step="1"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="price-range-input"
              aria-label="Preço máximo"
            />
            <div className="price-bounds">
              <span>{formatBRL(0)}</span>
              <span>{formatBRL(priceCeiling)}</span>
            </div>
          </div>

          <div className="filter-group">
            <div className="filter-group-title">Cor</div>
            <div className="color-swatches">
              {availableColors.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  title={color.label}
                  aria-label={color.label}
                  className={`color-swatch-btn ${
                    selectedColor === color.id ? 'active' : ''
                  }`}
                  style={{ backgroundColor: color.hex }}
                  onClick={() =>
                    setSelectedColor((prev) =>
                      prev === color.id ? '' : color.id
                    )
                  }
                />
              ))}
            </div>
          </div>
        </aside>

        <div>
          {filteredProducts.length > 0 ? (
            <div className="roupas-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  showFavoriteBtn
                />
              ))}
            </div>
          ) : (
            <div className="roupas-empty">
              <p>Nenhuma peça encontrada com os filtros selecionados.</p>
              <button
                type="button"
                className="btn-primary-pill"
                onClick={handleClear}
              >
                Limpar filtros
              </button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
