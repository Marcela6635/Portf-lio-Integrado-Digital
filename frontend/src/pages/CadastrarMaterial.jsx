
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import BotaoVoltar from "../components/BotaoVoltar";

const API = "http://localhost:3333";

function CadastrarMaterial() {
  const navigate = useNavigate();

  const [tipo, setTipo] = useState("");
  const [url, setUrl] = useState("");
  const [registro_id, setRegistroId] = useState("");
  const [registros, setRegistros] = useState([]);
  const [mensagem, setMensagem] = useState("");
  const [arquivo, setArquivo] = useState(null);
  const [preview, setPreview] = useState(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    async function buscarRegistros() {
      try {
        const resposta = await fetch(`${API}/registros`);

        if (!resposta.ok) {
          throw new Error("Erro ao buscar registros.");
        }

        const dados = await resposta.json();
        setRegistros(dados);
      } catch (erro) {
        setMensagem(erro.message);
      }
    }

    buscarRegistros();
  }, []);

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  function selecionarArquivo(e) {
    const selecionado = e.target.files[0] || null;

    setArquivo(selecionado);
    setPreview(
      selecionado && tipo === "imagem"
        ? URL.createObjectURL(selecionado)
        : null
    );
  }

  function alterarTipo(novoTipo) {
    setTipo(novoTipo);
    setArquivo(null);
    setPreview(null);
    setUrl("");
    setMensagem("");
  }

  async function cadastrar(e) {
    e.preventDefault();
    setMensagem("");

    const token = sessionStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    setEnviando(true);

    try {
      let urlFinal = url;

      if (tipo !== "link") {
        if (!arquivo) {
          throw new Error("Selecione um arquivo.");
        }

        const configuracoes = {
          imagem: {
            rota: "/upload/imagem",
            campo: "imagem",
            limite: 5
          },
          arquivo: {
            rota: "/upload/documento",
            campo: "arquivo",
            limite: 15
          },
          video: {
            rota: "/upload/video",
            campo: "arquivo",
            limite: 50
          }
        };

        const configuracao = configuracoes[tipo];

        if (!configuracao) {
          throw new Error("Tipo de material inválido.");
        }

        if (arquivo.size > configuracao.limite * 1024 * 1024) {
          throw new Error(
            `O arquivo deve ter no máximo ${configuracao.limite} MB.`
          );
        }

        const formData = new FormData();
        formData.append(configuracao.campo, arquivo);

        const respostaUpload = await fetch(
          `${API}${configuracao.rota}`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`
            },
            body: formData
          }
        );

        const dadosUpload = await respostaUpload.json();

        if (!respostaUpload.ok) {
          throw new Error(
            dadosUpload.mensagem || "Erro ao enviar arquivo."
          );
        }

        urlFinal = `${API}${dadosUpload.url}`;
      }

      const resposta = await fetch(`${API}/materiais`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          tipo,
          url: urlFinal,
          registro_id
        })
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(
          dados.mensagem || "Erro ao cadastrar material."
        );
      }

      setMensagem("Material cadastrado com sucesso!");
      setTipo("");
      setUrl("");
      setArquivo(null);
      setPreview(null);
      setRegistroId("");

    } catch (erro) {
      setMensagem(erro.message);
    } finally {
      setEnviando(false);
    }
  }

  const configuracaoInput = {
    imagem: {
      label: "Selecionar imagem do computador",
      accept: "image/jpeg,image/png,image/webp"
    },
    arquivo: {
      label: "Selecionar PDF ou documento do computador",
      accept: ".pdf,.doc,.docx"
    },
    video: {
      label: "Selecionar vídeo do computador",
      accept: ".mp4,video/mp4"
    }
  };

  return (
    <main className="pagina-login">
      <div className="form-page-stack">
        <BotaoVoltar destino="/admin/materiais" />

        <form className="form-login" onSubmit={cadastrar}>
          <h1>Cadastrar Material</h1>

          <label>Registro</label>
          <select
            value={registro_id}
            onChange={(e) => setRegistroId(e.target.value)}
            required
          >
            <option value="">Selecione um registro</option>

            {registros.map((registro) => (
              <option key={registro.id} value={registro.id}>
                {registro.titulo}
              </option>
            ))}
          </select>

          <label>Tipo de material</label>
          <select
            value={tipo}
            onChange={(e) => alterarTipo(e.target.value)}
            required
          >
            <option value="">Selecione o tipo</option>
            <option value="imagem">Imagem</option>
            <option value="video">Vídeo</option>
            <option value="link">Link</option>
            <option value="arquivo">Arquivo</option>
          </select>

          {configuracaoInput[tipo] && (
            <>
              <label>{configuracaoInput[tipo].label}</label>

              <input
                key={tipo}
                type="file"
                accept={configuracaoInput[tipo].accept}
                onChange={selecionarArquivo}
                required
              />

              {arquivo && tipo !== "imagem" && (
                <p>Arquivo selecionado: {arquivo.name}</p>
              )}

              {preview && tipo === "imagem" && (
                <div className="preview-imagem">
                  <p>Pré-visualização:</p>

                  <img
                    src={preview}
                    alt="Pré-visualização da imagem selecionada"
                  />
                </div>
              )}
            </>
          )}

          {tipo === "link" && (
            <>
              <label>URL do material</label>

              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://exemplo.com/material"
                required
              />
            </>
          )}

          <button type="submit" disabled={enviando}>
            {enviando ? "Enviando..." : "Cadastrar material"}
          </button>

          {mensagem && <p>{mensagem}</p>}
        </form>
      </div>
    </main>
  );
}

export default CadastrarMaterial;