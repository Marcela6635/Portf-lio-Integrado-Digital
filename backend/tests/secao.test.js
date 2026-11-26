import { describe, test, expect, beforeAll, afterAll } from "vitest";
import app from "../src/app.js";
import request from "supertest";
import { conn } from "../src/config/conn.js";
import { usuarioModel } from "../src/models/usuarioModel.js";
import bcrypt from "bcrypt";

let token;
let idSecao;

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

describe("POST /secoes", () => {

    test("Deve cadastrar uma seção com sucesso", async () => {
        const response = await request(app)
            .post("/secoes")
            .set("Authorization", `Bearer ${token}`)
            .send({
                nome: "Fundamentos Teóricos",
                area_unidade: "Matemática",
                periodo: "bimestral",
                origem: "SESI"
            });

        expect(response.status).toBe(201);
        expect(response.body.nome).toBe("Fundamentos Teóricos");

        idSecao = response.body.id;
    });

    test("Deve retornar 400 caso faltem campos obrigatórios", async () => {
        const response = await request(app)
            .post("/secoes")
            .set("Authorization", `Bearer ${token}`)
            .send({});

        expect(response.status).toBe(400);
    });

    test("Deve retornar 400 caso o período seja inválido", async () => {
        const response = await request(app)
            .post("/secoes")
            .set("Authorization", `Bearer ${token}`)
            .send({
                nome: "Fundamentos Teóricos",
                area_unidade: "Matemática",
                periodo: "mensal",
                origem: "SESI"
            });

        expect(response.status).toBe(400);
    });

    test("Deve retornar 400 caso a origem seja inválida", async () => {
        const response = await request(app)
            .post("/secoes")
            .set("Authorization", `Bearer ${token}`)
            .send({
                nome: "Fundamentos Teóricos",
                area_unidade: "Matemática",
                periodo: "bimestral",
                origem: "Outra"
            });

        expect(response.status).toBe(400);
    });

    test("Deve retornar 401 caso não possua token", async () => {
        const response = await request(app)
            .post("/secoes")
            .send({});

        expect(response.status).toBe(401);
    });
});

describe("GET /secoes", () => {

    test("Deve listar as seções cadastradas", async () => {
        const response = await request(app)
            .get("/secoes");

        expect(response.status).toBe(200);
        expect(response.body.length).toBe(1);
    });

    test("Deve filtrar as seções pela origem", async () => {
        const response = await request(app)
            .get("/secoes?origem=SESI");

        expect(response.status).toBe(200);
        expect(response.body.length).toBe(1);
        expect(response.body[0].origem).toBe("SESI");
    });

    test("Deve filtrar as seções pela área", async () => {
        const response = await request(app)
            .get("/secoes?area_unidade=Matemática");

        expect(response.status).toBe(200);
        expect(response.body.length).toBe(1);
        expect(response.body[0].area_unidade).toBe("Matemática");
    });

    test("Deve filtrar as seções pelo período", async () => {
        const response = await request(app)
            .get("/secoes?periodo=bimestral");

        expect(response.status).toBe(200);
        expect(response.body.length).toBe(1);
        expect(response.body[0].periodo).toBe("bimestral");
    });
});

describe("GET /secoes/:id", () => {

    test("Deve buscar uma seção pelo ID", async () => {
        const response = await request(app)
            .get(`/secoes/${idSecao}`);

        expect(response.status).toBe(200);
        expect(response.body.id).toBe(idSecao);
    });

    test("Deve retornar 404 caso a seção não exista", async () => {
        const response = await request(app)
            .get("/secoes/00000000000000000");

        expect(response.status).toBe(404);
    });
});

describe("PATCH /secoes/:id", () => {

    test("Deve atualizar uma seção com sucesso", async () => {
        const response = await request(app)
            .patch(`/secoes/${idSecao}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                nome: "Projetos e Trabalhos Desenvolvidos"
            });

        expect(response.status).toBe(200);
        expect(response.body.nome).toBe("Projetos e Trabalhos Desenvolvidos");
    });

    test("Deve retornar 404 caso a seção não exista", async () => {
        const response = await request(app)
            .patch("/secoes/00000000000000000")
            .set("Authorization", `Bearer ${token}`)
            .send({
                nome: "Novo nome"
            });

        expect(response.status).toBe(404);
    });
});

describe("DELETE /secoes/:id", () => {

    test("Deve excluir uma seção com sucesso", async () => {
        const response = await request(app)
            .delete(`/secoes/${idSecao}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
    });

    test("Deve retornar 404 caso a seção não exista", async () => {
        const response = await request(app)
            .delete(`/secoes/${idSecao}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(404);
    });
});