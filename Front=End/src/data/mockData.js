import vestidoImg from '../img/testeVestido.png';

export const PRODUCTS = [];

export const ADMIN_EMAILS = [
  'rmslarissa09@gmail.com',
  'fabriciojosettp@gmail.com',
];

export function isAdminEmail(email) {
  return Boolean(email && ADMIN_EMAILS.includes(email.trim().toLowerCase()));
}

export function mapApiProduct(p) {
  return {
    id: p.id,
    name: p.nome,
    category: p.categoria,
    type: p.tipo,
    price: Number(p.preco),
    sizes: p.tamanhos ? p.tamanhos.split(',') : ['P', 'M', 'G'],
    color: p.cor || 'rose',
    image: p.imagem_url || vestidoImg,
    featured: Boolean(p.destaque),
    description: p.descricao || 'Ausência',
    specs: {
      composicao: p.composicao || 'Ausência',
      gramatura: p.gramatura || 'Ausência',
      modelagem: p.modelagem || 'Ausência',
      cuidados: p.cuidados || 'Ausência',
    },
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
