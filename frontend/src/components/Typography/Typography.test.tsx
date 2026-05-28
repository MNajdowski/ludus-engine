import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Heading, Text, Label } from "./Typography";

describe("Typography Components", () => {
  describe("Heading", () => {
    it("renders h1 by default", () => {
      const { container } = render(<Heading>Main Title</Heading>);
      expect(container.querySelector("h1")).toBeInTheDocument();
      expect(screen.getByText("Main Title")).toBeInTheDocument();
    });

    it("renders specific heading level", () => {
      const { container } = render(<Heading level={3}>Subtitle</Heading>);
      expect(container.querySelector("h3")).toBeInTheDocument();
    });
  });

  describe("Text", () => {
    it("renders as a paragraph", () => {
      const { container } = render(<Text>Body text</Text>);
      expect(container.querySelector("p")).toBeInTheDocument();
      expect(screen.getByText("Body text")).toBeInTheDocument();
    });

    it("applies variant classes", () => {
        const { container } = render(<Text variant="muted">Muted text</Text>);
        expect(container.firstChild).toHaveClass(/muted/);
    });
  });

  describe("Label", () => {
    it("renders as a span", () => {
      const { container } = render(<Label>Field Label</Label>);
      expect(container.querySelector("span")).toBeInTheDocument();
      expect(screen.getByText("Field Label")).toBeInTheDocument();
    });
  });
});
