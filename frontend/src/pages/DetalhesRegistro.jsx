import BotaoVoltar from "../components/BotaoVoltar";
import { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";

function DetalhesRegistro() {
  const { id } = useParams();
  const location = useLocation();

  const [registro, setRegistro] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function buscarRegistro() {
      try {
        const resposta = await fetch(
          `http://localhost:3333/registros/${id}`
        );

        if (!resposta.ok) {
          throw new Error("Erro ao buscar registro");
        }

        const dados = await resposta.json();
        
        setRegistro(dados);
      } catch (erro) {
        console.error(erro);
      } finally {
        setCarregando(false);
      }
    }

    buscarRegistro();
  }, [id]);

  if (carregando) {
    return <p>Carregando registro...</p>;
  }

  if (!registro) {
    return <p>Registro não encontrado.</p>;
  }

  const materiais = registro.materiais || [];

  let destino = "/portfolio";

  if (registro.secao_id) {
      destino = `/registros/${registro.secao_id}`;
  }

  if (location.state && location.state.origem) {
      destino = location.state.origem;
  }

  return (
    <main className="pagina-detalhes">
      <div className="detalhes-container">
       <section className="detalhes-cabecalho">
          <div className="page-back-row">
            <BotaoVoltar destino={destino} />
          </div>

          <span className="detalhes-etiqueta">
            REGISTRO ACADÊMICO
          </span>

          <h1>{registro.titulo}</h1>
          <p>{registro.conteudo}</p>
        </section>

        <h2 className="detalhes-materiais-titulo">
          Materiais anexados
        </h2>

        {materiais.length === 0 ? (
          <p>Nenhum material anexado.</p>
        ) : (
          materiais.map((material) => (
              <div className="cartao" key={material.id}>
                  {material.tipo === "imagem" ? (
                      <img src={material.url} alt="Material do registro" className="imagem-material"/>
                  ) : material.tipo === "video" ? (
                      <video controls className="video-material">
                          <source src={material.url} />
                          Seu navegador não suporta vídeos.
                      </video>
                  ) : (
                      <a href={material.url} target="_blank" rel="noreferrer">
                          Abrir material
                      </a>
                  )}
              </div>
          ))
        )}
      </div>
    </main>
  );
}

export default DetalhesRegistro;