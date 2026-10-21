import multer from "multer";
import path from "path";
import { randomUUID } from "crypto";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const pastaBase = path.resolve(__dirname, "../../uploads");

const pastaImagens = path.join(pastaBase, "imagens");
const pastaDocumentos = path.join(pastaBase, "documentos");
const pastaVideos = path.join(pastaBase, "videos");

[pastaImagens, pastaDocumentos, pastaVideos].forEach((pasta) => {
  fs.mkdirSync(pasta, { recursive: true });
});

function criarStorage(pasta) {
  return multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, pasta);
    },

    filename: (req, file, cb) => {
      const extensao = path.extname(file.originalname).toLowerCase();
      cb(null, `${randomUUID()}${extensao}`);
    }
  });
}

const upload = multer({
  storage: criarStorage(pastaImagens),

  limits: {
    fileSize: 5 * 1024 * 1024
  },

  fileFilter: (req, file, cb) => {
    const tipos = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".webp": "image/webp"
    };

    const extensao = path.extname(file.originalname).toLowerCase();

    if (tipos[extensao] === file.mimetype) {
      cb(null, true);
    } else {
      cb(new Error("Formato de imagem não permitido."));
    }
  }
});

const uploadDocumento = multer({
  storage: criarStorage(pastaDocumentos),

  limits: {
    fileSize: 15 * 1024 * 1024
  },

  fileFilter: (req, file, cb) => {
    const tipos = {
      ".pdf": ["application/pdf"],
      ".doc": ["application/msword"],
      ".docx": [
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ]
    };

    const extensao = path.extname(file.originalname).toLowerCase();

    if (tipos[extensao]?.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Formato de documento não permitido."));
    }
  }
});

const uploadVideo = multer({
  storage: criarStorage(pastaVideos),

  limits: {
    fileSize: 50 * 1024 * 1024
  },

  fileFilter: (req, file, cb) => {
    const extensao = path.extname(file.originalname).toLowerCase();

    if (extensao === ".mp4" && file.mimetype === "video/mp4") {
      cb(null, true);
    } else {
      cb(new Error("Somente vídeos MP4 são permitidos."));
    }
  }
});

export { uploadDocumento, uploadVideo };
export default upload;
