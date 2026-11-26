import { describe, test, expect, beforeAll, afterAll } from "vitest";
import app from "../src/app.js";
import request from "supertest";
import { conn } from "../src/config/conn.js";
import { usuarioModel } from "../src/models/usuarioModel.js";
import bcrypt from "bcrypt";
import fs from "fs";

let token;

beforeAll(async () => {
    expect(conn.getDatabaseName()).toBe("portfolio_integrado_test");

    await conn.sync({ force: true });

    const admin = await usuarioModel.create({
        nome: "Administrador Teste",
        email: "admin@teste.com",
        senha: await bcrypt.hash("senha12345678", 12)
    });

    process.env.ADMIN_USER_ID = admin.id;

    const response = await request(app)
        .post("/usuarios/login")
        .send({
            email: "admin@teste.com",
            senha: "senha12345678"
        });

    token = response.body.token;
});

afterAll(async () => {
    await conn.close();
});

describe("POST /upload/imagem", () => {

    test("Deve enviar uma imagem com sucesso", async () => {
        const response = await request(app)
            .post("/upload/imagem")
            .set("Authorization", `Bearer ${token}`)
            .attach("imagem", "tests/arquivos/Sete telas do aplicativo Habitus.png");

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty("url");

        fs.unlinkSync("." + response.body.url);
    });

    test("Deve retornar 400 caso não envie uma imagem", async () => {
        const response = await request(app)
            .post("/upload/imagem")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(400);
    });

    test("Deve retornar 401 caso não possua token", async () => {
        const response = await request(app)
            .post("/upload/imagem")
            .send({});

        expect(response.status).toBe(401);
        expect(response.body.mensagem).toBe("Token não informado");
    });
});

describe("POST /upload/documento", () => {

    test("Deve enviar um documento com sucesso", async () => {
        const response = await request(app)
            .post("/upload/documento")
            .set("Authorization", `Bearer ${token}`)
            .attach("arquivo", "tests/arquivos/HABITUS - Relatorio Cientifico 2026 (3).pdf");

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty("url");

        fs.unlinkSync("." + response.body.url);
    });

    test("Deve retornar 400 caso não envie um documento", async () => {
        const response = await request(app)
            .post("/upload/documento")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(400);
    });

    test("Deve retornar 401 caso não possua token", async () => {
        const response = await request(app)
            .post("/upload/documento")
            .send({});

        expect(response.status).toBe(401);
        expect(response.body.mensagem).toBe("Token não informado");
    });
});

describe("POST /upload/video", () => {

    test("Deve enviar um vídeo com sucesso", async () => {
        const response = await request(app)
            .post("/upload/video")
            .set("Authorization", `Bearer ${token}`)
            .attach("arquivo", "tests/arquivos/video.mp4");

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty("url");

        fs.unlinkSync("." + response.body.url);
    });

    test("Deve retornar 400 caso não envie um vídeo", async () => {
        const response = await request(app)
            .post("/upload/video")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(400);
    });

    test("Deve retornar 401 caso não possua token", async () => {
        const response = await request(app)
            .post("/upload/video")
            .send({});

        expect(response.status).toBe(401);
        expect(response.body.mensagem).toBe("Token não informado");
    });
});