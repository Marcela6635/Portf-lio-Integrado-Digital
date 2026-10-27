
import BotaoVoltar from "../components/BotaoVoltar";
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ChevronDown, FileText } from "lucide-react";

function Registros() {
  const { id } = useParams();

  const [registros, setRegistros] = useState([]);
  const [secao, setSecao] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [bimestreAberto, setBimestreAberto] = useState(null);

  useEffect(() => {
    async function buscarDados() {
      setCarregando(true);
      setErro("");
      setBimestreAberto(null);

      try {
        const [respostaSecao, respostaRegistros] = await Promise.all([
          fetch(`http://localhost:3333/secoes/${id}`),
          fetch(`http://localhost:3333/registros?secao_id=${id}`)
        ]);

        if (!respostaSecao.ok || !respostaRegistros.ok) {
          throw new Error("Erro ao buscar dados");
        }

        const dadosSecao = await respostaSecao.json();
        const dadosRegistros = await respostaRegistros.json();

        setSecao(dadosSecao);
        setRegistros(dadosRegistros);
      } catch (erro) {
        console.error(erro);
        setErro("Não foi possível carregar os registros.");
      } finally {
        setCarregando(false);
      }
    }

    buscarDados();
  }, [id]);

  function mostrarRegistros(lista) {
    if (lista.length === 0) {
      return (
        <p className="registros-vazio">
          Nenhum registro cadastrado neste período.
        </p>
      );
    }

    return (
      <div className="registros-lista">
        {lista.map((registro) => (
          <Link
            to={`/registro/${registro.id}`}
            state={{ origem: `/registros/${id}` }}
            className="registro-item"
            key={registro.id}
          >
            <div className="registro-item-icone">
              <FileText size={22} strokeWidth={1.6} />
            </div>

            <div className="registro-item-conteudo">
              <h3>{registro.titulo}</h3>
              <p>{registro.conteudo}</p>
            </div>

            <span className="registro-item-seta">→</span>
          </Link>
        ))}
      </div>
    );
  }

  if (carregando) {
    return <p>Carregando registros...</p>;
  }

  if (erro) {
    return <p>{erro}</p>;
  }

  const bimestres = [1, 2, 3, 4];
  const periodoBimestral =
    secao?.periodo?.toLowerCase() === "bimestral";

  return (
    <main className="pagina-registros">
      <div className="registros-container">

        <div className="page-back-row">
          <BotaoVoltar
            destino={
              secao?.area_unidade && secao?.origem
                ? `/${secao.origem.toLowerCase()}/${encodeURIComponent(secao.area_unidade)}`
                : "/"
            }
          />
        </div>

        <header className="registros-cabecalho">
          <span className="registros-etiqueta">
            {secao?.origem || "PORTFÓLIO"}
          </span>

          <h1>{secao?.nome}</h1>

          <p>
            {periodoBimestral
              ? "Explore os trabalhos e atividades organizados por bimestre."
              : "Explore os trabalhos e atividades desta unidade curricular."}
          </p>
        </header>

        {periodoBimestral ? (
          <div className="registros-bimestres">
            {bimestres.map((bimestre) => {
              const lista = registros.filter(
                (registro) =>
                  parseInt(registro.bimestre, 10) === bimestre
              );

              const aberto = bimestreAberto === bimestre;

              return (
                <section
                  key={bimestre}
                  className={`registro-bimestre ${aberto ? "aberto" : ""}`}
                >
                  <button
                    type="button"
                    className="registro-bimestre-botao"
                    aria-expanded={aberto}
                    onClick={() =>
                      setBimestreAberto(aberto ? null : bimestre)
                    }
                  >
                    <div className="registro-bimestre-info">
                      <span className="registro-bimestre-nome">
                        {bimestre}º Bimestre
                      </span>
                    </div>

                    <div className="registro-bimestre-direita">
                      <span className="registro-contagem">
                        {lista.length}{" "}
                        {lista.length === 1 ? "registro" : "registros"}
                      </span>

                      <ChevronDown
                        size={22}
                        className={aberto ? "icone-aberto" : ""}
                      />
                    </div>
                  </button>

                  {aberto && (
                    <div className="registro-bimestre-conteudo">
                      {mostrarRegistros(lista)}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        ) : (
          <section className="registros-anuais">
            <h2>Registros da unidade</h2>
            {mostrarRegistros(registros)}
          </section>
        )}

      </div>
    </main>
  );
}

export default Registros;
