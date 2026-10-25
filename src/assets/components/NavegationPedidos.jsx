function NavegationPedidos(){
    return(
        <>
        <aside id="filtro-sidebar">
            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', fontSize: '30px' }}>
                <img
                    style={{ backgroundColor: 'rgba(255, 223, 228, 1)', borderRadius: '30px' }}
                    src="src\img\icones\quando_vazio.png"
                    alt=""
                />
                <p><b>Olá, nome</b></p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', marginTop: '30px' }}>
                <button type="button" className="opcions">
                    <img src="src\img\icones\perfil.png" alt="" />
                    <p><b>Meus dados</b></p>
                </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="opcionsON" id="btn-dados">
                    <img src="src\img\icones\caixa.png" alt="" />
                    <p><b>Meus pedidos</b></p>
                </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="opcions">
                    <img src="src\img\icones\coracao.png" alt="" />
                    <p><b>Favoritos</b></p>
                </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="opcions">
                    <img src="src\img\icones\sair.png" alt="" />
                    <p><b>Sair</b></p>
                </button>
            </div>
        </aside>
        </>
    );
};



export default NavegationPedidos;