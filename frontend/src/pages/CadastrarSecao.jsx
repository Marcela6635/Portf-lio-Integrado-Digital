import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import BotaoVoltar from "../components/BotaoVoltar";

function CadastrarSecao() {
  const navigate = useNavigate();

  const [nome, setNome] = useState("");
  const [origem, setOrigem] = useState("SESI");
  const [area_unidade, setAreaUnidade] = useState("");
  const [periodo, setPeriodo] = useState("anual");
  const [mensagem, setMensagem] = useState("");
  const [secoes, setSecoes] = useState([]);
  const [novaArea, setNovaArea] = useState("");

  useEffect(() => {
    async function buscarSecoes() {
      try {
        const resposta = await fetch("http://localhost:3333/secoes");

        if (!resposta.ok) {
          throw new Error("Erro ao buscar seções.");
        }

        const dados = await resposta.json();
        setSecoes(dados);
      } catch (erro) {
        setMensagem(erro.message);
      }
    }

    buscarSecoes();
  }, []);

  const areas = [];

  secoes.forEach((secao) => {
    if (secao.origem === origem) {
      if (!areas.includes(secao.area_unidade)) {
        areas.push(secao.area_unidade);
      }
    }
  });

  async function cadastrar(e) {
    e.preventDefault();

    const token = sessionStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    let areaFinal = area_unidade;

    if (area_unidade === "nova") {
      areaFinal = novaArea.trim();
    }

    if (!areaFinal) {
      setMensagem("Informe uma área ou unidade curricular.");
      return;
    }

    try {
      const resposta = await fetch("http://localhost:3333/secoes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          nome,
          origem,
          area_unidade: areaFinal,
          periodo
        })
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.mensagem || "Erro ao cadastrar seção");
      }

      setMensagem("Seção cadastrada com sucesso!");
      setSecoes([...secoes, dados]);
      setNome("");
      setAreaUnidade(areaFinal);
      setNovaArea("");

    } catch (erro) {
      setMensagem(erro.message);
    }
  }

  return (
    <main className="pagina-login">
      <div className="form-page-stack">
        <BotaoVoltar destino="/admin/secoes" />
        <form className="form-login" onSubmit={cadastrar}>
          <h1>Cadastrar Seção</h1>

          <label>Nome da seção</label>
          <input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />

          <label>Origem</label>
          <select
            value={origem}
            onChange={(e) => {
              setOrigem(e.target.value);
              setAreaUnidade("");
              setNovaArea("");
            }}
          >
            <option value="SESI">SESI</option>
            <option value="SENAI">SENAI</option>
          </select>

          <label>Área ou unidade curricular</label>
          <select
            value={area_unidade}
            onChange={(e) => {
              setAreaUnidade(e.target.value);
              setNovaArea("");
            }}
            required
          >
            <option value="">Selecione uma área ou unidade</option>

            {areas.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}

            <option value="nova">
              + Criar nova área ou unidade
            </option>
          </select>

          {area_unidade === "nova" && (
            <>
              <label>Nome da nova área ou unidade</label>
              <input
                value={novaArea}
                onChange={(e) => setNovaArea(e.target.value)}
                required
              />
            </>
          )}

          <label>Período</label>
          <select
            value={periodo}
            onChange={(e) => setPeriodo(e.target.value)}
          >
            <option value="anual">Anual</option>
            <option value="bimestral">Bimestral</option>
          </select>

          <button type="submit">Cadastrar seção</button>

          {mensagem && <p>{mensagem}</p>}
        </form>
        </div>
    </main>
  );
}

export default CadastrarSecao;