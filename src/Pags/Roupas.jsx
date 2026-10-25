
import { useNavigate } from 'react-router-dom'
import '../assets/AppBar.css'
import '../assets/Roupas.css'
import RodapePage from '../assets/components/Rodape';

function Roupas() {
    const navigate = useNavigate();
    return (
        <>
            <header style={{ marginTop: '0px' }}>
                <div id="appBar">
                    <div id="alinhar">
                        <img src="src\img\logo.png" alt="" style={{ width: '65px', marginRight: '20px' }} />   
                        <button className="buttonLink" onClick={() => navigate('/')}>Inicio</button>
                        <button className="buttonLinkSelect" onClick={() => navigate('/roupas')}>Roupas</button>
                        <button className="buttonLink" onClick={() => navigate('/pedidos')}>Meus pedidos</button>
                        <input type="search" id="barra-pesquisa" name="pesquisa" placeholder="Qual o produto para hoje?" required />
                        <button className="buttonLink" >Cadastrar-se</button>
                        <button style={{ padding: '8px 20px', border: 'none', borderRadius: '10px', backgroundColor: 'rgba(219, 131, 144, 1)', color: 'white', fontSize: '18px', fontFamily: "'Ancizar Serif', Georgia, serif" }}>Entrar</button>
                    </div>
                </div>
            </header>

            <div style={{ display: 'flex', flexDirection: 'row', gap: '60%', alignItems: 'center', marginTop: '50px' }}>
                <p style={{ marginLeft: '5vw', color: 'rgba(76, 48, 37, 1)', fontSize: '20px' }}>
                    <b>Total de roupas disponiveis - </b>
                </p>

                <div>
                    <p style={{ color: 'rgba(76, 48, 37, 1)', fontSize: '20px' }}>
                        <b>Ordernar por:</b>
                    </p>
                    <select name="ordem" id="ordem">
                        <option value="">maior preço</option>
                        <option value="">menor preço</option>
                        <option value="">ordem alfabetica</option>
                    </select>
                </div>
            </div>

            <main id="main">
                <aside id="filtro-sidebar">
                    <p style={{ fontSize: '22px', marginBottom: '5px' }}>
                        <b>Filtrar por</b>
                    </p>

                    <hr style={{ border: 0, borderTop: '1px solid rgba(76, 48, 37, 0.3)', marginBottom: '15px' }} />

                    <p style={{ fontSize: '18px', marginBottom: '10px' }}>
                        <b>Tipo de roupa</b>
                    </p>

                    <div style={{ marginBottom: '5px' }}>
                        <label><input type="radio" name="tipo" /> Vestidos</label>
                    </div>

                    <div style={{ marginBottom: '5px' }}>
                        <label><input type="radio" name="tipo" /> Conjuntos</label>
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <label><input type="radio" name="tipo" /> Formal</label>
                    </div>

                    <p style={{ fontSize: '18px', marginBottom: '10px' }}>
                        <b>Tamanho</b>
                    </p>

                    <div style={{ marginBottom: '5px' }}>
                        <label><input type="checkbox" /> P</label>
                    </div>

                    <div style={{ marginBottom: '5px' }}>
                        <label><input type="checkbox" /> M</label>
                    </div>

                    <div style={{ marginBottom: '5px' }}>
                        <label><input type="checkbox" /> G</label>
                    </div>

                    <div style={{ marginBottom: '15px' }}>
                        <label><input type="checkbox" /> GG</label>
                    </div>

                    <p style={{ fontSize: '18px', marginBottom: '5px' }}>
                        <b>Preço</b>
                    </p>

                    <p style={{ color: 'rgba(251, 111, 134, 1)', fontSize: '14px', marginBottom: '5px' }}>
                        R$ 0
                    </p>

                    <input
                        type="range"
                        min="0"
                        max="500"
                        defaultValue="0"
                        style={{
                            width: '100%',
                            marginBottom: '15px',
                            accentColor: 'rgba(251, 111, 134, 1)'
                        }}
                    />

                    <p style={{ fontSize: '18px', marginBottom: '10px' }}>
                        <b>Cor</b>
                    </p>

                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span style={{ width: '22px', height: '22px', backgroundColor: 'rgba(251, 111, 134, 1)', borderRadius: '50%', display: 'inline-block' }}></span>

                        <span style={{ width: '22px', height: '22px', backgroundColor: 'red', borderRadius: '50%', display: 'inline-block' }}></span>

                        <span style={{ width: '22px', height: '22px', backgroundColor: 'blue', borderRadius: '50%', display: 'inline-block' }}></span>

                        <span style={{ width: '22px', height: '22px', backgroundColor: 'lime', borderRadius: '50%', display: 'inline-block' }}></span>

                        <span style={{ width: '22px', height: '22px', backgroundColor: 'magenta', borderRadius: '50%', display: 'inline-block' }}></span>
                    </div>
                </aside>
            </main>

            {RodapePage()}
        </>
    )
}

export default Roupas
