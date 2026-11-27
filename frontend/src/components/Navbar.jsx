import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { User } from "lucide-react";

function Navbar() {
    const [logado, setLogado] = useState(
        sessionStorage.getItem("token") !== null
    );

    useEffect(() => {
        function atualizarLogin() {
            setLogado(sessionStorage.getItem("token") !== null);
        }

        window.addEventListener("auth-change", atualizarLogin);

        return () => {
            window.removeEventListener("auth-change", atualizarLogin);
        };
    }, []);

    return (
        <header className="header">
            <div className="header-container">

                <div className="header-logo">
                    <h2>MARÉ</h2>
                    <span>PORTFÓLIO INTEGRADO DIGITAL</span>
                </div>

                <nav className="header-links">
                    <NavLink to="/" end>Início</NavLink>
                    <NavLink to="/sobre-mim">Sobre Mim</NavLink>
                    <NavLink to="/portfolio">Portfólio</NavLink>
                </nav>

                <div className="icone-login">
                    {logado ? (
                        <Link to="/admin" className="icone-usuario usuario-logado">
                            <span className="circulo-usuario">
                                <User size={24} />
                            </span>
                            <span className="texto-usuario">Painel</span>
                        </Link>
                    ) : (
                        <Link to="/login" className="icone-usuario">
                            <span className="circulo-usuario">
                                <User size={24} />
                            </span>
                            <span className="texto-usuario">Entrar</span>
                        </Link>
                    )}
                </div>

            </div>
        </header>
    );
}

export default Navbar;