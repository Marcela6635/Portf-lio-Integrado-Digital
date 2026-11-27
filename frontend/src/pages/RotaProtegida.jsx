import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";

function RotaProtegida() {
    const [autenticado, setAutenticado] = useState(null);

    useEffect(() => {
        async function verificarLogin() {
            const token = sessionStorage.getItem("token");

            if (!token) {
                setAutenticado(false);
                return;
            }

            try {
                const resposta = await fetch(
                    "http://localhost:3333/usuarios/verificar",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (resposta.ok) {
                    setAutenticado(true);
                } else {
                    sessionStorage.removeItem("token");
                    window.dispatchEvent(new Event("auth-change"));
                    setAutenticado(false);
                }
            } catch {
                setAutenticado(false);
            }
        }

        verificarLogin();
    }, []);

    if (autenticado === null) {
        return <p>Verificando acesso...</p>;
    }

    if (!autenticado) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}

export default RotaProtegida;