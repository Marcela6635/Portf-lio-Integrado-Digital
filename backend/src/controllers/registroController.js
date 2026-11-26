import { secaoModel } from "../models/secaoModel.js";
import { registroModel } from "../models/registroModel.js";
import { materialModel } from "../models/materialModel.js";

export const cadastrarRegistro = async (req, res) => {
  try {
    const { titulo, conteudo, bimestre, destaque, secao_id } = req.body;

    if (!titulo || !conteudo || !secao_id) {
      return res.status(400).json({
        mensagem: "Preencha todos os campos obrigatórios"
      });
    }

    if (bimestre !== undefined && bimestre !== null) {
      if (!["1º", "2º", "3º", "4º"].includes(bimestre)) {
        return res.status(400).json({
          mensagem: "Bimestre inválido"
        });
      }
    }

    const secao = await secaoModel.findByPk(secao_id);

    if (!secao) {
      return res.status(404).json({
        mensagem: "Seção não encontrada"
      });
    }

    if (secao.periodo === "anual" && bimestre) {
      return res.status(400).json({
        mensagem: "Seções anuais não devem possuir bimestre"
      });
    }

    if (secao.periodo === "bimestral" && !bimestre) {
      return res.status(400).json({
        mensagem: "Seções bimestrais devem possuir bimestre"
      });
    }

    const novoRegistro = await registroModel.create({
      titulo,
      conteudo,
      bimestre: bimestre ?? null,
      destaque: destaque === true,
      secao_id
    });

    res.status(201).json(novoRegistro);

  } catch (error) {
    res.status(500).json({
      mensagem: "Erro ao criar o registro",
      erro: error.message
    });
  }
};

export const listarRegistros = async (req, res) => {
  try {
     const { secao_id, bimestre } = req.query;

    const filtro = {};

    if (secao_id) {
      filtro.secao_id = secao_id;
    }

    if (bimestre) {
      filtro.bimestre = bimestre;
    }

    const registros = await registroModel.findAll({
      where: filtro,
      include: [
        {
          model: materialModel
        }
      ]
    });

    res.status(200).json(registros);
  } catch (error) {
    res.status(500).json({
      mensagem: "Erro ao buscar os registros",
      erro: error.message,
    });
  }
};

export const buscarRegistroPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const registro = await registroModel.findByPk(id, {
        include: [
        {
          model: materialModel
        }
      ]
    });

    if (!registro) {
      return res.status(404).json({
        mensagem: "Registro não encontrado",
      });
    }

    res.status(200).json(registro);
  } catch (error) {
    res.status(500).json({
      mensagem: "Erro ao buscar o registro",
      erro: error.message,
    });
  }
};

export const atualizarRegistro = async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, conteudo, bimestre, destaque, secao_id } = req.body;

    const registro = await registroModel.findByPk(id);

    if (!registro) {
      return res.status(404).json({
        mensagem: "Registro não encontrado"
      });
    }

    if (titulo !== undefined && !titulo) {
      return res.status(400).json({
        mensagem: "Título não pode ser vazio"
      });
    }

    if (conteudo !== undefined && !conteudo) {
      return res.status(400).json({
        mensagem: "Conteúdo não pode ser vazio"
      });
    }

    if (bimestre !== undefined && bimestre !== null) {
      if (!["1º", "2º", "3º", "4º"].includes(bimestre)) {
        return res.status(400).json({
          mensagem: "Bimestre inválido"
        });
      }
    }

    if (secao_id !== undefined && !secao_id) {
      return res.status(400).json({
        mensagem: "Seção não pode ser vazia"
      });
    }

    let novaSecaoId = registro.secao_id;
    let novoBimestre = registro.bimestre;

    if (secao_id !== undefined) {
      novaSecaoId = secao_id;
    }

    if (bimestre !== undefined) {
      novoBimestre = bimestre;
    }

    const secao = await secaoModel.findByPk(novaSecaoId);

    if (!secao) {
      return res.status(404).json({
        mensagem: "Seção não encontrada"
      });
    }

    if (secao.periodo === "anual" && novoBimestre) {
      return res.status(400).json({
        mensagem: "Seções anuais não devem possuir bimestre"
      });
    }

    if (secao.periodo === "bimestral" && !novoBimestre) {
      return res.status(400).json({
        mensagem: "Seções bimestrais devem possuir bimestre"
      });
    }

    await registro.update({
      titulo,
      conteudo,
      bimestre,
      destaque,
      secao_id
    });

    return res.status(200).json(registro);

  } catch (error) {
    return res.status(500).json({
      mensagem: "Erro ao atualizar o registro",
      erro: error.message
    });
  }
};

export const deletarRegistro = async (req, res) => {
  try {
    const { id } = req.params;

    const registro = await registroModel.findByPk(id);

    if (!registro) {
      return res.status(404).json({
        mensagem: "Registro não encontrado"
      });
    }

    await registro.destroy();

    return res.status(200).json({
      mensagem: "Registro excluído com sucesso"
    });

  } catch (error) {
    return res.status(500).json({
      mensagem: "Erro ao excluir o registro",
      erro: error.message
    });
  }
};