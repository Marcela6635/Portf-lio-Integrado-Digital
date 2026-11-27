import { test, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Navbar from "../src/components/Navbar";

test("Deve exibir os links de navegação", () => {
    render(
        <MemoryRouter>
            <Navbar />
        </MemoryRouter>
    );

    expect(screen.getByText("Início")).toBeTruthy();
    expect(screen.getByText("Sobre Mim")).toBeTruthy();
    expect(screen.getByText("Portfólio")).toBeTruthy();
});