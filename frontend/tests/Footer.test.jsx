import { test, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Footer from "../src/components/Footer";

test("Deve exibir o rodapé", () => {
    render(<Footer />);

    expect(screen.getByText("MARÉ")).toBeTruthy();
});