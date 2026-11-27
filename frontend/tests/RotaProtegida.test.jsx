import { test, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import RotaProtegida from "../src/pages/RotaProtegida";

test("Deve redirecionar para o login quando não existe token", () => {
    sessionStorage.clear();

    render(
        <MemoryRouter initialEntries={["/admin"]}>
            <Routes>
                <Route path="/login" element={<h1>Login</h1>} />

                <Route element={<RotaProtegida />}>
                    <Route path="/admin" element={<h1>Painel Administrativo</h1>} />
                </Route>
            </Routes>
        </MemoryRouter>
    );

    expect(screen.getByText("Login")).toBeTruthy();
});