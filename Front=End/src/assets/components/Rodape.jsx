import { useNavigate } from 'react-router-dom';
import logoImg from '../../img/logo.png';

export default function RodapePage() {
  const navigate = useNavigate();

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="footer-logo">
            <img src={logoImg} alt="Ramos Shop" />
          </div>
          <p>
            Aqui você vai encontrar as melhores peças para acompanhar sua
            rotina, seja no trabalho ou naquele compromisso especial, pois
            sentir-se linda é a melhor forma de se sentir confiante.
          </p>
        </div>

        <div className="footer-col">
          <h4>Categorias</h4>
          <ul>
            <li>
              <button
                type="button"
                onClick={() => navigate('/roupas?q=Camiseta')}
              >
                Camisetas
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/roupas?tipo=Vestidos')}
              >
                Vestidos
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/roupas?tipo=Blusas')}
              >
                Blusas
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/roupas?tipo=Conjuntos')}
              >
                Conjuntos
              </button>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Contato</h4>
          <ul>
            <li>WhatsApp: +55 859211700205</li>
            <li>Email: rmslarissa09@gamil.com</li>
            <li>Seg. a Sex., 9h às 18h</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 Ramos Shop. Todos os direitos reservados.</span>
        <span>Moda casual feminina</span>
      </div>
    </footer>
  );
}
