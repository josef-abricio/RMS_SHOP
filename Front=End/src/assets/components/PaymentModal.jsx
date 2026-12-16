import { useMemo, useState } from 'react';
import { formatBRL } from '../../data/mockData';

const textEncoder = new TextEncoder();

function toAscii(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, '')
    .trim();
}

function emvField(id, value) {
  const text = String(value);
  const len = textEncoder.encode(text).length.toString().padStart(2, '0');
  return `${id}${len}${text}`;
}

function crc16Ccitt(payload) {
  let crc = 0xffff;
  const bytes = textEncoder.encode(payload);
  for (let i = 0; i < bytes.length; i += 1) {
    crc ^= bytes[i] << 8;
    for (let j = 0; j < 8; j += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function generatePixPayload({ key, merchantName, merchantCity, amount }) {
  const merchantAccount = emvField(
    '26',
    emvField('00', 'br.gov.bcb.pix') + emvField('01', toAscii(key))
  );
  const amountStr = Number(amount).toFixed(2);
  const name = toAscii(merchantName).slice(0, 25).toUpperCase();
  const city = toAscii(merchantCity).slice(0, 15).toUpperCase();

  const body =
    emvField('00', '01') +
    merchantAccount +
    emvField('52', '0000') +
    emvField('53', '986') +
    emvField('54', amountStr) +
    emvField('58', 'BR') +
    emvField('59', name) +
    emvField('60', city) +
    emvField('62', emvField('05', 'RAMOSSHOP')) +
    '6304';

  return body + crc16Ccitt(body);
}

export default function PaymentModal({
  item,
  onConfirmOrder,
  onClose,
  submitting = false,
}) {
  const [method, setMethod] = useState('Pix');
  const [copied, setCopied] = useState(false);

  const pixKey = import.meta.env.VITE_PIX_KEY || '05651678395';
  const pixName = import.meta.env.VITE_PIX_NAME || 'RAMOS SHOP';
  const pixCity = import.meta.env.VITE_PIX_CITY || 'SAO PAULO';

  const pixPayload = useMemo(() => {
    if (!item?.product) return '';
    const shipping = Math.max(
      0,
      Number(item.product.shipping ?? item.product.frete ?? 0) || 0
    );
    return generatePixPayload({
      key: pixKey,
      merchantName: pixName,
      merchantCity: pixCity,
      amount: Number(item.product.price) + shipping,
    });
  }, [item, pixKey, pixName, pixCity]);

  if (!item?.product) return null;

  const { product, size } = item;
  const shipping = Math.max(
    0,
    Number(product.shipping ?? product.frete ?? 0) || 0
  );
  const total = Number(product.price) + shipping;

  const handleCopyPix = async () => {
    try {
      await navigator.clipboard.writeText(pixPayload);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="product-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="payment-modal-card" role="dialog" aria-modal="true">
        <div className="payment-modal-header">
          <div>
            <span className="product-modal-badge">Finalizar compra</span>
            <h2 className="payment-modal-title">Forma de pagamento</h2>
          </div>
          <button
            type="button"
            className="product-modal-close"
            onClick={onClose}
            aria-label="Fechar"
          >
            ×
          </button>
        </div>

        <div className="payment-summary-box">
          <div>
            <strong>{product.name}</strong>
            <span>Tamanho: {size}</span>
          </div>
          <strong className="payment-summary-price">
            {formatBRL(Number(product.price))}
          </strong>
        </div>

        <div className="payment-breakdown">
          <div className="payment-breakdown-row">
            <span>Produto</span>
            <span>{formatBRL(Number(product.price))}</span>
          </div>
          <div className="payment-breakdown-row">
            <span>Frete</span>
            <span>
              {shipping > 0 ? formatBRL(shipping) : 'Frete grátis'}
            </span>
          </div>
          <div className="payment-breakdown-row payment-breakdown-total">
            <strong>Total</strong>
            <strong>{formatBRL(total)}</strong>
          </div>
        </div>

        <div className="payment-method-tabs">
          <button
            type="button"
            className={`payment-method-btn ${method === 'Pix' ? 'active' : ''}`}
            onClick={() => setMethod('Pix')}
          >
            Pagar com Pix
          </button>
          <button
            type="button"
            className={`payment-method-btn ${
              method === 'Presencial' ? 'active' : ''
            }`}
            onClick={() => setMethod('Presencial')}
          >
            Pagar presencialmente
          </button>
        </div>

        {method === 'Pix' ? (
          <div className="payment-method-body">
            <div className="payment-pix-qr">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                  pixPayload
                )}`}
                alt="QR Code Pix"
                width="160"
                height="160"
              />
            </div>
            <p className="payment-pix-hint">
              Escaneie o QR Code ou copie o código Pix abaixo para pagar no app
              do seu banco.
            </p>
            <div className="payment-pix-code-row">
              <input type="text" readOnly value={pixPayload} />
              <button
                type="button"
                className="btn-soft-pill"
                onClick={handleCopyPix}
              >
                {copied ? 'Copiado!' : 'Copiar'}
              </button>
            </div>
            <button
              type="button"
              className="btn-primary-pill"
              style={{ width: '100%', height: '44px', marginTop: '14px' }}
              disabled={submitting}
              onClick={() => onConfirmOrder('Pix')}
            >
              {submitting ? 'Registrando pedido...' : 'Confirmar pedido via Pix'}
            </button>
          </div>
        ) : (
          <div className="payment-method-body">
            <p className="payment-presencial-info">
              Você realizará o pagamento diretamente na entrega ou retirada da
              peça. O pedido ficará registrado com o status{' '}
              <strong>Pagar presencialmente</strong>.
            </p>
            <button
              type="button"
              className="btn-primary-pill"
              style={{ width: '100%', height: '44px', marginTop: '14px' }}
              disabled={submitting}
              onClick={() => onConfirmOrder('Presencial')}
            >
              {submitting
                ? 'Registrando pedido...'
                : 'Confirmar pedido presencial'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
