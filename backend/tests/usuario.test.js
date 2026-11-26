
import { describe, test, expect, beforeAll, afterAll } from "vitest";
import app from "../src/app.js";
import request from "supertest";
import { conn } from "../src/config/conn.js";
import bcrypt from "bcrypt";
import { usuarioModel } from "../src/models/usuarioModel.js";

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

describe("POST /usuarios/login", () => {
    test("Deve retornar 400 caso não informe a senha", async () => {
        const response = await request(app)
            .post("/usuarios/login")
            .send({
                email: "admin@teste.com"
            });

        expect(response.status).toBe(400);
    });

    test("Deve realizar login com sucesso", async () => {
        const response = await request(app)
            .post("/usuarios/login")
            .send({
                email: "admin@teste.com",
                senha: "senha12345678"
            });

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty("token");
    });

    test("Deve retornar 401 caso a senha esteja incorreta", async () => {
        const response = await request(app)
            .post("/usuarios/login")
            .send({
                email: "admin@teste.com",
                senha: "senhaerrada123"
            });

        expect(response.status).toBe(401);
    });
});

describe("POST /usuarios", () => {
    test("Deve retornar 401 caso não possua token", async () => {
        const response = await request(app)
            .post("/usuarios")
            .send({
                nome: "Usuário Teste",
                email: "teste@email.com",
                senha: "senha12345678"
            });

        expect(response.status).toBe(401);
    });

    test("Deve cadastrar um usuário com sucesso", async () => {
        const response = await request(app)
            .post("/usuarios")
            .set("Authorization", `Bearer ${token}`)
            .send({
                nome: "Novo Usuário",
                email: "novo@teste.com",
                senha: "senha12345678"
            });

        expect(response.status).toBe(201);
        expect(response.body.nome).toBe("Novo Usuário");
    });

    test("Deve retornar 400 caso a senha seja curta", async () => {
        const response = await request(app)
            .post("/usuarios")
            .set("Authorization", `Bearer ${token}`)
            .send({
                nome: "Usuário Teste",
                email: "outro@teste.com",
                senha: "123"
            });

        expect(response.status).toBe(400);
    });
});

describe("GET /usuarios/verificar", () => {
    test("Deve autenticar com um token válido", async () => {
        const response = await request(app)
            .get("/usuarios/verificar")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.autenticado).toBe(true);
    });
});
