import { describe, test, expect, beforeAll, afterAll } from "vitest";
import app from "../src/app.js";
import request from "supertest";
import { conn } from "../src/config/conn.js";
import { usuarioModel } from "../src/models/usuarioModel.js";
import { secaoModel } from "../src/models/secaoModel.js";
import bcrypt from "bcrypt";

let token;
let idSecao;
let idRegistro;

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
        nome: "Fundamentos Teóricos",
        area_unidade: "Matemática",
        periodo: "bimestral",
        origem: "SESI",
        usuario_id: admin.id
    });

    idSecao = secao.id;
});

afterAll(async () => {
    await conn.close();
});

describe("POST /registros", () => {

    test("Deve cadastrar um registro com sucesso", async () => {
        const response = await request(app)
            .post("/registros")
            .set("Authorization", `Bearer ${token}`)
            .send({
                titulo: "Estudo de funções matemáticas",
                conteudo: "Aprendemos sobre funções em sala de aula.",
                bimestre: "1º",
                destaque: false,
                secao_id: idSecao
            });

        expect(response.status).toBe(201);
        expect(response.body.titulo).toBe("Estudo de funções matemáticas");
        expect(response.body.secao_id).toBe(idSecao);

        idRegistro = response.body.id;
    });

    test("Deve retornar 401 caso não possua token", async () => {
        const response = await request(app)
            .post("/registros")
            .send({});

        expect(response.status).toBe(401);
    });

    test("Deve retornar 400 caso não informe o título", async () => {
        const response = await request(app)
            .post("/registros")
            .set("Authorization", `Bearer ${token}`)
            .send({
                conteudo: "Conteúdo de teste",
                bimestre: "1º",
                destaque: false,
                secao_id: idSecao
            });

        expect(response.status).toBe(400);
    });

    test("Deve retornar 400 caso não informe o conteúdo", async () => {
        const response = await request(app)
            .post("/registros")
            .set("Authorization", `Bearer ${token}`)
            .send({
                titulo: "Registro de teste",
                bimestre: "1º",
                destaque: false,
                secao_id: idSecao
            });

        expect(response.status).toBe(400);
    });

    test("Deve retornar 400 caso o bimestre seja inválido", async () => {
        const response = await request(app)
            .post("/registros")
            .set("Authorization", `Bearer ${token}`)
            .send({
                titulo: "Registro de teste",
                conteudo: "Conteúdo de teste",
                bimestre: "5º",
                destaque: false,
                secao_id: idSecao
            });

        expect(response.status).toBe(400);
    });

    test("Deve retornar 400 caso não informe a seção", async () => {
        const response = await request(app)
            .post("/registros")
            .set("Authorization", `Bearer ${token}`)
            .send({
                titulo: "Registro de teste",
                conteudo: "Conteúdo de teste",
                bimestre: "1º",
                destaque: false
            });

        expect(response.status).toBe(400);
    });

    test("Deve retornar 404 caso a seção não exista", async () => {
        const response = await request(app)
            .post("/registros")
            .set("Authorization", `Bearer ${token}`)
            .send({
                titulo: "Registro de teste",
                conteudo: "Conteúdo de teste",
                bimestre: "1º",
                destaque: false,
                secao_id: "00000000000"
            });

        expect(response.status).toBe(404);
    });

    test("Deve retornar 400 caso a seção bimestral não possua bimestre", async () => {
        const response = await request(app)
            .post("/registros")
            .set("Authorization", `Bearer ${token}`)
            .send({
                titulo: "Atividade de Matemática",
                conteudo: "Conteúdo da atividade",
                secao_id: idSecao
            });

        expect(response.status).toBe(400);
    });

    test("Deve retornar 400 caso a seção anual possua bimestre", async () => {
        const secaoAnual = await secaoModel.create({
            nome: "Aprendizados da Escola para a Vida",
            area_unidade: "Matemática",
            periodo: "anual",
            origem: "SESI",
            usuario_id: process.env.ADMIN_USER_ID
        });

        const response = await request(app)
            .post("/registros")
            .set("Authorization", `Bearer ${token}`)
            .send({
                titulo: "Aprendizados do ano",
                conteudo: "Reflexão sobre os aprendizados",
                bimestre: "1º",
                secao_id: secaoAnual.id
            });

        expect(response.status).toBe(400);
    });
});

