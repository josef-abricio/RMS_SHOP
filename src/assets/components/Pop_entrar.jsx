
import { useState } from 'react';
import '../../assets/Login.css';
import Laco from '../../img/Laço rosa brilhante com brilhos.png';

export default function Cadastro({ visible }) {
    if (!visible) return null;

    return (
        <>
            <div className="modalBackground" id="Modal">
                <div className="modalLogin">

                    <button className="modalClose" type="button">
                        &times;
                    </button>

                    <div className="modalHeader">
                        <div className="modalLogo">
                            <div className="modalLogo"><img src={Laco} alt="Laço rosa com brilhos" /></div>
                        </div>

                        <h2>Entrar na sua conta</h2>

                        <p>
                            Acesse sua conta para uma experiência
                            <br />
                            ainda melhor!
                        </p>
                    </div>

                    <form className="formLogin">

                        <div className="inputGroup">
                            <span className="inputIcon">♙</span>
                            <input
                                type="text"
                                placeholder="Seu e-mail ou usuário"
                            />
                        </div>

                        <div className="inputGroup">
                            <span className="inputIcon">♙</span>
                            <input
                                type="password"
                                placeholder="Sua senha"
                            />
                            <button
                                type="button"
                                className="passwordToggle"
                            >
                                ◉
                            </button>
                        </div>

                        <div className="forgotPassword">
                            <a href="#">Esqueceu sua senha?</a>
                        </div>

                        <button type="submit" className="loginButton">
                            Entrar
                        </button>

                    </form>

                    <div className="modalDivider">
                        <span></span>
                        <p>ou</p>
                        <span></span>
                    </div>

                    <button className="googleButton" type="button">
                        <span className="googleIcon">G</span>
                        Entrar com Google
                    </button>

                    <div className="modalFooter">
                        <p>
                            Não tem uma conta?
                            <a href="#"> Cadastre-se</a>
                        </p>
                    </div>

                </div>
            </div>
        </>
    );
}
