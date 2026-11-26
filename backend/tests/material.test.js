import { describe, test, expect, beforeAll, afterAll } from "vitest";
import app from "../src/app.js";
import request from "supertest";
import { conn } from "../src/config/conn.js";
import { usuarioModel } from "../src/models/usuarioModel.js";
import { secaoModel } from "../src/models/secaoModel.js";
import { registroModel } from "../src/models/registroModel.js";
import bcrypt from "bcrypt";

let token;
let idRegistro;
let idMaterial;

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

    const secao = await secaoModel.create({
        nome: "Projetos e Trabalhos Desenvolvidos",
        area_unidade: "Informática",
        periodo: "bimestral",
        origem: "SENAI",
        usuario_id: admin.id
    });

    const registro = await registroModel.create({
        titulo: "Projeto de Banco de Dados",
        conteudo: "Desenvolvimento de um banco de dados MySQL.",
        bimestre: "1º",
        destaque: false,
        secao_id: secao.id
    });

    idRegistro = registro.id;
});

afterAll(async () => {
    await conn.close();
});

describe("POST /materiais", () => {

    test("Deve cadastrar um material com sucesso", async () => {
        const response = await request(app)
            .post("/materiais")
            .set("Authorization", `Bearer ${token}`)
            .send({
                tipo: "imagem",
                url: "/uploads/projeto.png",
                registro_id: idRegistro
            });

        expect(response.status).toBe(201);
        expect(response.body.tipo).toBe("imagem");
        expect(response.body.registro_id).toBe(idRegistro);

        idMaterial = response.body.id;
    });

    test("Deve retornar 401 caso não possua token", async () => {
        const response = await request(app)
            .post("/materiais")
            .send({});

        expect(response.status).toBe(401);
    });

    test("Deve retornar 400 caso não informe o tipo", async () => {
        const response = await request(app)
            .post("/materiais")
            .set("Authorization", `Bearer ${token}`)
            .send({
                url: "/uploads/projeto.png",
                registro_id: idRegistro
            });

        expect(response.status).toBe(400);
    });

    test("Deve retornar 400 caso não informe a URL", async () => {
        const response = await request(app)
            .post("/materiais")
            .set("Authorization", `Bearer ${token}`)
            .send({
                tipo: "imagem",
                registro_id: idRegistro
            });

        expect(response.status).toBe(400);
    });

    test("Deve retornar 400 caso o tipo seja inválido", async () => {
        const response = await request(app)
            .post("/materiais")
            .set("Authorization", `Bearer ${token}`)
            .send({
                tipo: "audio",
                url: "/uploads/projeto.mp3",
                registro_id: idRegistro
            });

        expect(response.status).toBe(400);
    });

    test("Deve retornar 400 caso não informe o registro", async () => {
        const response = await request(app)
            .post("/materiais")
            .set("Authorization", `Bearer ${token}`)
            .send({
                tipo: "imagem",
                url: "/uploads/projeto.png"
            });

        expect(response.status).toBe(400);
    });

    test("Deve retornar 404 caso o registro não exista", async () => {
        const response = await request(app)
            .post("/materiais")
            .set("Authorization", `Bearer ${token}`)
            .send({
                tipo: "imagem",
                url: "/uploads/projeto.png",
                registro_id: "00000000000000000"
            });

        expect(response.status).toBe(404);
    });
});

describe("GET /materiais", () => {

    test("Deve listar os materiais cadastrados", async () => {
        const response = await request(app)
            .get("/materiais");

        expect(response.status).toBe(200);
        expect(response.body.length).toBe(1);
    });
});

describe("GET /materiais/:id", () => {

    test("Deve buscar um material pelo ID", async () => {
        const response = await request(app)
            .get(`/materiais/${idMaterial}`);

        expect(response.status).toBe(200);
        expect(response.body.id).toBe(idMaterial);
    });

    test("Deve retornar 404 caso o material não exista", async () => {
        const response = await request(app)
            .get("/materiais/00000000000000000");

        expect(response.status).toBe(404);
    });
});

describe("PATCH /materiais/:id", () => {

    test("Deve atualizar a URL de um material", async () => {
        const response = await request(app)
            .patch(`/materiais/${idMaterial}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                url: "/uploads/projeto-atualizado.png"
            });

        expect(response.status).toBe(200);
        expect(response.body.url).toBe("/uploads/projeto-atualizado.png");
    });

    test("Deve atualizar o tipo de material", async () => {
        const response = await request(app)
            .patch(`/materiais/${idMaterial}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                tipo: "link",
                url: "https://example.com/projeto"
            });

        expect(response.status).toBe(200);
        expect(response.body.tipo).toBe("link");
    });

    test("Deve retornar 404 caso o material não exista", async () => {
        const response = await request(app)
            .patch("/materiais/00000000000000000")
            .set("Authorization", `Bearer ${token}`)
            .send({
                tipo: "link"
            });

        expect(response.status).toBe(404);
    });

    test("Deve retornar 400 caso o tipo seja inválido", async () => {
        const response = await request(app)
            .patch(`/materiais/${idMaterial}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                tipo: "audio"
            });

        expect(response.status).toBe(400);
    });

    test("Deve retornar 400 caso a URL esteja vazia", async () => {
        const response = await request(app)
            .patch(`/materiais/${idMaterial}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                url: ""
            });

        expect(response.status).toBe(400);
    });

    test("Deve retornar 400 caso o registro esteja vazio", async () => {
        const response = await request(app)
            .patch(`/materiais/${idMaterial}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                registro_id: ""
            });

        expect(response.status).toBe(400);
    });

    test("Deve retornar 404 caso o registro não exista", async () => {
        const response = await request(app)
            .patch(`/materiais/${idMaterial}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                registro_id: "00000000000000000"
            });

        expect(response.status).toBe(404);
    });
});

describe("DELETE /materiais/:id", () => {

    test("Deve excluir um material com sucesso", async () => {
        const response = await request(app)
            .delete(`/materiais/${idMaterial}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
    });

    test("Deve retornar 404 caso o material não exista", async () => {
        const response = await request(app)
            .delete(`/materiais/${idMaterial}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(404);
    });
});