describe("GET /registros", () => {

    test("Deve listar os registros cadastrados", async () => {
        const response = await request(app)
            .get("/registros");

        expect(response.status).toBe(200);
        expect(response.body.length).toBe(1);
    });

    test("Deve filtrar os registros pela seção", async () => {
        const response = await request(app)
            .get(`/registros?secao_id=${idSecao}`);

        expect(response.status).toBe(200);
        expect(response.body.length).toBe(1);
        expect(response.body[0].secao_id).toBe(idSecao);
    });

    test("Deve filtrar os registros pelo bimestre", async () => {
        const response = await request(app)
            .get("/registros?bimestre=1º");

        expect(response.status).toBe(200);
        expect(response.body.length).toBe(1);
        expect(response.body[0].bimestre).toBe("1º");
    });

    test("Deve retornar uma lista vazia quando não houver registros no bimestre", async () => {
        const response = await request(app)
            .get("/registros?bimestre=4º");

        expect(response.status).toBe(200);
        expect(response.body.length).toBe(0);
    });
});

describe("GET /registros/:id", () => {

    test("Deve buscar um registro pelo ID", async () => {
        const response = await request(app)
            .get(`/registros/${idRegistro}`);

        expect(response.status).toBe(200);
        expect(response.body.id).toBe(idRegistro);
    });

    test("Deve retornar 404 caso o registro não exista", async () => {
        const response = await request(app)
            .get("/registros/00000000000000000");

        expect(response.status).toBe(404);
    });
});

describe("PATCH /registros/:id", () => {

    test("Deve atualizar um registro com sucesso", async () => {
        const response = await request(app)
            .patch(`/registros/${idRegistro}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                titulo: "Funções matemáticas e suas aplicações"
            });

        expect(response.status).toBe(200);
        expect(response.body.titulo).toBe("Funções matemáticas e suas aplicações");
    });

    test("Deve alterar o destaque do registro", async () => {
        const response = await request(app)
            .patch(`/registros/${idRegistro}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                destaque: true
            });

        expect(response.status).toBe(200);
        expect(response.body.destaque).toBe(true);
    });

    test("Deve retornar 404 caso o registro não exista", async () => {
        const response = await request(app)
            .patch("/registros/00000000000000000")
            .set("Authorization", `Bearer ${token}`)
            .send({
                titulo: "Novo título"
            });

        expect(response.status).toBe(404);
    });

    test("Deve retornar 400 caso o título esteja vazio", async () => {
        const response = await request(app)
            .patch(`/registros/${idRegistro}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                titulo: ""
            });

        expect(response.status).toBe(400);
    });

    test("Deve retornar 400 caso o conteúdo esteja vazio", async () => {
        const response = await request(app)
            .patch(`/registros/${idRegistro}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                conteudo: ""
            });

        expect(response.status).toBe(400);
    });

    test("Deve retornar 400 caso o bimestre seja inválido", async () => {
        const response = await request(app)
            .patch(`/registros/${idRegistro}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                bimestre: "5º"
            });

        expect(response.status).toBe(400);
    });

    test("Deve retornar 400 caso a seção esteja vazia", async () => {
        const response = await request(app)
            .patch(`/registros/${idRegistro}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                secao_id: ""
            });

        expect(response.status).toBe(400);
    });

    test("Deve retornar 404 caso a seção não exista", async () => {
        const response = await request(app)
            .patch(`/registros/${idRegistro}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                secao_id: "00000000000"
            });

        expect(response.status).toBe(404);
    });
});

describe("DELETE /registros/:id", () => {

    test("Deve excluir um registro com sucesso", async () => {
        const response = await request(app)
            .delete(`/registros/${idRegistro}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
    });

    test("Deve retornar 404 caso o registro não exista", async () => {
        const response = await request(app)
            .delete(`/registros/${idRegistro}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(404);
    });
});

describe("POST /registros - Registro anual", () => {

    test("Deve cadastrar um registro anual sem bimestre", async () => {

        const secaoAnual = await secaoModel.create({
            nome: "Reflexão Crítica",
            area_unidade: "Matemática",
            periodo: "anual",
            origem: "SESI",
            usuario_id: process.env.ADMIN_USER_ID
        });

        const response = await request(app)
            .post("/registros")
            .set("Authorization", `Bearer ${token}`)
            .send({
                titulo: "Reflexão sobre o ano letivo",
                conteudo: "Reflexão sobre os conhecimentos adquiridos.",
                destaque: false,
                secao_id: secaoAnual.id
            });

        expect(response.status).toBe(201);
        expect(response.body.bimestre).toBeNull();
    });
});