import vestidoImg from '../img/testeVestido.png';

export const PRODUCTS = [];

export const ADMIN_EMAILS = [
  'rmslarissa09@gmail.com',
  'fabriciojosettp@gmail.com',
];

export function isAdminEmail(email) {
  return Boolean(email && ADMIN_EMAILS.includes(email.trim().toLowerCase()));
}

export function resolveColorHex(colorId) {
  if (!colorId) return '#D48A95';
  const trimmed = colorId.trim();
  if (trimmed.startsWith('#')) return trimmed;
  const found = COLOR_OPTIONS.find((c) => c.id === trimmed);
  return found ? found.hex : '#D48A95';
}

export function resolveColorLabel(colorId) {
  if (!colorId) return 'Rosé';
  const trimmed = colorId.trim();
  const found = COLOR_OPTIONS.find((c) => c.id === trimmed);
  return found ? found.label : trimmed.toUpperCase();
}

export function parseProductImages(p) {
  if (p?.imagens_url) {
    try {
      const parsed = JSON.parse(p.imagens_url);
      if (Array.isArray(parsed)) {
        const imagens = parsed.filter((img) => typeof img === 'string' && img);
        if (imagens.length > 0) return imagens;
      }
    } catch {
      // not a JSON array, fall back to single image below
    }
  }
  return p?.imagem_url ? [p.imagem_url] : [];
}

export function mapApiProduct(p) {
  const rawColors = p.cor
    ? String(p.cor)
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean)
    : ['rose'];

  const images = parseProductImages(p);

  return {
    id: p.id,
    name: p.nome,
    category: p.categoria,
    type: p.tipo,
    price: Number(p.preco),
    shipping: Number(p.frete) > 0 ? Number(p.frete) : 0,
    sizes: p.tamanhos ? p.tamanhos.split(',') : ['P', 'M', 'G'],
    color: rawColors[0] || 'rose',
    colors: rawColors,
    image: images[0] || vestidoImg,
    images,
    featured: Boolean(p.destaque),
    description: p.descricao || 'Ausência',
  };
}

export const COLOR_OPTIONS = [
  { id: 'rose', label: 'Rosé', hex: '#D48A95' },
  { id: 'burgundy', label: 'Bordô', hex: '#8A3B4B' },
  { id: 'blush', label: 'Blush', hex: '#F6D3DA' },
  { id: 'green', label: 'Verde', hex: '#1E633D' },
  { id: 'cream', label: 'Marfim', hex: '#FDF3F5' },
];

export const ORDERS = [];

export const INITIAL_USER = {
  firstName: 'Camila',
  fullName: 'Camila Ramos Ferreira',
  email: 'camila.ferreira@email.com',
  whatsapp: '(11) 98765-4321',
  cpf: '123.456.789-00',
  birthDate: '14/08/1995',
  address: {
    cep: '01310-100',
    neighborhood: 'Bela Vista',
    street: 'Av. Paulista, 1450',
    complement: 'Apto 82',
    cityState: 'São Paulo — SP',
  },
};

export function formatBRL(value) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}
