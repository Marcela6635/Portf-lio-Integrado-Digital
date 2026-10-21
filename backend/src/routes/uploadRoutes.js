import { Router } from "express";
import upload, { uploadDocumento, uploadVideo } from "../middlewares/upload.js";
import { autenticar } from "../middlewares/autenticar.js";

const router = Router();

router.post(
  "/imagem",
  autenticar,
  upload.single("imagem"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        mensagem: "Nenhuma imagem enviada."
      });
    }

    return res.status(201).json({
      mensagem: "Imagem enviada com sucesso!",
      url: `/uploads/imagens/${req.file.filename}`
    });
  }
);

router.post(
  "/documento",
  autenticar,
  uploadDocumento.single("arquivo"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        mensagem: "Nenhum documento enviado."
      });
    }

    return res.status(201).json({
      mensagem: "Documento enviado com sucesso!",
      url: `/uploads/documentos/${req.file.filename}`
    });
  }
);

router.post(
  "/video",
  autenticar,
  uploadVideo.single("arquivo"),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        mensagem: "Nenhum vídeo enviado."
      });
    }

    return res.status(201).json({
      mensagem: "Vídeo enviado com sucesso!",
      url: `/uploads/videos/${req.file.filename}`
    });
  }
);

export default router;