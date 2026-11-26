import { describe, it, expect, afterAll } from "vitest";
import { conn } from "../src/config/conn.js";

describe("Conexão com o banco de dados", () => {

    it("Deve utilizar o banco de testes", () => {
        expect(conn.getDatabaseName())
            .toBe("portfolio_integrado_test");
    });

    it("Deve conectar ao MySQL com sucesso", async () => {
        await expect(conn.authenticate())
            .resolves.not.toThrow();
    });

    afterAll(async () => {
        await conn.close();
    });

});