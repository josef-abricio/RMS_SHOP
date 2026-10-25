
import { useNavigate } from 'react-router-dom'
import '../assets/AppBar.css'
import '../assets/Pedidos.css'
import NavegationPedidos from '../assets/components/NavegationPedidos';
import RodapePage from '../assets/components/Rodape';

function Pedidos() {
    const navigate = useNavigate();
    return (
        <>
            <header style={{ marginTop: '0px' }}>
                <div id="appBar">
                    <div id="alinhar">
                        <img src="src\img\logo.png" alt="" style={{ width: '65px', marginRight: '20px' }} />   
                        <button className="buttonLink" onClick={() => navigate('/')}>Inicio</button>
                        <button className="buttonLink" onClick={() => navigate('/roupas')}>Roupas</button>
                        <button className="buttonLinkSelect" onClick={() => navigate('/pedidos')}>Meus pedidos</button>
                        <input type="search" id="barra-pesquisa" name="pesquisa" placeholder="Qual o produto para hoje?" required />
                        <button className="buttonLink" >Cadastrar-se</button>
                        <button style={{ padding: '8px 20px', border: 'none', borderRadius: '10px', backgroundColor: 'rgba(219, 131, 144, 1)', color: 'white', fontSize: '18px', fontFamily: "'Ancizar Serif', Georgia, serif" }}>Entrar</button>
                    </div>
                </div>
            </header>

            <main id="main">
                {NavegationPedidos()}
                <div id="conteiner-pedidos">
                </div>
            </main>

            {RodapePage()}
        </>
    )
}

export default Pedidos
