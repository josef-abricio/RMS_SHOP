function RodapePage(){
    return(
    <>
        <footer>
            <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', marginLeft: '7%', marginTop: '3%', marginBottom: '3%' }}>
                <img src="src\img\logo.png" alt="" style={{ width: '65px', marginRight: '20px' }} />
                <p>
                    Aqui você vai encontrar as melhores peças para <br />
                    acompanhar sua rotina, seja no trabalho ou naquele <br />
                    compromisso especial, pois sentir-se linda é a <br />
                    melhor forma de se sentir confiante 🎀
                </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', marginLeft: '5%', marginTop: '1%' }}>
                <p style={{ fontSize: '25px' }}><b>Categoria</b></p>
                <p style={{ fontSize: '25px', margin: '0px' }}>Camisetas</p>
                <p style={{ fontSize: '25px', margin: '0px' }}>Vestidos</p>
                <p style={{ fontSize: '25px', margin: '0px' }}>Blusas</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', marginLeft: '5%', marginTop: '1%' }}>
                <p style={{ fontSize: '25px' }}><b>Contato</b></p>
                <p style={{ fontSize: '25px', margin: '0px' }}>Watszap: (00) 123444-35667</p>
            </div>
        </footer>
    </>
    );
}

export default RodapePage;