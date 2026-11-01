import { useNavigate } from 'react-router-dom'
import '../assets/AppBar.css'
import '../assets/Home.css'
import RodapePage from '../assets/components/Rodape';
import Cadastro from '../assets/components/Pop_entrar';
import { useState } from 'react';

function App() {
  const navigate = useNavigate();
  const [visibleLogin, setVisibleLogin] = useState(false);
  return (
    <>
      <header style={{ marginTop: '0px' }}>
        <div id="appBar">
          <div id="alinhar">
            <img src="src\img\logo.png" alt="" style={{ width: '65px', marginRight: '20px' }} />            
            <button className="buttonLinkSelect" onClick={() => navigate('/')}>Inicio</button>            
            <button className="buttonLink" onClick={() => navigate('/roupas')}>
              Roupas
            </button>
            
            <button className="buttonLink" onClick={() => navigate('/pedidos')}>Meus pedidos</button>
            <input type="search" id="barra-pesquisa" name="pesquisa" placeholder="Qual o produto para hoje?" required />

            <button className="buttonLink" >Cadastrar-se</button>
            <button onClick={() => setVisibleLogin(true)} style={{ padding: '8px 20px', border: 'none', borderRadius: '10px', backgroundColor: 'rgba(219, 131, 144, 1)', color: 'white', fontSize: '18px', fontFamily: "'Ancizar Serif', Georgia, serif" }}>Entrar</button>
          </div>
        </div>
      </header>

      <div style={{ display: 'flex' }}>
        <img src="src\img\fundoHome.png" alt="" style={{ width: '99vw', height: '90vh' }} />
        <button style={{ padding: '8px 23px', border: 'none', borderRadius: '10px', backgroundColor: 'rgba(219, 131, 144, 1)', color: 'white', fontSize: '20px', fontFamily: "'Ancizar Serif', Georgia, serif", position: 'absolute', bottom: '36vh', left: '7.5vw' }}>Olhar historia</button>
      </div>

      <main id="main">
        <p><b>Roupas em Destaque</b></p>
      </main>
      <Cadastro visible={visibleLogin}/>

      {RodapePage()}
    </>
  )
}

export default App
