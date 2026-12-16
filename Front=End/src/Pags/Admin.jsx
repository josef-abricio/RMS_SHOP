import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import '../assets/Admin.css';
import Layout from '../assets/components/Layout';
import { useAuth } from '../context/AuthContext';
import { COLOR_OPTIONS, formatBRL, parseProductImages } from '../data/mockData';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const MAX_IMAGES = 8;
const parseSizes = (text) =>
  Array.from(
    new Set(
      String(text)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
const DEFAULT_SIZES_TEXT = 'P, M, G';
const STATUS_OPTIONS = ['Confirmado', 'Em preparo', 'Em entrega', 'Entregue'];
const PAYMENT_STATUS_OPTIONS = [
  'Aguardando pagamento',
  'Pago',
  'Pagar presencialmente',
];

export default function Admin() {
  const { token } = useAuth();
  const [tab, setTab] = useState('graficos');
  const [toast, setToast] = useState('');

  const [stats, setStats] = useState({
    resumo: {
      totalFaturamento: 0,
      totalPedidos: 0,
      totalProdutos: 0,
      ticketMedio: 0,
    },
    faturamentoMensal: [],
    tiposMaisRequisitados: [],
  });
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const [form, setForm] = useState({
    nome: '',
    categoria: 'Vestido',
    tipo: 'Vestidos',
    preco: '',
    frete: '',
    cores: ['rose'],
    imagens: [],
    descricao: '',
    destaque: true,
  });
  const [sizesText, setSizesText] = useState(DEFAULT_SIZES_TEXT);
  const [palette, setPalette] = useState(COLOR_OPTIONS);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [newColorHex, setNewColorHex] = useState('#D48A95');
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const compressImage = (file) =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result;
        const img = new Image();
        img.onload = () => {
          const maxSide = 1400;
          let { width, height } = img;
          if (width > maxSide || height > maxSide) {
            const ratio = Math.min(maxSide / width, maxSide / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = () => resolve(dataUrl);
        img.src = dataUrl;
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });

  const handleImageFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) =>
      f.type.startsWith('image/')
    );
    if (files.length === 0) {
      showToast('Selecione apenas arquivos de imagem.');
      return;
    }

    const available = MAX_IMAGES - form.imagens.length;
    if (available <= 0) {
      showToast(`Limite de ${MAX_IMAGES} imagens por peça.`);
      return;
    }
    if (files.length > available) {
      showToast(`Só é possível adicionar até ${MAX_IMAGES} imagens.`);
    }

    const dataUrls = await Promise.all(
      files.slice(0, available).map((file) => compressImage(file))
    );
    const valid = dataUrls.filter(Boolean);

    setForm((prev) => ({
      ...prev,
      imagens: [...prev.imagens, ...valid].slice(0, MAX_IMAGES),
    }));
  };

  const removeImage = (index) => {
    setForm((prev) => ({
      ...prev,
      imagens: prev.imagens.filter((_, i) => i !== index),
    }));
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const loadAll = useCallback(async () => {
    if (!token) return;
    try {
      const [statsRes, prodRes, ordRes] = await Promise.all([
        fetch(`${API_URL}/api/admin/estatisticas`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/api/produtos`),
        fetch(`${API_URL}/api/admin/pedidos`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (statsRes.ok) {
        setStats(await statsRes.json());
      }
      if (prodRes.ok) {
        setProducts(await prodRes.json());
      }
      if (ordRes.ok) {
        setOrders(await ordRes.json());
      }
    } catch {
      // ignore if offline
    }
  }, [token]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const loadColors = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/cores`);
      if (res.ok) {
        const rows = await res.json();
        if (Array.isArray(rows) && rows.length > 0) {
          setPalette(rows);
        }
      }
    } catch {
      // keep the default palette when offline
    }
  }, []);

  useEffect(() => {
    loadColors();
  }, [loadColors]);

  const availableColors = useMemo(() => palette, [palette]);

  const handleRemoveColor = async (colorId) => {
    try {
      const res = await fetch(
        `${API_URL}/api/admin/cores/${encodeURIComponent(colorId)}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        showToast(data.erro || 'Erro ao remover cor.');
        return;
      }
    } catch {
      showToast('Erro ao conectar ao servidor.');
      return;
    }

    setPalette((prev) => prev.filter((c) => c.id !== colorId));
    setForm((prev) => {
      const remaining = prev.cores.filter((c) => c !== colorId);
      if (remaining.length > 0) {
        return { ...prev, cores: remaining };
      }
      const fallback = availableColors.find((c) => c.id !== colorId);
      return { ...prev, cores: fallback ? [fallback.id] : [] };
    });
    showToast('Cor removida do catálogo.');
  };

  const toggleColor = (colorId) => {
    setForm((prev) => {
      const exists = prev.cores.includes(colorId);
      if (exists && prev.cores.length === 1) return prev;
      return {
        ...prev,
        cores: exists
          ? prev.cores.filter((c) => c !== colorId)
          : [...prev.cores, colorId],
      };
    });
  };

  const handleAddCustomColor = async () => {
    const hex = newColorHex.toUpperCase();
    try {
      const res = await fetch(`${API_URL}/api/admin/cores`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ hex, label: hex }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.erro || 'Erro ao adicionar cor.');
        return;
      }

      setPalette((prev) =>
        prev.some((c) => c.id === data.id) ? prev : [...prev, data]
      );
      setForm((prev) => ({
        ...prev,
        cores: prev.cores.includes(data.id) ? prev.cores : [...prev.cores, data.id],
      }));
      setShowColorPicker(false);
      showToast('Cor adicionada ao catálogo.');
    } catch {
      showToast('Erro ao conectar ao servidor.');
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      nome: '',
      categoria: 'Vestido',
      tipo: 'Vestidos',
      preco: '',
      frete: '',
      cores: [availableColors[0]?.id || 'rose'],
      imagens: [],
      descricao: '',
      destaque: true,
    });
    setSizesText(DEFAULT_SIZES_TEXT);
  };

  const handleEditClick = (p) => {
    setEditingId(p.id);
    const parsedColors = p.cor
      ? String(p.cor)
          .split(',')
          .map((c) => c.trim())
          .filter(Boolean)
      : [];
    setForm({
      nome: p.nome || '',
      categoria: p.categoria || 'Vestido',
      tipo: p.tipo || 'Vestidos',
      preco: p.preco ?? '',
      frete: Number(p.frete) > 0 ? p.frete : '',
      cores:
        parsedColors.length > 0
          ? parsedColors
          : [availableColors[0]?.id || 'rose'],
      imagens: parseProductImages(p),
      descricao: p.descricao === 'Ausência' ? '' : p.descricao || '',
      destaque: Boolean(p.destaque),
    });
    setSizesText(
      p.tamanhos ? p.tamanhos.split(',').map((s) => s.trim()).filter(Boolean).join(', ') : DEFAULT_SIZES_TEXT
    );
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const url = editingId
        ? `${API_URL}/api/admin/produtos/${editingId}`
        : `${API_URL}/api/admin/produtos`;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          imagem_url: form.imagens[0] || '',
          imagens_url: form.imagens,
          tamanhos: parseSizes(sizesText),
          cor: form.cores.join(','),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.erro || 'Erro ao salvar roupa.');
        return;
      }
      showToast(
        editingId
          ? `"${data.nome}" atualizada com sucesso!`
          : `"${data.nome}" adicionada ao catálogo!`
      );
      resetForm();
      loadAll();
    } catch {
      showToast('Erro ao conectar ao servidor.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveProduct = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/admin/produtos/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        showToast('Peça removida do catálogo.');
        loadAll();
      }
    } catch {
      showToast('Erro ao remover peça.');
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(
        `${API_URL}/api/admin/pedidos/${orderId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );
      if (res.ok) {
        showToast(`Status atualizado para "${newStatus}".`);
        loadAll();
      }
    } catch {
      showToast('Erro ao atualizar status.');
    }
  };

  const handleUpdatePaymentStatus = async (orderId, newPaymentStatus) => {
    try {
      const res = await fetch(
        `${API_URL}/api/admin/pedidos/${orderId}/pagamento`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status_pagamento: newPaymentStatus }),
        }
      );
      if (res.ok) {
        showToast(`Pagamento atualizado para "${newPaymentStatus}".`);
        loadAll();
      }
    } catch {
      showToast('Erro ao atualizar pagamento.');
    }
  };

  const maxTypeQty = Math.max(
    1,
    ...stats.tiposMaisRequisitados.map((t) => t.quantidade)
  );
  const maxMonthRev = Math.max(
    1,
    ...stats.faturamentoMensal.map((m) => m.faturamento)
  );

  return (
    <Layout>
      <div className="admin-header">
        <div>
          <h1 className="admin-title">Painel Administrativo</h1>
          <p className="admin-subtitle">
            Gerencie peças, acompanhe pedidos e visualize o desempenho da loja.
          </p>
        </div>

        <div className="admin-tabs">
          <button
            type="button"
            className={`admin-tab-btn ${tab === 'graficos' ? 'active' : ''}`}
            onClick={() => setTab('graficos')}
          >
            Gráficos &amp; Resumo
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${tab === 'roupas' ? 'active' : ''}`}
            onClick={() => setTab('roupas')}
          >
            Adicionar Roupas
          </button>
          <button
            type="button"
            className={`admin-tab-btn ${tab === 'pedidos' ? 'active' : ''}`}
            onClick={() => setTab('pedidos')}
          >
            Pedidos ({orders.length})
          </button>
        </div>
      </div>

      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-label">Dinheiro adquirido (Total)</div>
          <div className="admin-kpi-value">
            {formatBRL(stats.resumo.totalFaturamento)}
          </div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-label">Pedidos realizados</div>
          <div className="admin-kpi-value">{stats.resumo.totalPedidos}</div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-label">Peças cadastradas</div>
          <div className="admin-kpi-value">{stats.resumo.totalProdutos}</div>
        </div>
        <div className="admin-kpi-card">
          <div className="admin-kpi-label">Ticket médio</div>
          <div className="admin-kpi-value">
            {formatBRL(stats.resumo.ticketMedio)}
          </div>
        </div>
      </div>

      {tab === 'graficos' && (
        <div className="admin-charts-grid">
          <div className="admin-panel">
            <h2 className="admin-panel-title">
              Tipos de roupas mais requisitadas
            </h2>
            <p className="admin-panel-sub">
              Quantidade total vendida por categoria de roupa.
            </p>

            {stats.tiposMaisRequisitados.length === 0 ? (
              <div className="chart-empty">
                Ainda não há pedidos registrados para exibir os tipos mais
                requisitados.
              </div>
            ) : (
              <div className="bar-chart-list">
                {stats.tiposMaisRequisitados.map((item) => {
                  const pct = Math.round((item.quantidade / maxTypeQty) * 100);
                  return (
                    <div key={item.tipo} className="bar-chart-row">
                      <div className="bar-chart-labels">
                        <span>{item.tipo}</span>
                        <span>
                          {item.quantidade} un. ({formatBRL(item.receita)})
                        </span>
                      </div>
                      <div className="bar-chart-track">
                        <div
                          className="bar-chart-fill"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="admin-panel">
            <h2 className="admin-panel-title">Dinheiro adquirido por mês</h2>
            <p className="admin-panel-sub">
              Faturamento mensal somado a partir dos pedidos realizados.
            </p>

            {stats.faturamentoMensal.length === 0 ? (
              <div className="chart-empty">
                Ainda não há faturamento mensal registrado.
              </div>
            ) : (
              <div className="monthly-chart-wrap">
                {stats.faturamentoMensal.map((m) => {
                  const heightPct = Math.max(
                    10,
                    Math.round((m.faturamento / maxMonthRev) * 100)
                  );
                  return (
                    <div key={m.mes} className="monthly-col">
                      <span className="monthly-col-val">
                        {formatBRL(m.faturamento)}
                      </span>
                      <div
                        className="monthly-col-bar"
                        style={{ height: `${heightPct}%` }}
                        title={`${m.mes}: ${formatBRL(m.faturamento)} (${m.pedidos} pedidos)`}
                      />
                      <span className="monthly-col-label">{m.mes}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'roupas' && (
        <div className="admin-product-layout">
          <form className="admin-panel" onSubmit={handleAddProduct}>
            <h2 className="admin-panel-title">
              {editingId ? 'Editar roupa' : 'Adicionar nova roupa'}
            </h2>
            <p className="admin-panel-sub">
              Defina preço, categoria, descrição técnica e tamanhos disponíveis.
            </p>

            <div className="admin-form-grid">
              <div className="admin-field full">
                <label htmlFor="prod-nome">Nome da peça</label>
                <input
                  id="prod-nome"
                  type="text"
                  placeholder="Ex: Vestido midi envelope rosé"
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  required
                />
              </div>

              <div className="admin-field">
                <label htmlFor="prod-cat">Categoria</label>
                <select
                  id="prod-cat"
                  value={form.categoria}
                  onChange={(e) =>
                    setForm({ ...form, categoria: e.target.value })
                  }
                >
                  <option value="Vestido">Vestido</option>
                  <option value="Blusa">Blusa</option>
                  <option value="Conjunto">Conjunto</option>
                  <option value="Camiseta">Camiseta</option>
                  <option value="Saia">Saia</option>
                  <option value="Formal">Formal</option>
                </select>
              </div>

              <div className="admin-field">
                <label htmlFor="prod-tipo">Tipo (filtro)</label>
                <select
                  id="prod-tipo"
                  value={form.tipo}
                  onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                >
                  <option value="Vestidos">Vestidos</option>
                  <option value="Conjuntos">Conjuntos</option>
                  <option value="Blusas">Blusas</option>
                  <option value="Formal">Formal</option>
                </select>
              </div>

              <div className="admin-field full">
                <label htmlFor="prod-preco">Preço (R$)</label>
                <input
                  id="prod-preco"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="99999999.99"
                  placeholder="89.90"
                  value={form.preco}
                  onChange={(e) => setForm({ ...form, preco: e.target.value })}
                  required
                />
              </div>

              <div className="admin-field full">
                <label htmlFor="prod-frete">Frete (R$)</label>
                <input
                  id="prod-frete"
                  type="number"
                  step="0.01"
                  min="0"
                  max="99999999.99"
                  placeholder="Deixe vazio ou 0 para frete grátis"
                  value={form.frete}
                  onChange={(e) => setForm({ ...form, frete: e.target.value })}
                />
                <span className="admin-sizes-hint">
                  Deixe vazio ou 0 para frete grátis.
                </span>
              </div>

              <div className="admin-field full">
                <label htmlFor="prod-tamanhos">Tamanhos disponíveis</label>
                <input
                  id="prod-tamanhos"
                  type="text"
                  placeholder="Ex: P, M, G, GG ou 38, 40, 42"
                  value={sizesText}
                  onChange={(e) => setSizesText(e.target.value)}
                  required
                />
                <span className="admin-sizes-hint">
                  Digite os tamanhos separados por vírgula.
                </span>
                {parseSizes(sizesText).length > 0 && (
                  <div className="admin-sizes-row" style={{ marginTop: '8px' }}>
                    {parseSizes(sizesText).map((s) => (
                      <span key={s} className="size-pill-btn active">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="admin-field full">
                <label>Cores disponíveis</label>
                <div className="admin-color-swatches">
                  {availableColors.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      title={c.label}
                      aria-label={c.label}
                      className={`admin-color-swatch-btn ${
                        form.cores.includes(c.id) ? 'active' : ''
                      }`}
                      style={{ backgroundColor: c.hex }}
                      onClick={() => toggleColor(c.id)}
                    />
                  ))}
                </div>
              </div>

              <div className="admin-field full">
                <label>Imagens da peça (opcional)</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    handleImageFiles(e.target.files);
                    e.target.value = '';
                  }}
                />

                <div
                  className={`admin-dropzone ${isDragging ? 'dragging' : ''}`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleImageFiles(e.dataTransfer.files);
                  }}
                >
                  {form.imagens.length === 0 ? (
                    <>
                      <button
                        type="button"
                        className="btn-soft-pill"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Selecionar imagens do computador
                      </button>
                      <span className="admin-dropzone-text">
                        ou arraste e solte imagens aqui
                      </span>
                    </>
                  ) : (
                    <div className="admin-image-grid">
                      {form.imagens.map((src, index) => (
                        <div key={index} className="admin-image-item">
                          <img src={src} alt={`Imagem ${index + 1}`} />
                          {index === 0 && (
                            <span className="admin-image-badge">Capa</span>
                          )}
                          <button
                            type="button"
                            className="admin-image-remove"
                            onClick={() => removeImage(index)}
                            aria-label={`Remover imagem ${index + 1}`}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                      {form.imagens.length < MAX_IMAGES && (
                        <button
                          type="button"
                          className="admin-image-add"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <span>+</span>
                          <small>Adicionar</small>
                        </button>
                      )}
                    </div>
                  )}
                </div>
                <span className="admin-sizes-hint">
                  A primeira foto será a capa. Até {MAX_IMAGES} imagens por peça.
                </span>
              </div>

              <div className="admin-field full">
                <label htmlFor="prod-desc">Descrição técnica</label>
                <textarea
                  id="prod-desc"
                  placeholder="Descreva o tecido, caimento e ocasião de uso..."
                  value={form.descricao}
                  onChange={(e) =>
                    setForm({ ...form, descricao: e.target.value })
                  }
                />
              </div>

              <div className="admin-field full">
                <label className="admin-checkbox-row">
                  <input
                    type="checkbox"
                    checked={form.destaque}
                    onChange={(e) =>
                      setForm({ ...form, destaque: e.target.checked })
                    }
                  />
                  <span>Exibir em &ldquo;Roupas em estoque&rdquo; na Home</span>
                </label>
              </div>
            </div>

            <div
              style={{
                marginTop: '18px',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
              }}
            >
              {editingId && (
                <button
                  type="button"
                  className="btn-soft-pill"
                  onClick={resetForm}
                >
                  Cancelar edição
                </button>
              )}
              <button
                type="submit"
                className="btn-primary-pill"
                disabled={submitting}
              >
                {submitting
                  ? 'Salvando...'
                  : editingId
                    ? 'Salvar alterações'
                    : 'Adicionar roupa'}
              </button>
            </div>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="admin-panel">
              <h2 className="admin-panel-title">
                Peças no catálogo ({products.length})
              </h2>
              <p className="admin-panel-sub">
                Roupas ativas disponíveis para os clientes.
              </p>

              {products.length === 0 ? (
                <div className="chart-empty">
                  Nenhuma roupa cadastrada ainda.
                </div>
              ) : (
                <div className="admin-prod-list">
                  {products.map((p) => (
                    <div key={p.id} className="admin-prod-item">
                      <div className="admin-prod-info">
                        <strong>{p.nome}</strong>
                        <span>
                          {p.tipo} • {formatBRL(Number(p.preco))} • Frete:{' '}
                          {Number(p.frete) > 0
                            ? formatBRL(Number(p.frete))
                            : 'Grátis'}{' '}
                          • Tam: {p.tamanhos}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          type="button"
                          className="btn-soft-pill"
                          style={{ padding: '6px 12px', fontSize: '12px' }}
                          onClick={() => handleEditClick(p)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="admin-remove-btn"
                          onClick={() => handleRemoveProduct(p.id)}
                        >
                          Remover
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="admin-panel">
              <h2 className="admin-panel-title">Gerenciar cores</h2>
              <p className="admin-panel-sub">
                Adicione ou remova as cores disponíveis para o catálogo.
              </p>

              <div className="admin-color-swatches">
                {availableColors.map((c) => (
                  <div key={c.id} className="admin-color-item">
                    <span
                      title={c.label}
                      className="admin-color-swatch"
                      style={{ backgroundColor: c.hex }}
                    />
                    <button
                      type="button"
                      title={`Excluir cor ${c.label}`}
                      aria-label={`Excluir cor ${c.label}`}
                      className="admin-color-delete"
                      onClick={() => handleRemoveColor(c.id)}
                    >
                      ×
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  title="Adicionar nova cor"
                  aria-label="Adicionar nova cor"
                  className="admin-color-add"
                  onClick={() => setShowColorPicker((prev) => !prev)}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </button>
              </div>

              {showColorPicker && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginTop: '14px',
                  }}
                >
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    style={{
                      width: '44px',
                      height: '36px',
                      padding: '2px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                    }}
                  />
                  <button
                    type="button"
                    className="btn-soft-pill"
                    style={{ padding: '7px 14px', fontSize: '12.5px' }}
                    onClick={handleAddCustomColor}
                  >
                    Adicionar cor
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'pedidos' && (
        <div className="admin-panel">
          <h2 className="admin-panel-title">Pedidos realizados</h2>
          <p className="admin-panel-sub">
            Visualize os pedidos de todos os clientes e atualize o status.
          </p>

          {orders.length === 0 ? (
            <div className="chart-empty">
              Nenhum pedido realizado até o momento.
            </div>
          ) : (
            <div className="admin-orders-list">
              {orders.map((order) => (
                <article key={order.id} className="admin-order-card">
                  <div className="admin-order-top">
                    <div className="admin-order-meta">
                      <strong>{order.codigo}</strong>
                      <span>
                        Cliente: <strong>{order.cliente_nome}</strong> (
                        {order.cliente_email})
                      </span>
                      <span>
                        Total:{' '}
                        <strong style={{ color: 'var(--accent)' }}>
                          {formatBRL(Number(order.total))}
                        </strong>
                      </span>
                      <span>
                        Forma:{' '}
                        <strong>{order.forma_pagamento || 'Pix'}</strong>
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <select
                        className="admin-status-select"
                        value={order.status_pagamento || 'Aguardando pagamento'}
                        onChange={(e) =>
                          handleUpdatePaymentStatus(order.id, e.target.value)
                        }
                        aria-label={`Alterar status de pagamento do pedido ${order.codigo}`}
                      >
                        {PAYMENT_STATUS_OPTIONS.map((pst) => (
                          <option key={pst} value={pst}>
                            {pst}
                          </option>
                        ))}
                      </select>

                      <select
                        className="admin-status-select"
                        value={order.status}
                        onChange={(e) =>
                          handleUpdateOrderStatus(order.id, e.target.value)
                        }
                        aria-label={`Alterar status do pedido ${order.codigo}`}
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="admin-order-items">
                    {(order.itens || []).map((item, idx) => (
                      <div key={idx}>
                        • {item.quantidade}x {item.nome} ({item.tipo}, Tam.{' '}
                        {item.tamanho}) —{' '}
                        {formatBRL(Number(item.preco_unitario))}
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {toast && <div className="toast-banner">{toast}</div>}
    </Layout>
  );
}
